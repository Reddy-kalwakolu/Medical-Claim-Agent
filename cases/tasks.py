import os
import json
import traceback
from typing import List, TypedDict, Optional, Dict

import eventlet
eventlet.monkey_patch()

from celery import shared_task
from django.utils import timezone
from dotenv import load_dotenv
from langgraph.graph import StateGraph, END
import ollama
from openai import OpenAI

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from neo4j import GraphDatabase

from .models import Case, Document, AnalysisResult

load_dotenv()

# --- Configuration ---
VECTORSTORE_DIR = os.getenv("VECTORSTORE_DIR")
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME")
NEO4J_URI = os.getenv("NEO4J_URI")
NEO4J_USER = os.getenv("NEO4J_USER")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL_NAME = os.getenv("OPENAI_MODEL_NAME")
MAX_REVISIONS = 2

# --- Helper Functions ---
def extract_json_from_string(text: str) -> Optional[dict]:
    start_index = text.find('{')
    if start_index == -1: return None
    end_index = -1
    brace_count = 0
    for i, char in enumerate(text[start_index:]):
        if char == '{': brace_count += 1
        elif char == '}': brace_count -= 1
        if brace_count == 0:
            end_index = start_index + i + 1
            break
    if end_index == -1: return None
    json_str = text[start_index:end_index]
    try:
        return json.loads(json_str)
    except json.JSONDecodeError:
        return None

def run_llm_chat(prompt: str, use_json_format: bool = False) -> str:
    if LLM_PROVIDER == "openai":
        client = OpenAI(api_key=OPENAI_API_KEY)
        response_format = {"type": "json_object"} if use_json_format else {"type": "text"}
        response = client.chat.completions.create(model=OPENAI_MODEL_NAME, response_format=response_format, messages=[{"role": "user", "content": prompt}])
        return response.choices[0].message.content
    elif LLM_PROVIDER == "ollama":
        response = ollama.chat(model=OLLAMA_MODEL, messages=[{'role': 'user', "content": prompt}], format='json' if use_json_format else '')
        return response['message']['content']
    else:
        raise ValueError(f"Unsupported LLM_PROVIDER: {LLM_PROVIDER}")

# --- Agent State & Knowledge Base Connectors ---
class AgentState(TypedDict):
    denial_reason: str; plan_rules: List[str]; medical_evidence: List[str]; final_analysis: str; final_letter: str; patient_name: str; claim_id: str; case_id: str; factual_analysis: Dict; nuance_analysis: Dict; critic_feedback: Dict; revision_number: int

def get_vector_store():
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
    return Chroma(persist_directory=VECTORSTORE_DIR, embedding_function=embeddings)

class Neo4jGraph:
    def __init__(self, uri, user, password):
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
        self.driver.verify_connectivity()
    def close(self): self.driver.close()
    def execute_query(self, query, parameters=None):
        with self.driver.session() as session:
            result = session.run(query, parameters)
            return [record.data() for record in result]

# --- Agent Nodes ---
def load_case_data_from_db(state: AgentState):
    case_id = state['case_id']
    print(f"--- 🕵️ [AGENT] Loading documents from DB for Case ID: {case_id} ---")
    case = Case.objects.get(id=case_id)
    case.status = 'Parsing'
    case.save()
    
    docs = case.documents.all()
    denial_content = docs.get(doc_type='Denial').content
    emr_content = docs.get(doc_type='EMR').content

    prompt = f"""
    Analyze the following documents and extract the required information into a single, valid JSON object.
    **Instructions:**
    1.  Find the patient's full name.
    2.  Find the claim or policy number.
    3.  Summarize the primary reason for the denial in one sentence.
    4.  Return ONLY a valid JSON object with the keys "patient_name", "claim_id", and "denial_reason".
    **Example Output:**
    {{
      "patient_name": "John Smith",
      "claim_id": "JS-789123-TKA",
      "denial_reason": "The procedure was denied due to a lack of evidence for conservative management."
    }}
    **Documents:**
    **Denial Letter:** --- {denial_content} ---
    **EMR Note:** --- {emr_content} ---
    """
    raw_content = run_llm_chat(prompt, use_json_format=True)
    extracted_data = extract_json_from_string(raw_content)
    
    if not extracted_data or "patient_name" not in extracted_data:
        raise ValueError("Failed to parse required case data (patient_name, claim_id, denial_reason) from documents. The LLM response was either malformed or incomplete.")

    case.patient_name = extracted_data.get("patient_name")
    case.claim_id = extracted_data.get("claim_id")
    case.status = 'Analyzing'
    case.save()
    
    # Save the extracted denial reason to the AnalysisResult model for later use
    analysis_result, _ = AnalysisResult.objects.get_or_create(case=case)
    analysis_result.denial_reason = extracted_data.get("denial_reason")
    analysis_result.save()

    return {**state, **extracted_data}

def legal_agent_node(state: AgentState):
    print("\n--- 👨‍⚖️ [AGENT] Executing Legal Agent ---")
    graph_db = Neo4jGraph(NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD)
    rules = graph_db.execute_query("MATCH (p)-[r]->(c) WHERE c.id = 'Medical Necessity' RETURN p.id AS criterion")
    graph_db.close()
    plan_rules = [res['criterion'] for res in rules]
    print(f"✅ [AGENT] Found {len(plan_rules)} plan rules.")
    return {"plan_rules": plan_rules}

def medical_agent_node(state: AgentState):
    print("\n--- 👩‍⚕️ [AGENT] Executing Medical Agent ---")
    vector_store = get_vector_store()
    topic = f"Medical records for {state['patient_name']} discussing conservative management, pain levels, and functional limitations for their knee."
    evidence = vector_store.similarity_search(topic, k=3)
    medical_evidence = [doc.page_content for doc in evidence]
    print(f"✅ [AGENT] Found {len(medical_evidence)} evidence chunks.")
    return {"medical_evidence": medical_evidence}

def fact_checker_node(state: AgentState):
    print("\n--- 🕵️ [AGENT] Executing Fact-Checker Agent ---")
    prompt = f"You are a fact-checker. Find direct contradictions between a denial reason and medical evidence. Denial: \"{state['denial_reason']}\". Evidence: \"{state['medical_evidence']}\". Return JSON with `contradiction_found` (boolean) and `description` (string)."
    raw_content = run_llm_chat(prompt, use_json_format=True)
    analysis = extract_json_from_string(raw_content)
    if not analysis: analysis = {"contradiction_found": False, "description": "Fact-checker model malformed response."}
    print(f"✅ [AGENT] Fact-Checker analysis: {analysis}")
    return {"factual_analysis": analysis}

def nuance_finder_node(state: AgentState):
    print("\n--- 🧐 [AGENT] Executing Nuance-Finder Agent ---")
    prompt = f"You are a senior appeals specialist. Find a nuanced, 'gray area' argument for an appeal. Denial: \"{state['denial_reason']}\". Evidence: \"{state['medical_evidence']}\". If none, state that clearly. Return JSON with one key: `nuance_argument` (string)."
    raw_content = run_llm_chat(prompt, use_json_format=True)
    analysis = extract_json_from_string(raw_content)
    if not analysis: analysis = {"nuance_argument": ""}
    print(f"✅ [AGENT] Nuance-Finder analysis: {analysis}")
    return {"nuance_analysis": analysis}

def final_decision_node(state: AgentState):
    print("\n--- ⚖️ [AGENT] Executing Final-Decision Node ---")
    factual_analysis = state.get('factual_analysis', {})
    nuance_analysis = state.get('nuance_analysis', {})
    analysis = {}
    if factual_analysis.get('contradiction_found'):
        analysis = {"is_denial_technically_correct": False, "appeal_argument": factual_analysis.get('description'), "appeal_strength": "Strong"}
    elif nuance_analysis.get('nuance_argument'):
        analysis = {"is_denial_technically_correct": True, "appeal_argument": nuance_analysis.get('nuance_argument'), "appeal_strength": "Moderate"}
    else:
        analysis = {"is_denial_technically_correct": True, "appeal_argument": "After a detailed review, the denial appears factually and clinically sound. No strong basis for an appeal was identified.", "appeal_strength": "None"}
    print(f"✅ [AGENT] Final analysis determined: {analysis}")
    return {"final_analysis": json.dumps(analysis)}

def writer_agent_node(state: AgentState):
    print("\n--- ✍️ [AGENT] Executing Adaptive Writer Agent ---")
    analysis_json = state['final_analysis']
    feedback = state.get('critic_feedback')
    revision_number = state.get('revision_number', 0) + 1
    print(f"--- [AGENT] Writing revision number {revision_number} ---")
    revision_instructions = ""
    if feedback and not feedback.get("approved", True):
        revision_instructions = f"**REVISION INSTRUCTIONS:** Revise the draft to incorporate this feedback: \"{feedback.get('feedback')}\""
    prompt = f"""
    You are a professional medical appeals writer. Write a formal letter based on the following analysis:\n\n**Patient Name:** {state['patient_name']}\n**Claim Number:** {state['claim_id']}\n**Final Analysis JSON:** {analysis_json}\n{revision_instructions}
    """
    final_letter = run_llm_chat(prompt)
    print("✅ [AGENT] Letter draft composed/revised.")
    return {"final_letter": final_letter, "critic_feedback": None, "revision_number": revision_number}

def critic_agent_node(state: AgentState):
    print("\n--- 🧐 [AGENT] Executing Critic Agent ---")
    analysis_json = state['final_analysis']
    letter_draft = state['final_letter']
    prompt = f"""
    You are a meticulous managing partner reviewing a draft letter.\n**Case Analysis:** {analysis_json}\n**Letter Draft:** --- {letter_draft} ---\n**Task:** Review the draft. Check for Factual Accuracy, Tone, and Clarity. Return JSON with keys `approved` (boolean) and `feedback` (string).
    """
    raw_content = run_llm_chat(prompt, use_json_format=True)
    feedback_data = extract_json_from_string(raw_content)
    if not feedback_data:
        feedback_data = {"approved": True, "feedback": "Critic model malformed response."}
    print(f"✅ [AGENT] Critic review complete: {feedback_data}")
    return {"critic_feedback": feedback_data}


# --- Routing functions ---
def route_after_fact_check(state: AgentState):
    if state.get("factual_analysis", {}).get("contradiction_found"): return "direct_to_decision"
    else: return "check_for_nuance"

def route_after_critic(state: AgentState):
    revision_number = state.get('revision_number', 0)
    if state.get("critic_feedback", {}).get("approved", False) or revision_number >= MAX_REVISIONS:
        return "end_process"
    else:
        return "request_revision"

# --- Celery Tasks ---
@shared_task
def run_full_agent_workflow(case_id: str):
    print(f"--- 🚀 Starting Full AI Analysis for Case ID: {case_id} ---")
    case = None
    try:
        case = Case.objects.get(id=case_id)
        case.analysis_started_at = timezone.now()
        case.save()
        
        workflow = StateGraph(AgentState)
        workflow.add_node("load_case_data", load_case_data_from_db)
        workflow.add_node("legal_research", legal_agent_node)
        workflow.add_node("medical_research", medical_agent_node)
        workflow.add_node("fact_checker", fact_checker_node)
        workflow.add_node("nuance_finder", nuance_finder_node)
        workflow.add_node("final_decision", final_decision_node)
        
        workflow.set_entry_point("load_case_data")
        workflow.add_edge("load_case_data", "legal_research")
        workflow.add_edge("load_case_data", "medical_research")
        workflow.add_edge(["legal_research", "medical_research"], "fact_checker")
        workflow.add_conditional_edges("fact_checker", route_after_fact_check, {
            "direct_to_decision": "final_decision", "check_for_nuance": "nuance_finder"
        })
        workflow.add_edge("nuance_finder", "final_decision")
        workflow.add_edge("final_decision", END)

        app = workflow.compile()
        
        initial_state = {"case_id": case_id}
        final_state = app.invoke(initial_state)

        final_analysis_data = json.loads(final_state.get('final_analysis', '{}'))
        
        case = Case.objects.get(id=case_id)
        
        AnalysisResult.objects.update_or_create(
            case=case,
            defaults={
                'appeal_strength': final_analysis_data.get('appeal_strength'),
                'core_argument': final_analysis_data.get('appeal_argument'),
                'error_message': None
            }
        )
        
        case.status = 'Pending Approval'
        case.analysis_completed_at = timezone.now()
        case.save()
        print(f"--- ✅ AI Analysis Complete & Saved for Case ID: {case_id} ---")

    except Exception as e:
        print(f"--- ❌ AI Analysis Failed for Case ID: {case_id}: {e} ---")
        if case:
            error_details = f"An error occurred in the AI agent: {str(e)}"
            AnalysisResult.objects.update_or_create(
                case=case,
                defaults={'error_message': error_details}
            )
            case.status = 'Failed'
            case.analysis_completed_at = timezone.now()
            case.save()

@shared_task
def finalize_case_workflow(case_id: str):
    print(f"--- ✍️ Starting Finalization for Case ID: {case_id} ---")
    case = None
    try:
        case = Case.objects.get(id=case_id)
        case.status = 'Finalizing'
        case.save()
        
        analysis_result = case.analysis_result
        
        initial_state = {
            "case_id": case_id,
            "patient_name": case.patient_name,
            "claim_id": case.claim_id,
            "final_analysis": json.dumps({
                "appeal_argument": analysis_result.core_argument,
                "appeal_strength": analysis_result.appeal_strength,
            }),
            "revision_number": 0,
        }

        workflow = StateGraph(AgentState)
        workflow.add_node("writer", writer_agent_node)
        workflow.add_node("critic", critic_agent_node)
        workflow.set_entry_point("writer")
        workflow.add_edge("writer", "critic")
        workflow.add_conditional_edges("critic", route_after_critic, {
            "end_process": END, "request_revision": "writer"
        })
        
        app = workflow.compile()
        final_state = app.invoke(initial_state)

        analysis_result.final_letter = final_state.get('final_letter')
        analysis_result.save()
        
        case.status = 'Complete'
        case.save()
        print(f"--- ✅ Finalization Complete for Case ID: {case_id} ---")

    except Exception as e:
        print(f"--- ❌ Finalization Failed for Case ID: {case_id}: {e} ---")
        if case:
            case.status = 'Failed'
            case.save()
            AnalysisResult.objects.update_or_create(
                case=case,
                defaults={'error_message': f"Failed during finalization: {str(e)}"}
            )

@shared_task
def revise_argument_task(case_id: str, user_feedback: str):
    print(f"--- 🧠 Starting Argument Revision for Case ID: {case_id} ---")
    case = None
    try:
        case = Case.objects.get(id=case_id)
        case.status = 'Revising'
        case.save()

        analysis_result = case.analysis_result
        original_argument = analysis_result.core_argument

        # Fetch the denial reason that was saved during the initial parsing
        try:
            # This is a bit of a workaround. A better design would be to store
            # the denial_reason on the AnalysisResult model itself.
            initial_state = AgentState(case_id=case_id)
            parsed_data = load_case_data_from_db(initial_state)
            denial_reason = parsed_data['denial_reason']
        except Exception:
             denial_reason = "Not available"
        
        # We need the original evidence, which requires re-fetching
        vector_store = get_vector_store()
        topic = f"Medical records for {case.patient_name} discussing conservative management, pain levels, and functional limitations for their knee."
        evidence = vector_store.similarity_search(topic, k=3)
        medical_evidence = [doc.page_content for doc in evidence]
        
        prompt = f"""
        You are a senior appeals specialist reviewing an AI-generated analysis.

        Original Denial Reason: "{denial_reason}"
        Supporting Medical Evidence: "{medical_evidence}"
        The AI's First Attempt at an Argument: "{original_argument}"

        A managing partner has provided the following feedback: "{user_feedback}"

        Your task is to generate a new, improved argument that incorporates the partner's feedback.
        Return ONLY a valid JSON object with the new "appeal_argument" and revised "appeal_strength" ('Strong', 'Moderate', or 'None').
        """
        raw_content = run_llm_chat(prompt, use_json_format=True)
        revised_data = extract_json_from_string(raw_content)

        if not revised_data:
            raise ValueError("LLM failed to generate a revised argument in valid JSON format.")

        # Update the analysis result with the new argument
        analysis_result.core_argument = revised_data.get('appeal_argument')
        analysis_result.appeal_strength = revised_data.get('appeal_strength')
        analysis_result.save()

        case.status = 'Pending Approval' # Set back to pending for another review
        case.save()
        print(f"--- ✅ Argument Revision Complete for Case ID: {case_id} ---")

    except Exception as e:
        print(f"--- ❌ Argument Revision Failed for Case ID: {case_id}: {e} ---")
        if case:
            case.status = 'Failed'
            case.save()
            AnalysisResult.objects.update_or_create(
                case=case,
                defaults={'error_message': f"Failed during revision: {str(e)}"}
            )