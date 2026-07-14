import json
import os
from datetime import datetime

STORE_PATH = "sessions.json"

def _load():
    if not os.path.exists(STORE_PATH):
        return {}
    try:
        with open(STORE_PATH, "r") as f:
            return json.load(f)
    except json.JSONDecodeError:
        print("Warning: sessions.json was corrupted, resetting it.")
        return {}

def _save(data):
    with open(STORE_PATH, "w") as f:
        json.dump(data, f, indent=2)

def add_document(session_id: str, filename: str):
    data = _load()
    if session_id not in data:
        data[session_id] = []
    
    data[session_id] = [d for d in data[session_id] if d["filename"] != filename]
    
    data[session_id].append({
        "filename": filename,
        "uploaded_at": datetime.utcnow().isoformat()
    })
    _save(data)

def get_documents(session_id: str):
    data = _load()
    return data.get(session_id, [])