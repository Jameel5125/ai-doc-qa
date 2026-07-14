import { useState, useEffect } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import { saveMessage, getMessages } from '../utils/chatDb'

function ChatBox({ filename, sessionId }) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  // Load saved history whenever the active document changes
  useEffect(() => {
    const loadHistory = async () => {
      if (!filename || !sessionId) {
        setMessages([])
        return
      }
      const history = await getMessages(sessionId, filename)
      setMessages(history)
    }
    loadHistory()
  }, [filename, sessionId])

  const handleAsk = async () => {
    if (!question.trim() || !filename) return

    const userMessage = { role: 'user', text: question }
    setMessages((prev) => [...prev, userMessage])
    await saveMessage(sessionId, filename, userMessage)

    setLoading(true)
    setQuestion('')

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/ask`, {
  question: userMessage.text,
  filename: filename,
  session_id: sessionId,
})

      const aiMessage = { role: 'ai', text: res.data.answer, sources: res.data.sources }
      setMessages((prev) => [...prev, aiMessage])
      await saveMessage(sessionId, filename, aiMessage)

    } catch (err) {
      console.error(err)
      const errorMessage = { role: 'ai', text: 'Error getting answer.' }
      setMessages((prev) => [...prev, errorMessage])
      await saveMessage(sessionId, filename, errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div
        className="rounded-xl p-5 h-[560px] overflow-y-auto flex flex-col gap-4"
        style={{ background: 'var(--bg)', border: '1px solid var(--line)' }}
      >
        {messages.length === 0 && (
          <div className="m-auto text-center">
            <div className="text-3xl mb-2">🧞</div>
            <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>
              {filename ? 'Ready when you are. Ask your first question.' : 'Upload to let AI read them.'}
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={msg.role === 'user' ? 'self-end max-w-[80%]' : 'self-start max-w-[85%]'}>
            <div
              className="rounded-2xl px-4 py-2.5 text-sm leading-relaxed"
              style={
                msg.role === 'user'
                  ? { background: 'var(--primary)', color: '#fff', borderBottomRightRadius: '4px' }
                  : { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', borderBottomLeftRadius: '4px' }
              }
            >
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>

            {msg.sources && msg.sources.length > 0 && (
              <div className="flex gap-1.5 mt-1.5 flex-wrap">
                {msg.sources.map((src, j) => (
                  <span
                    key={j}
                    className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--surface-alt)', color: 'var(--gold)', border: '1px solid var(--gold)' }}
                  >
                    ✦ {src}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>
            🌀 On the way,Stay Awake...
          </p>
        )}
      </div>

      <div className="flex mt-3 gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder="What do you wish to know?"
          className="flex-1 rounded-full px-4 py-3 text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink)' }}
        />
        <button
          onClick={handleAsk}
          className="px-6 py-3 rounded-full text-sm font-semibold text-white transition hover:opacity-90"
          style={{ background: 'var(--primary)' }}
        >
          Ask
        </button>
      </div>
    </div>
  )
}

export default ChatBox