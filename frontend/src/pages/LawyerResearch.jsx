import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Sparkles, Send, ScrollText, AlertCircle } from 'lucide-react'
import { caseService } from '../services/caseService'

export default function LawyerResearch() {
  const { caseId } = useParams()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])

  const handleAsk = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    const currentQuery = query
    setQuery('')
    setLoading(true)

    try {
      const res = await caseService.researchAssist(currentQuery, caseId || null)
      setHistory(prev => [...prev, { query: currentQuery, result: res.data.data.research }])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Research assist failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles size={20} className="text-[var(--color-brass)]" />
        <h1 className="font-display text-2xl">Legal Research Assistant</h1>
      </div>
      <p className="text-sm text-[var(--color-slate)] mb-8">
        Ask a legal research question. Answers synthesize general legal knowledge — always verify specifics independently.
      </p>

      {/* Conversation history */}
      <div className="space-y-6 mb-8">
        {history.map((item, i) => (
          <div key={i} className="space-y-3">
            <div className="flex justify-end">
              <div className="max-w-[80%] px-4 py-2.5 rounded-lg bg-[var(--color-navy)] text-white text-sm">
                {item.query}
              </div>
            </div>

            <div className="surface p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-[var(--color-brass)]" />
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-slate)]">AI Response</span>
              </div>
              <p className="text-sm text-[var(--color-ink)] leading-relaxed mb-4">{item.result.response}</p>

              {item.result.applicableLaws?.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ScrollText size={13} className="text-[var(--color-slate)]" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-slate)]">Applicable Laws</span>
                  </div>
                  <div className="space-y-1.5">
                    {item.result.applicableLaws.map((law, j) => (
                      <div key={j} className="p-2.5 bg-[var(--color-navy-50)] rounded-md">
                        <p className="text-xs font-semibold">{law.act} — {law.section}</p>
                        <p className="text-[11px] text-[var(--color-slate)] mt-0.5">{law.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.result.verifyIndependently?.length > 0 && (
                <div className="flex items-start gap-2 p-2.5 bg-[var(--color-crimson)]/5 border border-[var(--color-crimson)]/20 rounded-md">
                  <AlertCircle size={13} className="text-[var(--color-crimson)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-semibold text-[var(--color-crimson)] mb-1">Verify independently:</p>
                    <ul className="text-[11px] text-[var(--color-slate)] space-y-0.5">
                      {item.result.verifyIndependently.map((point, j) => (
                        <li key={j}>• {point}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-slate)]">
            <Sparkles size={14} className="text-[var(--color-brass)] animate-pulse" /> Researching…
          </div>
        )}

        {history.length === 0 && !loading && (
          <div className="surface p-8 text-center">
            <Sparkles size={24} className="mx-auto text-[var(--color-slate-light)] mb-3" />
            <p className="text-sm text-[var(--color-slate)]">Ask your first research question below.</p>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleAsk} className="flex items-center gap-2 sticky bottom-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Limitation period for filing a property dispute suit?"
          className="input-field"
        />
        <button type="submit" disabled={loading} className="btn-primary !p-3 shrink-0">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}