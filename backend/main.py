import os
from fastapi import FastAPI, UploadFile, File
from fastapi import Form 
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from fastembed import TextEmbedding
import chromadb
from groq import Groq
from functools import lru_cache
from dotenv import load_dotenv
from session_store import add_document, get_documents
load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-doc-qa-phi.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

from functools import lru_cache

@lru_cache()
def get_embedding_model():
    print("Loading embedding model...")
    return TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
chroma_client = chromadb.PersistentClient(path="./chroma_db")
collection = chroma_client.get_or_create_collection(name="documents")


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/upload")
async def upload_file(file: UploadFile = File(...), session_id: str = Form(...)):
    print(f"Upload from session: {session_id}")
    filename = file.filename
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    reader = PdfReader(file_path)
    full_text = ""
    page_map = []  # tracks which char range in full_text belongs to which page

    for page_num, page in enumerate(reader.pages, start=1):
        page_text = page.extract_text() + "\n"
        page_map.append((len(full_text), len(full_text) + len(page_text), page_num))
        full_text += page_text

    splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=100)
    chunks = splitter.split_text(full_text)

    # figure out which page each chunk starts on
    chunk_pages = []
    start_pos = 0
    for chunk in chunks:
        pos = full_text.find(chunk, start_pos)
        page_num = 1
        for start, end, p in page_map:
            if start <= pos < end:
                page_num = p
                break
        chunk_pages.append(page_num)
        start_pos = pos if pos != -1 else start_pos

    embeddings = [e.tolist() for e in get_embedding_model().embed(chunks)]

    collection.add(
    documents=chunks,
    embeddings=embeddings,
    ids=[f"{session_id}_{filename}_{i}" for i in range(len(chunks))],
    metadatas=[
        {"filename": filename, "chunk_index": i, "page": chunk_pages[i], "session_id": session_id}
        for i in range(len(chunks))
    ],
)
    add_document(session_id, filename)
    return {
        "filename": filename,
        "size_bytes": len(content),
        "characters_extracted": len(full_text),
        "num_chunks": len(chunks),
    }


class AskRequest(BaseModel):
    question: str
    filename: str
    session_id: str

@app.post("/ask")
async def ask_question(request: AskRequest):
    filename = request.filename
    question = request.question
    print(f"Question from session: {request.session_id}")
    question_embedding = [e.tolist() for e in get_embedding_model().embed([question])]

    results = collection.query(
    query_embeddings=question_embedding,
    n_results=3,
    where={
        "$and": [
            {"filename": filename},
            {"session_id": request.session_id}
        ]
    },
)
    retrieved_chunks = results["documents"][0]
    retrieved_metadata = results["metadatas"][0]
    context = "\n\n".join(retrieved_chunks)
    sources = [f"Page {m['page']}" for m in retrieved_metadata]

    prompt = f"""Answer the question using only the context below. If the answer isn't in the context, say so.

Context:
{context}

Question: {question}

Answer:"""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        max_tokens=1000,
        messages=[{"role": "user", "content": prompt}],
    )
    answer = response.choices[0].message.content

    return {
        "question": request.question,
        "answer": answer,
        "sources": sources,
    }
@app.get("/documents")
def list_documents(session_id: str):
    return {"documents": get_documents(session_id)}