
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Sparkles, Send, ScrollText, AlertCircle } from 'lucide-react'
import { caseService } from '../services/caseService'
import './LawyerResearch.css'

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
    <div className="research">
      <div className="research__header">
        <Sparkles size={20} className="research__header-icon" />
        <h1 className="research__title">Legal Research Assistant</h1>
      </div>
      <p className="research__subtitle">
        Ask a legal research question. Answers synthesize general legal knowledge — always verify specifics independently.
      </p>

      {/* Conversation history */}
      <div className="research__history">
        {history.map((item, i) => (
          <div key={i} className="research__exchange">
            <div className="research__query-row">
              <div className="research__query-bubble">
                {item.query}
              </div>
            </div>

            <div className="research__answer-card">
              <div className="research__answer-header">
                <Sparkles size={14} className="research__answer-icon" />
                <span className="research__answer-label">AI Response</span>
              </div>
              <p className="research__answer-text">{item.result.response}</p>

              {item.result.applicableLaws?.length > 0 && (
                <div className="research__laws-block">
                  <div className="research__laws-header">
                    <ScrollText size={13} className="research__laws-icon" />
                    <span className="research__laws-label">Applicable Laws</span>
                  </div>
                  <div className="research__laws-list">
                    {item.result.applicableLaws.map((law, j) => (
                      <div key={j} className="research__law-item">
                        <p className="research__law-act">{law.act} — {law.section}</p>
                        <p className="research__law-desc">{law.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.result.verifyIndependently?.length > 0 && (
                <div className="research__verify-box">
                  <AlertCircle size={13} className="research__verify-icon" />
                  <div>
                    <p className="research__verify-title">Verify independently:</p>
                    <ul className="research__verify-list">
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
          <div className="research__loading">
            <Sparkles size={14} className="research__loading-icon" /> Researching…
          </div>
        )}

        {history.length === 0 && !loading && (
          <div className="research__empty">
            <Sparkles size={24} className="research__empty-icon" />
            <p className="research__empty-text">Ask your first research question below.</p>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleAsk} className="research__input-form">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Limitation period for filing a property dispute suit?"
          className="research__input"
        />
        <button type="submit" disabled={loading} className="research__send-btn">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}