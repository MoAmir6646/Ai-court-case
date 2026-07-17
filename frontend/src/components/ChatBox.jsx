import { useState, useEffect, useRef } from 'react'
import { Send, Paperclip } from 'lucide-react'
import { format } from 'date-fns'

export default function ChatBox({ messages, onSend, currentUserId }) {
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="flex flex-col h-[560px] surface overflow-hidden">
      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[var(--color-paper)]">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUserId || msg.senderId?._id === currentUserId
          return (
            <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] px-4 py-2.5 rounded-lg text-sm ${
                isMe ? 'bg-[var(--color-navy)] text-white' : 'bg-white border border-[var(--color-border)] text-[var(--color-ink)]'
              }`}>
                <p>{msg.content}</p>
                <span className={`text-[10px] block mt-1 ${isMe ? 'text-white/60' : 'text-[var(--color-slate-light)]'}`}>
                  {format(new Date(msg.createdAt), 'hh:mm a')}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-2 p-3 border-t border-[var(--color-border)] bg-white">
        <button className="p-2 text-[var(--color-slate)] hover:text-[var(--color-navy)]">
          <Paperclip size={18} />
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message…"
          className="input-field !py-2"
        />
        <button onClick={handleSend} className="btn-primary !p-2.5">
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}