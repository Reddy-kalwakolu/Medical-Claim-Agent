## File: writer_agent.py
import os
from langchain.vectorstores import Chroma
from langchain.embeddings import HuggingFaceEmbeddings
from neo4j import GraphDatabase

# --- Configuration ---
VECTORSTORE_DIR = 'vectorstore'
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")  # set in .env

# --- Knowledge Base Connectors ---

def get_vector_store():
    """Loads the existing ChromaDB vector store."""
    print("Connecting to Vector Store...")
    if not os.path.exists(VECTORSTORE_DIR):
        print("❌ Error: Vector store directory not found. Please run the builder script first.")
        return None
    
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
    vector_store = Chroma(persist_directory=VECTORSTORE_DIR, embedding_function=embeddings)
    print("✅ Connected to Vector Store.")
    return vector_store

class Neo4jGraph:
    """A class to interact with the Neo4j database."""
    def __init__(self, uri, user, password):
        print("Connecting to Knowledge Graph...")
        try:
            self.driver = GraphDatabase.driver(uri, auth=(user, password))
            self.driver.verify_connectivity()
            print("✅ Connected to Knowledge Graph.")
        except Exception as e:
            print(f"❌ Error connecting to Neo4j: {e}")
            self.driver = None

    def close(self):
        if self.driver is not None:
            self.driver.close()

    def execute_query(self, query, parameters=None):
        if self.driver is None:
            return []
        with self.driver.session() as session:
            result = session.run(query, parameters)
            return [record.data() for record in result]

# --- Agent Definitions ---

class LegalAgent:
    """The agent responsible for legal and contractual reasoning."""
    def __init__(self, graph_db):
        self.graph_db = graph_db

    def find_plan_rules(self, term: str):
        """
        Uses the Knowledge Graph to find the specific criteria for a given term.
        """
        print(f"\n--- 👨‍⚖️ Legal Agent searching for rules on: '{term}' ---")
        query = """
        MATCH (t:Term {name: $term_name})-[:INCLUDES]->(c:Criterion)
        RETURN c.name AS criterion
        """
        results = self.graph_db.execute_query(query, parameters={'term_name': term})
        
        if results:
            print("✅ Found the following criteria:")
            criteria = [res['criterion'] for res in results]
            for c in criteria:
                print(f"   - {c}")
            return criteria
        else:
            print("❌ No specific criteria found in the Knowledge Graph.")
            return []

class MedicalAgent:
    """The agent responsible for finding supporting medical evidence."""
    def __init__(self, vector_store):
        self.vector_store = vector_store

    def find_supporting_evidence(self, topic: str, k: int = 3):
        """
        Uses the Vector Store to find the most relevant documents for a given topic.
        """
        print(f"\n--- 👩‍⚕️ Medical Agent searching for evidence on: '{topic}' ---")
        if self.vector_store is None:
            return []
            
        results = self.vector_store.similarity_search(topic, k=k)
        
        if results:
            print(f"✅ Found {len(results)} relevant document chunks.")
            # For this simulation, we'll just return the text content for the synthesis agent
            return [doc.page_content for doc in results]
        else:
            print("❌ No relevant evidence found in the Vector Store.")
            return []

class SynthesisAgent:
    """The agent responsible for finding the core contradiction."""
    def __init__(self):
        # In a real application, this agent would have an LLM connector.
        pass

    def find_contradiction(self, denial_reason: str, plan_rules: list, medical_evidence: list):
        """
        Simulates an LLM call to analyze the inputs and find the core argument.
        """
        print(f"\n--- 🧠 Synthesis Agent analyzing the case ---")
        print(f"Denial Reason: '{denial_reason}'")
        
        # --- This is where a real LLM would perform complex reasoning ---
        # For our test case, we can simulate this with simple logic.
        # We know the EMR note (which is in our vector store) contains the key fact.
        
        argument = None
        for evidence_chunk in medical_evidence:
            if "4-month" in evidence_chunk: # A simple check to see if we found the EMR note
                argument = (
                    "Contradiction Found: The denial states the patient did not meet the required 3-month trial of conservative therapy. "
                    "However, the medical evidence clearly documents that the patient completed a 4-month trial, "
                    "thereby satisfying the plan's criteria."
                )
                break
        
        if argument:
            print(f"✅ Core Argument Identified.")
            return argument
        else:
            print("❌ Could not identify a clear contradiction.")
            return None

class WriterAgent:
    """The agent responsible for composing the final appeal letter."""
    def __init__(self):
        # In a real application, this agent would use an LLM with a detailed prompt template.
        pass

    def write_appeal_letter(self, patient_name: str, claim_id: str, core_argument: str):
        """
        Takes the core argument and formats it into a professional letter.
        """
        print(f"\n--- ✍️ Writer Agent composing the appeal letter ---")
        
        if not core_argument:
            print("❌ Cannot write letter: No core argument provided.")
            return None

        # This is a simplified template. A real agent would use a more complex one.
        letter = f"""
[Your Company Letterhead]

Date: August 21, 2025

Unity Health Plans
Appeals Department
[Insurer Address]

RE: First Level Appeal
Patient Name: {patient_name}
Claim Number: {claim_id}

Dear Sir or Madam:

This letter serves as a formal appeal of your denial of benefits for the above-referenced claim. The services were denied for 'Failure to Meet Medical Necessity Criteria.' This denial is incorrect and should be overturned.

{core_argument.replace('Contradiction Found: ', '')}

The denial is improper as it violates the plain language of the plan document and is contrary to the documented medical facts. We expect a prompt review and reversal of this incorrect decision.

Sincerely,

[Your Name]
Erisa Recovery Analyst
"""
        print("✅ Appeal letter composed successfully.")
        return letter.strip()


# --- Main Workflow Simulation ---
def main():
    """
    Simulates the complete agentic workflow from research to final letter.
    """
    # 1. Initialize the knowledge base connections
    vector_store = get_vector_store()
    graph_db = Neo4jGraph(NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD)

    # 2. Initialize the agents
    legal_agent = LegalAgent(graph_db)
    medical_agent = MedicalAgent(vector_store)
    synthesis_agent = SynthesisAgent()
    writer_agent = WriterAgent()

    # 3. Simulate a case analysis
    print("\n\n--- Simulating Case Analysis for a TKA Denial ---")
    
    # The Legal Agent's task
    plan_criteria = legal_agent.find_plan_rules("Medical Necessity")
    
    # The Medical Agent's task
    medical_evidence = medical_agent.find_supporting_evidence("Orthopedic Surgeon's Progress Note for John Smith conservative management")

    # The Synthesis Agent's task
    denial_reason = "Failure to Meet Medical Necessity Criteria due to incomplete conservative management."
    core_argument = synthesis_agent.find_contradiction(denial_reason, plan_criteria, medical_evidence)

    # The Writer Agent's task
    if core_argument:
        final_letter = writer_agent.write_appeal_letter(
            patient_name="John Smith",
            claim_id="JS-789123-TKA",
            core_argument=core_argument
        )
        print("\n\n--- FINAL DRAFT APPEAL LETTER ---")
        print(final_letter)


    # Close the database connection
    graph_db.close()

if __name__ == "__main__":
    main()
