from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter

PDF_PATH = "uploads/rpa.pdf"  # change this to your actual file

reader = PdfReader(PDF_PATH)

full_text = ""
for page in reader.pages:
    full_text += page.extract_text() + "\n"

print(f"Total characters extracted: {len(full_text)}\n")

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
)

chunks = text_splitter.split_text(full_text)

print(f"Number of chunks: {len(chunks)}\n")

for i, chunk in enumerate(chunks[:3]):  # just preview the first 3 chunks
    print(f"--- Chunk {i + 1} (length {len(chunk)}) ---")
    print(chunk)
    print()