import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Scale } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!token) {
      toast.error('Reset link is invalid or missing a token')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      await authService.resetPassword(token, password)
      toast.success('Password reset successful! Please log in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset link is invalid or expired')
    } finally {
      setLoading(false)
    }
  }

  const styles = (
    <style>{`
      .reset-password {
        --rp-bg: #f7f6f3;
        --rp-panel: #ffffff;
        --rp-surface: #f1efe9;
        --rp-surface-hover: #e9e6dd;

        --rp-accent: #a9762f;
        --rp-accent-light: #c99a52;

        --rp-red: #c0392b;

        --rp-border: rgba(0, 0, 0, 0.1);
        --rp-border-focus: rgba(169, 118, 47, 0.4);

        --rp-title: #1f2430;
        --rp-muted: #7a7f8c;

        background: var(--rp-bg);
        min-height: 80vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 64px 24px;
      }

      .reset-password__container {
        width: 100%;
        max-width: 380px;
      }

      .reset-password__error-text {
        font-size: 0.88rem;
        color: var(--rp-red);
        text-align: center;
        margin: 0 0 16px;
      }

      .reset-password__error-link {
        display: block;
        text-align: center;
        font-size: 0.88rem;
        font-weight: 600;
        color: var(--rp-accent);
        text-decoration: none;
      }

      .reset-password__error-link:hover {
        color: #8f632a;
      }

      .reset-password__header {
        text-align: center;
        margin-bottom: 32px;
      }

      .reset-password__icon {
        color: var(--rp-accent);
        margin: 0 auto 12px;
        display: block;
      }

      .reset-password__title {
        font-family: "Playfair Display", Georgia, serif;
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--rp-title);
        margin: 0;
      }

      .reset-password__form {
        background: var(--rp-panel);
        border: 1px solid var(--rp-border);
        border-radius: 16px;
        padding: 28px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        box-shadow: 0 2px 14px rgba(0, 0, 0, 0.05);
      }

      .reset-password__label {
        display: block;
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--rp-accent);
        margin-bottom: 8px;
      }

      .reset-password__input {
        width: 100%;
        font-family: inherit;
        font-size: 0.9rem;
        color: var(--rp-title);
        background: var(--rp-surface);
        border: 1px solid var(--rp-border);
        border-radius: 10px;
        padding: 11px 14px;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
      }

      .reset-password__input:focus {
        background: var(--rp-panel);
        border-color: var(--rp-border-focus);
        box-shadow: 0 0 0 3px rgba(169, 118, 47, 0.12);
      }

      .reset-password__submit {
        width: 100%;
        padding: 12px 20px;
        font-size: 0.9rem;
        font-weight: 600;
        color: #ffffff;
        background: var(--rp-accent);
        border: none;
        border-radius: 10px;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(169, 118, 47, 0.28);
        transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease, opacity 0.18s ease;
      }

      .reset-password__submit:hover:not(:disabled) {
        transform: translateY(-1px);
        background: #8f632a;
        box-shadow: 0 6px 18px rgba(169, 118, 47, 0.36);
      }

      .reset-password__submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    `}</style>
  )

  if (!token) {
    return (
      <div className="reset-password">
        {styles}
        <div className="reset-password__container">
          <p className="reset-password__error-text">
            This reset link is invalid or has expired.
          </p>
          <Link to="/forgot-password" className="reset-password__error-link">
            Request a new link
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="reset-password">
      {styles}
      <div className="reset-password__container">
        <div className="reset-password__header">
          <Scale size={26} className="reset-password__icon" />
          <h1 className="reset-password__title">Set a new password</h1>
        </div>

        <form onSubmit={handleSubmit} className="reset-password__form">
          <div>
            <label className="reset-password__label">New password</label>
            <input
              type="password"
              required
              minLength={6}
              className="reset-password__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="reset-password__label">Confirm password</label>
            <input
              type="password"
              required
              minLength={6}
              className="reset-password__input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" disabled={loading} className="reset-password__submit">
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      </div>
    </div>
  )
}