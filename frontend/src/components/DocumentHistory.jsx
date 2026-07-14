import { useState, useEffect } from 'react'
import axios from 'axios'

function DocumentHistory({ sessionId, onSelectDocument, activeFilename }) {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/documents`, {
  params: { session_id: sessionId }
})
        setDocuments(res.data.documents)
      } catch (err) {
        console.error('Failed to fetch document history', err)
      } finally {
        setLoading(false)
      }
    }

    if (sessionId) fetchDocuments()
  }, [sessionId])

  if (loading) return <p className="text-xs" style={{ color: 'var(--ink-dim)' }}>Loading history…</p>
  if (documents.length === 0) return null

  return (
    <div className="mt-4">
      <p className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: 'var(--ink-dim)' }}>
        Past Uploads
      </p>
      <div className="space-y-1">
        {documents.map((doc) => (
          <button
            key={doc.filename}
            onClick={() => onSelectDocument(doc.filename)}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-mono truncate transition"
            style={{
              background: doc.filename === activeFilename ? 'var(--primary)' : 'var(--surface-alt)',
              color: doc.filename === activeFilename ? '#fff' : 'var(--ink)',
            }}
          >
            📄 {doc.filename}
          </button>
        ))}
      </div>
    </div>
  )
}

export default DocumentHistory