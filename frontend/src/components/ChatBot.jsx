import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2, Leaf } from 'lucide-react'
import { sendChat } from '../api/client'

export default function ChatBot() {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: 'Hi! I\'m the WayCup Earth AI assistant 🌍 Ask me about soil health, water management, climate research, sustainable agriculture, or any topic from our articles.',
  }])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const endRef                = useRef(null)

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  async function send() {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    const history = messages.map(m => ({ role: m.role, content: m.content }))
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)
    try {
      const data = await sendChat(userMsg, history)
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I couldn\'t connect right now. Please check the backend.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="fixed bottom-5 right-5 z-50 w-14 h-14 bg-earth-mid hover:bg-earth-dark text-white rounded-full shadow-xl flex items-center justify-center transition-all"
        aria-label="Open AI chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-earth-tan flex flex-col overflow-hidden" style={{ maxHeight: '520px' }}>
          {/* Header */}
          <div className="bg-earth-dark px-4 py-3 flex items-center gap-2">
            <Leaf size={16} className="text-earth-light" />
            <div>
              <p className="text-white font-semibold text-sm">WayCup Earth AI</p>
              <p className="text-earth-pale text-xs">Environmental Research Assistant</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-earth-cream/50" style={{ minHeight: 0 }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-earth-mid text-white rounded-br-none'
                    : 'bg-white text-earth-dark border border-earth-tan/50 rounded-bl-none shadow-sm'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-earth-tan/50 px-3 py-2 rounded-xl rounded-bl-none shadow-sm">
                  <Loader2 size={16} className="animate-spin text-earth-mid" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-earth-tan bg-white flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask about environmental research…"
              className="flex-1 text-sm px-3 py-2 rounded-lg border border-earth-tan focus:outline-none focus:border-earth-mid bg-earth-cream/50"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="p-2 bg-earth-mid text-white rounded-lg hover:bg-earth-dark transition-colors disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
