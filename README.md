# Medical Claim Appeal Agent

A multi-agent system that reviews a denied health insurance claim and drafts the appeal letter.

It reads the insurer's denial letter, the patient's medical record and the health plan's rules. It then checks whether the denial holds up against the evidence and decides how strong an appeal would be. A person approves that plan before any letter gets written. After that, a writer agent drafts the letter and a critic agent reviews it.

It can run entirely on local open-source models through [Ollama](https://ollama.com), so medical records never have to leave the machine. OpenAI is available as a switchable option.

> **All patient data in this project is synthetic.** The names, dates of birth, record numbers and claims in the sample cases are made up for development. No real patient information is used or stored here.

## How it works

```mermaid
flowchart TD
    A[Load case: LLM extracts patient, claim ID and denial reason] --> B[Legal research: plan rules from Neo4j]
    A --> C[Medical research: evidence from vector search]
    B --> D[Fact-checker: does the evidence contradict the denial?]
    C --> D
    D -- contradiction found --> F[Final decision]
    D -- no contradiction --> E[Nuance-finder: look for a gray-area argument]
    E --> F
    F --> H{Human approval}
    H -- approve --> W[Writer drafts the appeal letter]
    H -- reject --> X[Stop]
    H -- send feedback --> R[Revise the argument] --> H
    W --> K[Critic reviews the draft]
    K -- needs changes, max 2 rounds --> W
    K -- approved --> Z[Final letter]
```

1. **Load the case.** An LLM pulls the patient name, claim ID and the reason for denial out of the denial letter and medical record. The output is structured JSON.
2. **Research in parallel.**
   - The **legal agent** queries a Neo4j knowledge graph built from the plan document for the plan's "medical necessity" criteria.
   - The **medical agent** searches a ChromaDB vector store of medical records, clinical guidelines and research abstracts. It uses `all-MiniLM-L6-v2` embeddings.
3. **Find the argument.** The **fact-checker** looks for a direct contradiction between the denial and the evidence. If it finds none, the **nuance-finder** looks for a gray-area argument, such as substantial compliance or clinical judgment.
4. **Decide in plain code, not by the LLM:**
   - A direct contradiction means a **strong** appeal.
   - A gray-area argument means a **moderate** appeal.
   - Otherwise the agent recommends **not appealing**, and it says so.
5. **Human approval.** The case stops at `Pending Approval`. A reviewer can approve, reject, retry the analysis, or send written feedback to have the argument revised.
6. **Write and review.** The writer drafts a formal appeal letter and adjusts its tone to the appeal's strength. The critic checks it for accuracy, tone and clarity and can send it back for revision. The loop is capped at two rounds.

## Tech stack

| Layer | Tools |
|---|---|
| Agent workflow | LangGraph, LangChain |
| Models | Ollama (local open-source models such as Phi-3), OpenAI (optional) |
| Retrieval | ChromaDB, Hugging Face `sentence-transformers` embeddings, Neo4j knowledge graph |
| Reference data | CMS HCPCS codes (July 2025), ICD-10 code list (January 2025), AAOS clinical guideline for total knee replacement, research abstracts |
| Backend | Django REST Framework, JWT auth, Celery workers, Redis |
| Database | SQLite locally, PostgreSQL in production |
| Frontend | React, Vite |
| Deployment | Render blueprint (`render.yaml`): backend and frontend web services, Postgres and Redis. `Procfile` defines the web and Celery worker processes |

## Project layout

```
erisa_agent.py              Command-line version of the full agent, with a terminal approval prompt
evaluate.py                 Runs the agent over a list of test cases in one batch
cases/tasks.py              The same workflow as Celery tasks, used by the web app
cases/views.py              REST API: create case, approve, reject, retry, revise
knowledge_graph_builder.py  Extracts plan rules from a plan document into Neo4j using an LLM
vector_store_builder.py     Chunks and embeds documents into ChromaDB
data/processed/medical_corpus/  Code sets, clinical guideline and literature used for retrieval
vectorstore/                Prebuilt ChromaDB index
frontend/                   React app: dashboard, case upload, case review and approval
synthesis_agent.py, writer_agent.py  Early prototypes, kept for reference
```

## Running it locally

**Prerequisites:** Python 3.13, Node.js, Redis, Neo4j, and Ollama with a model pulled (for example `ollama pull phi3`).

```bash
# 1. Install and configure
pip install -r requirements.txt
cp .env.example .env          # then fill in SECRET_KEY, NEO4J_PASSWORD and so on

# 2. Build the knowledge bases
python vector_store_builder.py
python knowledge_graph_builder.py   # needs a plan document; see "Sample cases" below

# 3. Start the backend and a worker
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
celery -A erisa_project worker -l info     # add --pool=eventlet on Windows

# 4. Start the frontend
cd frontend
npm install
echo "VITE_API_BASE_URL=http://127.0.0.1:8000" > .env
npm run dev
```

Sign in, create a case, and upload three text files: the denial letter, the medical record note and the plan document excerpt. The analysis runs in the background, and the case moves to `Pending Approval` for your review.

### Command-line version

```bash
python erisa_agent.py case_001
python evaluate.py
```

These read case files from `data/processed/case_files/<case_id>/`, which must contain `denial_letter.txt`, `emr_note.txt` and `spd_excerpt.txt`.

### Sample cases

Development used ten synthetic knee replacement denial cases. They are not in the current tree. To try the command-line version, add your own synthetic cases in the layout above.

## Limitations

- The medical evidence search and the clinical guideline are written for **total knee replacement** denials. Supporting other procedures needs new reference documents and a more general search query.
- The legal agent asks one fixed question of the graph: the plan's medical necessity criteria.
- `evaluate.py` runs the agent over a batch of cases but does not grade the results yet. The next step is labelled outcomes per case (should this denial be appealed, and on what grounds) so each change can be scored against the last.
- If the critic agent returns malformed output, the draft is approved by default. A stricter version would retry or flag it for a person.

## Author

Chandra Prakash Reddy Kalwakolu · [GitHub](https://github.com/Reddy-kalwakolu) · [LinkedIn](https://www.linkedin.com/in/chandra-prakash-reddy-kalwakolu-60a119229)
