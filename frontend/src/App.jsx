import { useState } from 'react'
import UploadBox from './components/UploadBox'
import ChatBox from './components/ChatBox'
import { getSessionId } from './utils/session';
import DocumentHistory from './components/DocumentHistory'
function App() {
  const [filename, setFilename] = useState(null)
  const [sessionId] = useState(() => getSessionId());
  const scrollToApp = () => {
    document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">

      {/* NAV */}
      <nav className="flex items-center justify-between max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🪔</span>
          <span className="font-display text-3xl font-bold" style={{ color: 'var(--ink)' }}>
            Ask<span style={{ color: 'var(--primary)' }}>Genie</span>
          </span>
        </div>
        <button
          onClick={scrollToApp}
          className="font-medium text-sm px-5 py-2 rounded-full transition hover:opacity-90"
          style={{ background: 'var(--primary)', color: '#fff' }}
        >
          Try it now
        </button>
      </nav>

      {/* HERO */}
      <header className="max-w-4xl mx-auto px-6 pt-12 pb-20 text-center">
        <span
          className="font-mono text-xs tracking-widest uppercase px-3 py-1 rounded-full"
          style={{ background: 'var(--surface-alt)', color: 'var(--primary)' }}
        >
          The shortest path to the right page.
        </span>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-6 leading-tight" style={{ color: 'var(--ink)' }}>
          Stop Scrolling. <br />Start Asking.
        </h1>
        <p className="mt-5 text-lg max-w-xl mx-auto" style={{ color: 'var(--ink-dim)' }}>
          Upload any PDF and AskGenie finds the answer inside — instantly,
          in plain language, with the exact page it came from.
        </p>
        <button
          onClick={scrollToApp}
          className="mt-8 font-display font-semibold px-8 py-3.5 rounded-full text-white transition hover:opacity-90"
          style={{ background: 'var(--primary)' }}
        >
          ✨ Make AI Work
        </button>
      </header>

      {/* APP */}
      <section id="app-section" className="max-w-6xl mx-auto px-6 pb-20">
        <div
          className="rounded-2xl p-8 md:p-12 card-shadow"
          style={{ background: 'var(--surface-alt)', border: '1px solid var(--line)' }}
        >
          <div className="grid md:grid-cols-[320px_1fr] gap-10">
            <aside>
  <UploadBox onUploadSuccess={setFilename} sessionId={sessionId} />
  {filename && (
    <div
      className="mt-4 p-3 rounded-lg font-mono text-xs flex items-center gap-2"
      style={{ background: 'var(--surface-alt)', color: 'var(--primary-dark)' }}
    >
      <span>🧞</span> Locked and Loaded — {filename}
    </div>
  )}
  <DocumentHistory
    sessionId={sessionId}
    onSelectDocument={setFilename}
    activeFilename={filename}
  />
</aside>
            <main>
              <ChatBox filename={filename} sessionId={sessionId} />
            </main>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-10" style={{ color: 'var(--ink)' }}>
          Your Documents, Made Searchable.
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '📄', title: 'Upload your PDF', desc: 'Drop in any PDF — reports, contracts, papers, notes.' },
            { icon: '💭', title: 'Ask Your Question', desc: 'Ask questions naturally and receive precise answers from your document.' },
            { icon: '🎯', title: 'Get your answer, sourced', desc: 'AskGenie replies instantly and shows exactly which page it came from.' },
          ].map((step, i) => (
            <div
    key={i}
    className="rounded-xl p-6"
    style={{ background: 'var(--surface-alt)', border: '1px solid var(--line)' }}
  >
              <div className="text-3xl mb-3">{step.icon}</div>
              <h3 className="font-display font-semibold mb-1.5" style={{ color: 'var(--ink)' }}>{step.title}</h3>
              <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-8 border-t" style={{ borderColor: 'var(--line)' }}>
        <p className="font-mono text-xs" style={{ color: 'var(--ink-dim)', background: 'var(--surface-alt)' }}>
          AskGenie — AI-powered document question answering.
        </p>
      </footer>
    </div>
  )
}

export default App