## File: src/pipelines/build_knowledge_base.py
## File: src/pipelines/build_knowledge_base.py
import json
import pdfplumber
from pathlib import Path

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.documents import Document

# Define paths
DATA_PATH = Path("../data")
RAW_DATA_PATH = DATA_PATH / "raw"
PROCESSED_DATA_PATH = DATA_PATH / "processed"
LEGAL_CORPUS_PATH = RAW_DATA_PATH / "legal_corpus"
KB_SAVE_PATH = PROCESSED_DATA_PATH / "knowledge_base"

def load_documents():
    """Loads and processes all raw documents for the knowledge base."""
    documents = []
    
    # 1. Load Legal PDFs
    print("Loading legal PDFs...")
    for pdf_path in LEGAL_CORPUS_PATH.glob("*.pdf"):
        text = ""
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() + "\n"
        documents.append(Document(page_content=text, metadata={"source": pdf_path.name}))
    
    # 2. Load Synthetic Cases from JSON
    print("Loading synthetic cases...")
    json_path = RAW_DATA_PATH / "synthetic_cases" / "synthetic_denial_cases_100.json"
    with open(json_path, 'r') as f:
        cases = json.load(f)
    
    for case in cases:
        # Create a single text block for each case to make it searchable
        case_text = (
            f"Case ID: {case['case_id']}\n"
            f"Scenario Type: {case['scenario_type']}\n"
            f"Patient: {case['patient']['name']} (Policy: {case['patient']['policy_id']})\n"
            f"Provider: {case['provider']['name']}\n"
            f"Claim ID: {case['claim']['id']}\n"
            f"Appeal Text: {case['gold_standard_appeal_letter']}"
        )
        documents.append(Document(page_content=case_text, metadata={"source": "synthetic_cases", "case_id": case['case_id']}))
        
    print(f"Loaded a total of {len(documents)} documents.")
    return documents

def build_and_save_kb(documents):
    """Creates and saves the FAISS vector store."""
    print("Building knowledge base...")
    
    # Chunk documents
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    chunked_docs = text_splitter.split_documents(documents)
    
    # Load embedding model
    # Using a popular, efficient model that runs locally
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    
    # Create FAISS vector store
    db = FAISS.from_documents(chunked_docs, embeddings)
    
    # Save the knowledge base locally
    KB_SAVE_PATH.mkdir(parents=True, exist_ok=True)
    db.save_local(str(KB_SAVE_PATH))
    print(f"Knowledge base saved successfully to '{KB_SAVE_PATH}'")

if __name__ == "__main__":
    all_docs = load_documents()
    build_and_save_kb(all_docs)