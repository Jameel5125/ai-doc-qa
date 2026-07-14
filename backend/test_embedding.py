from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
import chromadb

PDF_PATH = "uploads/rpa.pdf"  # change to your actual file

# Step A: extract text
reader = PdfReader(PDF_PATH)
full_text = ""
for page in reader.pages:
    full_text += page.extract_text() + "\n"

# Step B: chunk it
text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
chunks = text_splitter.split_text(full_text)
print(f"Created {len(chunks)} chunks")

# Step C: load the embedding model
print("Loading embedding model (first run downloads it, may take a minute)...")
model = SentenceTransformer("all-MiniLM-L6-v2")

# Step D: embed the chunks
embeddings = model.encode(chunks).tolist()
print(f"Generated {len(embeddings)} embeddings, each of length {len(embeddings[0])}")

# Step E: store in ChromaDB
chroma_client = chromadb.PersistentClient(path="./chroma_db")
collection = chroma_client.get_or_create_collection(name="documents")

ids = [f"chunk_{i}" for i in range(len(chunks))]
metadatas = [{"source": PDF_PATH, "chunk_index": i} for i in range(len(chunks))]

collection.add(
    ids=ids,
    embeddings=embeddings,
    documents=chunks,
    metadatas=metadatas,
)
print("Stored chunks in ChromaDB")

# Step F: test retrieval with a sample query
query = "What is flowchart?"  # change to something relevant to your PDF
query_embedding = model.encode([query]).tolist()

results = collection.query(
    query_embeddings=query_embedding,
    n_results=3,
)

print(f"\n--- Top 3 results for query: '{query}' ---")
for i, doc in enumerate(results["documents"][0]):
    print(f"\nResult {i+1}:")
    print(doc[:300])