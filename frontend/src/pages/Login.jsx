

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Scale, Briefcase } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import './Login.css'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isLawyerPortal = searchParams.get('portal') === 'lawyer'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authService.login(form)
      const { user, token } = res.data.data

      if (isLawyerPortal && user.role !== 'lawyer' && user.role !== 'admin') {
        toast.error('Ye account lawyer ke roop mein registered nahi hai. Client login page use karein.')
        setLoading(false)
        return
      }
      if (!isLawyerPortal && user.role === 'lawyer') {
        toast.error('Ye lawyer account hai. Kripya "For Lawyers" portal se login karein.')
        setLoading(false)
        return
      }

      login(user, token)
      toast.success('Welcome back!')
      navigate(user.role === 'admin' ? '/admin/dashboard' : user.role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login__wrap">
        <div className="login__header">
          {isLawyerPortal ? (
            <>
              <Briefcase size={26} className="login__header-icon" />
              <span className="login__stamp">Advocate Portal</span>
              <h1 className="login__title">Advocate login</h1>
              <p className="login__subtitle">Access your case docket and consultations</p>
            </>
          ) : (
            <>
              <Scale size={26} className="login__header-icon" />
              <h1 className="login__title">Welcome back</h1>
              <p className="login__subtitle">Log in to continue your case</p>
            </>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className={`login__card ${isLawyerPortal ? 'login__card--lawyer' : ''}`}
        >
          <div className="login__field">
            <label className="login__label">Email</label>
            <input
              type="email"
              required
              className="login__input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="login__field">
            <div className="login__label-row">
              <label className="login__label">Password</label>
              <Link to="/forgot-password" className="login__forgot-link">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              className="login__input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button type="submit" disabled={loading} className="login__submit">
            {loading ? 'Signing in…' : 'Log in'}
          </button>
        </form>

        <p className="login__footer">
          Don't have an account?{' '}
          <Link to={isLawyerPortal ? '/register?role=lawyer' : '/register'} className="login__footer-link">
            Sign up
          </Link>
        </p>

        {!isLawyerPortal && (
          <p className="login__switch-portal">
            Advocate?{' '}
            <Link to="/login?portal=lawyer" className="login__switch-portal-link">
              Use lawyer login
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}