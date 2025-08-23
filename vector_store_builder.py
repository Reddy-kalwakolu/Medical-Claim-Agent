## File: vector_store_builder.py
import os
import json
from langchain.document_loaders import TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.vectorstores import Chroma
from langchain.embeddings import HuggingFaceEmbeddings

# --- Configuration ---
PROCESSED_DATA_DIR = 'data/processed'
VECTORSTORE_DIR = 'vectorstore'
# This is a powerful, open-source model for creating text embeddings.
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

def load_documents_from_directory(directory_path):
    """
    Walks through a directory and loads all .txt and .json files.
    """
    print(f"--- Loading documents from: {directory_path} ---")
    documents = []
    for root, _, files in os.walk(directory_path):
        for file in files:
            filepath = os.path.join(root, file)
            if file.endswith('.txt'):
                # Use TextLoader for plain text files
                loader = TextLoader(filepath, encoding='utf-8')
                documents.extend(loader.load())
            elif file.endswith('.json'):
                # Custom handling for our JSON literature file
                with open(filepath, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    for item in data:
                        # Combine title and abstract into a single text block
                        text_content = f"Title: {item['title']}\nAbstract: {item['abstract']}"
                        # We create a simple Document-like object for consistency
                        from langchain.schema import Document
                        documents.append(Document(page_content=text_content, metadata={'source': file}))
    print(f"✅ Found and loaded {len(documents)} documents.")
    return documents

def main():
    """
    Main function to build the vector store.
    """
    # 1. Load all the documents from our processed data folders
    all_docs = load_documents_from_directory(PROCESSED_DATA_DIR)

    if not all_docs:
        print("No documents found. Please ensure your data is in the 'data/processed' directory.")
        return

    # 2. Chunk the documents into smaller, manageable pieces
    print("\n--- Splitting documents into chunks ---")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, # The size of each chunk in characters
        chunk_overlap=200  # The number of characters to overlap between chunks
    )
    chunks = text_splitter.split_documents(all_docs)
    print(f"✅ Split {len(all_docs)} documents into {len(chunks)} chunks.")

    # 3. Create the embeddings and index the chunks
    print("\n--- Creating embeddings and building the vector store ---")
    print("This may take a few minutes as the model is downloaded for the first time...")
    
    # Initialize the embedding model
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)

    # Create the Chroma vector store, saving it to a local directory
    # This will process all chunks and store their vector representations.
    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=VECTORSTORE_DIR
    )
    print(f"✅ Vector store created and saved to '{VECTORSTORE_DIR}'.")

    # 4. Demonstrate a search to verify it works
    print("\n--- Performing a test search ---")
    query = "What are the criteria for a total knee arthroplasty?"
    results = vector_store.similarity_search(query, k=3) # Find the top 3 most similar chunks

    print(f"Query: {query}")
    print("\nTop 3 results:")
    for i, doc in enumerate(results):
        print(f"\n--- Result {i+1} ---")
        print(f"Source: {doc.metadata.get('source', 'Unknown')}")
        print(f"Content: {doc.page_content[:500]}...")

if __name__ == "__main__":
    main()
