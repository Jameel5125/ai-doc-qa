import { useState } from 'react'
import axios from 'axios'

function UploadBox({ onUploadSuccess, sessionId }) {
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState(null)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setFileName(file.name)
    setUploading(true)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('session_id', sessionId)

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/upload`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
})
      onUploadSuccess(res.data.filename)
    } catch (err) {
      console.error(err)
      alert('Upload failed. Check the backend terminal for errors.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="rounded-xl p-6 text-center"
      style={{ background: 'var(--surface-alt)', border: '1.5px dashed var(--primary)' }}
    >
      <div className="text-3xl mb-2">🪔</div>
      <p className="font-mono text-[10px] tracking-widest uppercase mb-4" style={{ color: 'var(--ink-dim)' }}>
        Your Document
      </p>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="cursor-pointer inline-block px-5 py-2.5 rounded-full font-medium text-sm text-white transition hover:opacity-90"
        style={{ background: 'var(--primary)' }}
      >
        {uploading ? 'Uploading…' : 'Choose PDF'}
      </label>

      {fileName && (
        <p className="mt-3 text-xs font-mono truncate" style={{ color: 'var(--ink-dim)' }}>
          {fileName}
        </p>
      )}
    </div>
  )
}

export default UploadBox