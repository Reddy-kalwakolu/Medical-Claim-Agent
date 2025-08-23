## File: knowledge_graph_builder.py

import os
import json
from neo4j import GraphDatabase
import ollama
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# --- Configuration ---
NEO4J_URI = os.getenv("NEO4J_URI")
NEO4J_USER = os.getenv("NEO4J_USER")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")
PROCESSED_DATA_DIR = os.getenv("PROCESSED_DATA_DIR")
SPD_EXCERPT_PATH = os.path.join(PROCESSED_DATA_DIR, 'case_files', 'case_001', 'spd_excerpt.txt')

# --- Neo4j Connector ---
class Neo4jGraph:
    """A class to interact with a Neo4j database."""
    def __init__(self, uri, user, password):
        print("Connecting to Knowledge Graph...")
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
        self.driver.verify_connectivity()
        print("✅ Connected to Knowledge Graph.")

    def close(self):
        self.driver.close()

    def execute_query(self, query, parameters=None):
        with self.driver.session() as session:
            result = session.run(query, parameters)
            return [record for record in result]

# --- Core Logic ---
def extract_entities_with_llm(text_content: str):
    """
    Uses an improved prompt to extract structured entities and relationships from text.
    """
    print(f"--- Extracting entities using '{OLLAMA_MODEL}' ---")
    
    prompt = f"""
    You are an expert data analyst. Your task is to extract entities and relationships from the text below and format them as a single, valid JSON object.

    **JSON Output Rules:**
    1.  The JSON must have a "nodes" key and a "relationships" key.
    2.  "nodes" must be a list of objects. Each object must have "id", "label", and "properties" keys. Inside "properties", there MUST be a "name" key.
    3.  "relationships" must be a list of objects. Each object must have "source", "target", and "type" keys.
    4.  **Crucially, the "type" value for relationships must be a single, uppercase word representing the relationship (e.g., 'HAS_SYMPTOM', 'REQUIRES', 'INCLUDES').**

    **Example of the EXACT required format:**
    {{
      "nodes": [
        {{ "id": "Medical Necessity", "label": "Term", "properties": {{ "name": "Medical Necessity" }} }}
      ],
      "relationships": [
        {{ "source": "Procedure Name", "target": "Medical Necessity", "type": "REQUIRES" }}
      ]
    }}

    Adhere strictly to all rules.

    **Document to Analyze:**
    ---
    {text_content}
    ---
    """
    
    response = ollama.chat(
        model=OLLAMA_MODEL,
        messages=[{'role': 'user', 'content': prompt}],
        format='json'
    )
    
    print("✅ LLM extraction complete.")
    return json.loads(response['message']['content'])

def load_data_into_neo4j(graph_db: Neo4jGraph, data: dict):
    """
    Loads the structured data into the Neo4j database with improved resilience.
    """
    print("\n--- Loading extracted data into Neo4j ---")
    
    print("Clearing existing graph data...")
    graph_db.execute_query("MATCH (n) DETACH DELETE n")

    nodes = data.get('nodes', [])
    relationships = data.get('relationships', [])

    nodes_created_count = 0
    for node in nodes:
        node_label = node.get('label', 'GenericNode')
        properties = node.get('properties', {})
        node_id = node.get('id')
        node_name = properties.get('name', node_id) 

        if node_id and node_name:
            query = f"CREATE (n:`{node_label}` {{id: $id, name: $name}})"
            graph_db.execute_query(query, parameters={'id': node_id, 'name': node_name})
            nodes_created_count += 1
        else:
            print(f"⚠️ Skipping malformed node: {node}")
    print(f"✅ Created {nodes_created_count} nodes.")

    rels_created_count = 0
    for rel in relationships:
        if 'source' in rel and 'target' in rel and 'type' in rel:
            rel_type = rel['type']
            # **THE FIX: Add backticks (`) around the relationship type**
            query = (
                "MATCH (a {id: $source_id}), (b {id: $target_id}) "
                f"CREATE (a)-[:`{rel_type}`]->(b)"
            )
            graph_db.execute_query(query, parameters={'source_id': rel['source'], 'target_id': rel['target']})
            rels_created_count += 1
        else:
            print(f"⚠️ Skipping malformed relationship: {rel}")
    print(f"✅ Created {rels_created_count} relationships.")


def main():
    """Main function to orchestrate the knowledge graph creation."""
    try:
        with open(SPD_EXCERPT_PATH, 'r', encoding='utf-8') as f:
            spd_text = f.read()
        print(f"--- Loaded key document: {SPD_EXCERPT_PATH} ---")
    except FileNotFoundError:
        print(f"❌ ERROR: The file '{SPD_EXCERPT_PATH}' was not found.")
        return

    try:
        structured_data = extract_entities_with_llm(spd_text)
        
        print("--- LLM Output ---")
        print(json.dumps(structured_data, indent=2))
        
        graph = Neo4jGraph(NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD)
        load_data_into_neo4j(graph, structured_data)
        graph.close()
        
        print("\n✅ Knowledge graph built successfully!")
        print("You can now view the graph in your Neo4j Desktop application.")

    except Exception as e:
        print(f"\n❌ An unexpected error occurred: {e}")
        print("   Please ensure all services are running and configurations are correct.")

if __name__ == "__main__":
    main()