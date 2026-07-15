import os
from datetime import datetime, timezone
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def add_document(session_id: str, filename: str):
    result = supabase.table("sessions").select("*").eq("session_id", session_id).execute()

    if result.data:
        documents = result.data[0]["documents"] or []
    else:
        documents = []

    # remove any existing entry with the same filename, same as before
    documents = [d for d in documents if d["filename"] != filename]

    documents.append({
        "filename": filename,
        "uploaded_at": datetime.now(timezone.utc).isoformat()
    })

    supabase.table("sessions").upsert({
        "session_id": session_id,
        "documents": documents
    }).execute()


def get_documents(session_id: str):
    result = supabase.table("sessions").select("*").eq("session_id", session_id).execute()

    if not result.data:
        return []

    return result.data[0]["documents"] or []