import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Scale, Mail } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="forgot-password">
      <style>{`
        .forgot-password {
          --fp-bg: #f7f6f3;
          --fp-panel: #ffffff;
          --fp-surface: #f1efe9;
          --fp-surface-hover: #e9e6dd;

          --fp-accent: #a9762f;
          --fp-accent-light: #c99a52;

          --fp-border: rgba(0, 0, 0, 0.1);
          --fp-border-focus: rgba(169, 118, 47, 0.4);

          --fp-title: #1f2430;
          --fp-text: #4a4f5c;
          --fp-muted: #7a7f8c;

          background: var(--fp-bg);
          min-height: 80vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 64px 24px;
        }

        .forgot-password__container {
          width: 100%;
          max-width: 380px;
        }

        .forgot-password__header {
          text-align: center;
          margin-bottom: 32px;
        }

        .forgot-password__icon {
          color: var(--fp-accent);
          margin-bottom: 12px;
        }

        .forgot-password__title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--fp-title);
          margin: 0;
        }

        .forgot-password__subtitle {
          font-size: 0.85rem;
          color: var(--fp-muted);
          margin: 6px 0 0;
        }

        .forgot-password__card {
          background: var(--fp-panel);
          border: 1px solid var(--fp-border);
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 2px 14px rgba(0, 0, 0, 0.05);
        }

        .forgot-password__success {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .forgot-password__success-icon {
          color: var(--fp-accent);
        }

        .forgot-password__success-text {
          font-size: 0.88rem;
          color: var(--fp-text);
          line-height: 1.6;
          margin: 0;
        }

        .forgot-password__success-email {
          color: var(--fp-title);
        }

        .forgot-password__field {
          margin-bottom: 16px;
        }

        .forgot-password__label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--fp-accent);
          margin-bottom: 8px;
        }

        .forgot-password__input {
          width: 100%;
          font-family: inherit;
          font-size: 0.9rem;
          color: var(--fp-title);
          background: var(--fp-surface);
          border: 1px solid var(--fp-border);
          border-radius: 10px;
          padding: 11px 14px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .forgot-password__input:focus {
          background: var(--fp-panel);
          border-color: var(--fp-border-focus);
          box-shadow: 0 0 0 3px rgba(169, 118, 47, 0.12);
        }

        .forgot-password__submit {
          width: 100%;
          padding: 12px 20px;
          font-size: 0.9rem;
          font-weight: 600;
          color: #ffffff;
          background: var(--fp-accent);
          border: none;
          border-radius: 10px;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(169, 118, 47, 0.28);
          transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease, opacity 0.18s ease;
          margin-bottom: 16px;
        }

        .forgot-password__submit:hover:not(:disabled) {
          transform: translateY(-1px);
          background: #8f632a;
          box-shadow: 0 6px 18px rgba(169, 118, 47, 0.36);
        }

        .forgot-password__submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .forgot-password__back-row {
          text-align: center;
          font-size: 0.85rem;
          color: var(--fp-muted);
          margin: 0;
        }

        .forgot-password__link {
          color: var(--fp-accent);
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .forgot-password__link:hover {
          color: #8f632a;
        }
      `}</style>

      <div className="forgot-password__container">
        <div className="forgot-password__header">
          <Scale size={26} className="forgot-password__icon" style={{ margin: '0 auto 12px' }} />
          <h1 className="forgot-password__title">Reset your password</h1>
          <p className="forgot-password__subtitle">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        {sent ? (
          <div className="forgot-password__card forgot-password__success">
            <Mail size={28} className="forgot-password__success-icon" />
            <p className="forgot-password__success-text">
              If an account exists for <strong className="forgot-password__success-email">{email}</strong>, a password reset link has been sent.
              Check your inbox (and spam folder).
            </p>
            <Link to="/login" className="forgot-password__link">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="forgot-password__card">
            <div className="forgot-password__field">
              <label className="forgot-password__label">Email</label>
              <input
                type="email"
                required
                className="forgot-password__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" disabled={loading} className="forgot-password__submit">
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
            <p className="forgot-password__back-row">
              <Link to="/login" className="forgot-password__link">Back to login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}