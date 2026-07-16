# AskGenie 📄🤖

A full-stack RAG (Retrieval-Augmented Generation) app — upload a PDF, ask questions about it, and get answers grounded in the document with page-level citations.

**Live demo:** [ai-doc-qa-phi.vercel.app](https://ai-doc-qa-phi.vercel.app)
⏳ Note: This app is hosted on Render's free tier, which spins down after periods of inactivity. If the backend hasn't been used recently, the first request may take 30–50 seconds to respond while the server wakes up. Subsequent requests will be fast.
---

## Tech Stack

**Backend:** FastAPI · Supabase (Postgres + pgvector) · fastembed (`BAAI/bge-small-en-v1.5`) · Groq (Llama 3.3 70B) · pypdf · LangChain Text Splitters
**Frontend:** React · Vite · Tailwind CSS · IndexedDB (chat history)
**Deployment:** Render (backend) · Vercel (frontend)

## Architecture

Upload → PDF parsed & chunked → embedded via fastembed → stored in Supabase (pgvector).
Ask → question embedded → similarity search via Postgres RPC → top chunks passed to Groq → grounded answer with page citations returned.

Document history and session data are stored in Supabase; per-document chat history is cached client-side in IndexedDB.

## Architecture Notes

- **Embeddings** moved from `sentence-transformers` → `fastembed` to drop the `torch` dependency, which was causing out-of-memory crashes on free-tier hosting.
- **Storage** moved from local ChromaDB + a JSON file → Supabase (Postgres + pgvector), since Render's free tier uses an ephemeral filesystem that wipes local data on every restart.

---

## Local Setup

### Prerequisites
- Python 3.11+, Node.js 18+
- A [Supabase](https://supabase.com/) project (free tier)
- A [Groq](https://groq.com/) API key (free tier)

### Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env`:
```env
GROQ_API_KEY=your_groq_api_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
```

Run the Supabase setup SQL (see below) in the SQL Editor, then:
```bash
uvicorn main:app --reload
```
API docs at `http://127.0.0.1:8000/docs`.

### Frontend
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://127.0.0.1:8000
```

```bash
npm run dev
```

### Supabase Schema
```sql
create extension if not exists vector;

create table sessions (
  session_id text primary key,
  documents jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table document_chunks (
  id bigserial primary key,
  session_id text references sessions(session_id),
  filename text,
  chunk_index int,
  page_number int,
  content text,
  embedding vector(384)
);

create index on document_chunks using ivfflat (embedding vector_cosine_ops);

create or replace function match_chunks(
  query_embedding vector(384),
  match_session_id text,
  match_filename text,
  match_count int
)
returns table (content text, page_number int, similarity float)
language sql stable
as $$
  select content, page_number, 1 - (embedding <=> query_embedding) as similarity
  from document_chunks
  where session_id = match_session_id and filename = match_filename
  order by embedding <=> query_embedding
  limit match_count;
$$;
```

---

## Roadmap
- [ ] OCR for scanned PDFs
- [ ] Multi-document Q&A
- [ ] Streaming responses
- [ ] PDF preview with page jump
- [ ] Drag-and-drop upload
