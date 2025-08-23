## File: erisa_agent.py

import os
import json
import sys
from typing import List, TypedDict, Optional, Dict

from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from neo4j import GraphDatabase
import ollama
from openai import OpenAI
from langgraph.graph import StateGraph, END

# Load environment variables from .env file
load_dotenv()

# --- Configuration ---
VECTORSTORE_DIR = os.getenv("VECTORSTORE_DIR")
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME")
NEO4J_URI = os.getenv("NEO4J_URI")
NEO4J_USER = os.getenv("NEO4J_USER")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
PROCESSED_DATA_DIR = os.getenv("PROCESSED_DATA_DIR")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL_NAME = os.getenv("OPENAI_MODEL_NAME")
MAX_REVISIONS = 2

# --- Helper Functions ---
def extract_json_from_string(text: str) -> Optional[dict]:
    # (This function is unchanged)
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
    # (This function is unchanged)
    if LLM_PROVIDER == "openai":
        client = OpenAI(api_key=OPENAI_API_KEY)
        response_format = {"type": "json_object"} if use_json_format else {"type": "text"}
        response = client.chat.completions.create(model=OPENAI_MODEL_NAME, response_format=response_format, messages=[{"role": "user", "content": prompt}])
        return response.choices[0].message.content
    elif LLM_PROVIDER == "ollama":
        response = ollama.chat(model=OLLAMA_MODEL, messages=[{'role': 'user', "content": prompt}], format='json' if use_json_format else '')
        return response['message']['content']
    else:
        raise ValueError(f"Unsupported LLM_PROVIDER: {LLM_PROVIDER}. Please use 'openai' or 'ollama'.")

# --- Agent State Definition ---
class AgentState(TypedDict):
    # (This class is unchanged)
    denial_reason: str
    plan_rules: List[str]
    medical_evidence: List[str]
    final_analysis: str 
    final_letter: str
    patient_name: str
    claim_id: str
    case_id: str
    factual_analysis: Dict
    nuance_analysis: Dict
    critic_feedback: Dict
    revision_number: int

# --- Knowledge Base Connectors ---
def get_vector_store():
    # (This function is unchanged)
    print("Connecting to Vector Store...")
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
    vector_store = Chroma(persist_directory=VECTORSTORE_DIR, embedding_function=embeddings)
    print("✅ Connected to Vector Store.")
    return vector_store

class Neo4jGraph:
    # (This class is unchanged)
    def __init__(self, uri, user, password):
        print("Connecting to Knowledge Graph...")
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
        self.driver.verify_connectivity()
        print("✅ Connected to Knowledge Graph.")
    def close(self): self.driver.close()
    def execute_query(self, query, parameters=None):
        with self.driver.session() as session:
            result = session.run(query, parameters)
            return [record.data() for record in result]

# --- Agent Node Definitions ---
def legal_agent_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 👨‍⚖️ Executing Legal Agent ---")
    graph_db = Neo4jGraph(NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD)
    rules = graph_db.execute_query("MATCH (p)-[r]->(c) WHERE c.id = 'Medical Necessity' RETURN p.id AS criterion")
    graph_db.close()
    plan_rules = [res['criterion'] for res in rules]
    print(f"✅ Found {len(plan_rules)} plan rules.")
    return {"plan_rules": plan_rules}

def medical_agent_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 👩‍⚕️ Executing Medical Agent ---")
    vector_store = get_vector_store()
    topic = f"Medical records for {state['patient_name']} discussing conservative management, pain levels, and functional limitations for their knee."
    evidence = vector_store.similarity_search(topic, k=3)
    medical_evidence = [doc.page_content for doc in evidence]
    print(f"✅ Found {len(medical_evidence)} evidence chunks.")
    return {"medical_evidence": medical_evidence}

def fact_checker_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 🕵️ Executing Fact-Checker Agent ---")
    prompt = f"You are a fact-checker. Find direct contradictions between a denial reason and medical evidence. Denial: \"{state['denial_reason']}\". Evidence: \"{state['medical_evidence']}\". Return JSON with `contradiction_found` (boolean) and `description` (string)."
    raw_content = run_llm_chat(prompt, use_json_format=True)
    analysis = extract_json_from_string(raw_content)
    if not analysis: analysis = {"contradiction_found": False, "description": "Fact-checker model returned a malformed response."}
    print(f"✅ Fact-Checker analysis: {analysis}")
    return {"factual_analysis": analysis}

def nuance_finder_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 🧐 Executing Nuance-Finder Agent ---")
    prompt = f"You are a senior appeals specialist. No direct factual errors were found in a denial. Your task is to find a more nuanced, 'gray area' argument for an appeal. Denial: \"{state['denial_reason']}\". Evidence: \"{state['medical_evidence']}\". Look for substantial compliance, medical appropriateness, or clinical judgment. If none, state that clearly. Return JSON with one key: `nuance_argument` (string)."
    raw_content = run_llm_chat(prompt, use_json_format=True)
    analysis = extract_json_from_string(raw_content)
    if not analysis: analysis = {"nuance_argument": ""}
    print(f"✅ Nuance-Finder analysis: {analysis}")
    return {"nuance_analysis": analysis}

def final_decision_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- ⚖️ Executing Final-Decision Node ---")
    factual_analysis = state.get('factual_analysis', {})
    nuance_analysis = state.get('nuance_analysis', {})
    analysis = {}
    if factual_analysis.get('contradiction_found'):
        analysis = {"is_denial_technically_correct": False, "appeal_argument": factual_analysis.get('description'), "appeal_strength": "Strong"}
    elif nuance_analysis.get('nuance_argument'):
        analysis = {"is_denial_technically_correct": True, "appeal_argument": nuance_analysis.get('nuance_argument'), "appeal_strength": "Moderate"}
    else:
        analysis = {"is_denial_technically_correct": True, "appeal_argument": "After a detailed review, the denial appears factually and clinically sound. No strong basis for an appeal was identified.", "appeal_strength": "None"}
    print(f"✅ Final analysis determined: {analysis}")
    return {"final_analysis": json.dumps(analysis)}

def writer_agent_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- ✍️ Executing Adaptive Writer Agent ---")
    analysis_json = state['final_analysis']
    feedback = state.get('critic_feedback')
    revision_number = state.get('revision_number', 0) + 1
    print(f"--- Writing revision number {revision_number} ---")
    revision_instructions = ""
    if feedback and not feedback.get("approved", True):
        print(f"--- Revising letter based on critic feedback: {feedback.get('feedback')} ---")
        revision_instructions = f"**IMPORTANT REVISION INSTRUCTIONS:** A managing partner has provided feedback. You MUST revise the draft to incorporate these instructions. Feedback: \"{feedback.get('feedback')}\""
    prompt = f"""
    You are a professional medical appeals writer. Write a formal letter based on the provided analysis.
    **Patient Name:** {state['patient_name']}
    **Claim Number:** {state['claim_id']}
    **Final Analysis JSON:** {analysis_json}
    {revision_instructions}
    **Instructions:** Parse the JSON, use the `appeal_argument` as the core of the letter, and adapt the tone based on `appeal_strength`.
    """
    final_letter = run_llm_chat(prompt)
    print("✅ Letter draft composed/revised.")
    return {"final_letter": final_letter, "critic_feedback": None, "revision_number": revision_number}

def critic_agent_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 🧐 Executing Critic Agent ---")
    analysis_json = state['final_analysis']
    letter_draft = state['final_letter']
    prompt = f"""
    You are a meticulous managing partner reviewing a draft letter.
    **Case Analysis:** {analysis_json}
    **Letter Draft:** --- {letter_draft} ---
    **Task:** Review the draft against the analysis. Check for Factual Accuracy, Tone, and Clarity.
    **Output Format:** Return JSON with two keys: `approved` (boolean) and `feedback` (string).
    """
    raw_content = run_llm_chat(prompt, use_json_format=True)
    feedback_data = extract_json_from_string(raw_content)
    if not feedback_data: feedback_data = {"approved": True, "feedback": "Critic model returned a malformed response, approving by default."}
    print(f"✅ Critic review complete: {feedback_data}")
    return {"critic_feedback": feedback_data}

def human_approval_node(state: AgentState):
    # (This function is unchanged)
    print("\n--- 🧑‍💻 HUMAN-IN-THE-LOOP CHECKPOINT ---")
    analysis_json = state['final_analysis']
    analysis = json.loads(analysis_json)
    print("The agent has completed its analysis and proposes the following strategy:")
    print(f"  - **Appeal Strength:** {analysis.get('appeal_strength')}")
    print(f"  - **Core Argument:** {analysis.get('appeal_argument')}")
    if analysis.get('appeal_strength') == "None":
        print("\n**The agent recommends NOT proceeding with an appeal.**")
    user_input = input("Approve this strategy and proceed to write the letter? [y/n]: ").lower()
    if user_input != 'y':
        print("--- 🛑 Human rejected the plan. Halting workflow. ---")
        raise InterruptedError("Workflow stopped by user at approval checkpoint.")
    print("--- ✅ Human approved the plan. Proceeding... ---")
    return

# --- Graph Workflow ---

# --- THE FIX: This node now accepts the whole state and extracts the case_id ---
def load_case_data(state: AgentState):
    """Dynamically loads and parses case data from text files."""
    case_id = state['case_id'] # Extract the case_id string from the state
    print(f"--- 🕵️ Parsing documents for Case ID: {case_id} ---")
    case_dir = os.path.join(PROCESSED_DATA_DIR, 'case_files', case_id)
    try:
        with open(os.path.join(case_dir, 'denial_letter.txt'), 'r', encoding='utf-8') as f: denial_text = f.read()
        with open(os.path.join(case_dir, 'emr_note.txt'), 'r', encoding='utf-8') as f: emr_text = f.read()
    except FileNotFoundError as e: raise FileNotFoundError(f"Required document not found: {e.filename}")
    prompt = f"Extract `patient_name`, `claim_id`, and `denial_reason` as JSON from the following documents:\n**Denial Letter:** --- {denial_text} ---\n**EMR Note:** --- {emr_text} ---"
    raw_content = run_llm_chat(prompt, use_json_format=True)
    extracted_data = extract_json_from_string(raw_content)
    if not extracted_data: raise ValueError(f"Failed to parse case data for case {case_id}")
    
    # Return the full set of initial data for the state
    return {
        "case_id": case_id,
        "patient_name": extracted_data.get("patient_name"),
        "claim_id": extracted_data.get("claim_id"),
        "denial_reason": extracted_data.get("denial_reason"),
        "revision_number": 0
    }

def route_after_fact_check(state: AgentState):
    # (This function is unchanged)
    print("--- Routing based on Fact-Checker result ---")
    if state.get("factual_analysis", {}).get("contradiction_found"): return "direct_to_decision"
    else: return "check_for_nuance"

def route_after_critic(state: AgentState):
    # (This function is unchanged)
    print("--- Routing based on Critic review ---")
    revision_number = state.get('revision_number', 0)
    if state.get("critic_feedback", {}).get("approved", False):
        print(">> Route: Letter approved. Finishing process.")
        return "end_process"
    elif revision_number >= MAX_REVISIONS:
        print(f">> Route: Revision limit ({MAX_REVISIONS}) reached. Finishing process.")
        return "end_process"
    else:
        print(">> Route: Revisions requested. Returning to writer.")
        return "request_revision"

def main(case_id_to_process: str):
    """Defines and runs the agent with parallelization and a human approval step."""
    workflow = StateGraph(AgentState)
    
    # Add all nodes
    workflow.add_node("load_case", load_case_data)
    workflow.add_node("legal_research", legal_agent_node)
    workflow.add_node("medical_research", medical_agent_node)
    workflow.add_node("fact_checker", fact_checker_node)
    workflow.add_node("nuance_finder", nuance_finder_node)
    workflow.add_node("final_decision", final_decision_node)
    workflow.add_node("human_approval", human_approval_node)
    workflow.add_node("writer", writer_agent_node)
    workflow.add_node("critic", critic_agent_node)

    # Build the graph
    workflow.set_entry_point("load_case")
    workflow.add_edge("load_case", "legal_research")
    workflow.add_edge("load_case", "medical_research")
    workflow.add_edge(["legal_research", "medical_research"], "fact_checker")
    workflow.add_conditional_edges("fact_checker", route_after_fact_check, {"direct_to_decision": "final_decision", "check_for_nuance": "nuance_finder"})
    workflow.add_edge("nuance_finder", "final_decision")
    workflow.add_edge("final_decision", "human_approval")
    workflow.add_edge("human_approval", "writer")
    workflow.add_edge("writer", "critic")
    workflow.add_conditional_edges("critic", route_after_critic, {"end_process": END, "request_revision": "writer"})

    app = workflow.compile()
    print("✅ Agent graph with Parallelization and HITL compiled successfully.")
    
    print(f"\n--- Running Full Case Analysis for {case_id_to_process} ---")
    try:
        final_state = app.invoke({"case_id": case_id_to_process})
        final_letter = final_state.get('final_letter')
        if final_letter:
            print("\n\n--- 📄 FINAL DRAFT APPEAL LETTER 📄 ---")
            print(final_letter)
        else:
            print("\n--- WORKFLOW COMPLETED BUT NO FINAL LETTER WAS GENERATED ---")
            
    except InterruptedError:
        print("\n--- Workflow halted by user. ---")
    except Exception as e:
        print(f"❌ An unexpected error occurred during case {case_id_to_process}: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        case_id = sys.argv[1]
    else:
        case_id = "case_001"
    main(case_id)