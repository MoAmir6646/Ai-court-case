import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ShieldCheck, Lock } from 'lucide-react'
import { authService } from '../services/authService'
import './AdminLogin.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authService.login({ email, password })
      const { user, token } = res.data.data

      if (user.role !== 'admin') {
        toast.error('This account is not authorized as admin.')
        setLoading(false)
        return
      }

      // store token same way the rest of the app expects
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))

      toast.success(`Welcome back, ${user.name}`)
      navigate('/admin/lawyers')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <div className="admin-login__header">
          <ShieldCheck size={28} className="admin-login__icon" />
          <h1 className="admin-login__title">Admin Login</h1>
          <p className="admin-login__subtitle">Nyaya Sahayak — restricted access</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login__form">
          <div className="admin-login__field">
            <label className="admin-login__label">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-login__input"
              placeholder="admin@nyayasahayak.com"
            />
          </div>

          <div className="admin-login__field">
            <label className="admin-login__label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-login__input"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="admin-login__submit">
            <Lock size={16} />
            {loading ? 'Signing in…' : 'Sign in as Admin'}
          </button>
        </form>
      </div>
    </div>
  )
}