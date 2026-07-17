
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Scale, Briefcase } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'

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

      // Role-mismatch guard: lawyer portal se sirf lawyer/admin login kar sakte hain
      if (isLawyerPortal && user.role !== 'lawyer' && user.role !== 'admin') {
        toast.error('Ye account lawyer ke roop mein registered nahi hai. Client login page use karein.')
        setLoading(false)
        return
      }
      // Regular portal se lawyer login na kare (galti se apne dashboard pe na pahunch jaye)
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
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {isLawyerPortal ? (
            <>
              <Briefcase size={26} className="mx-auto text-[var(--color-brass)] mb-3" />
              <span className="docket-stamp mb-3 inline-flex">Advocate Portal</span>
              <h1 className="font-display text-2xl">Advocate login</h1>
              <p className="text-sm text-[var(--color-slate)] mt-1">Access your case docket and consultations</p>
            </>
          ) : (
            <>
              <Scale size={26} className="mx-auto text-[var(--color-brass)] mb-3" />
              <h1 className="font-display text-2xl">Welcome back</h1>
              <p className="text-sm text-[var(--color-slate)] mt-1">Log in to continue your case</p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className={`surface p-6 space-y-4 ${isLawyerPortal ? '!border-[var(--color-brass)]/30' : ''}`}>
          <div>
            <label className="label-field">Email</label>
            <input type="email" required className="input-field"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input type="password" required className="input-field"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" disabled={loading} className={isLawyerPortal ? 'btn-brass w-full' : 'btn-primary w-full'}>
            {loading ? 'Signing in…' : 'Log in'}
          </button>  
        </form>

        <p className="text-center text-sm text-[var(--color-slate)] mt-6">
          Don't have an account?{' '}
          <Link to={isLawyerPortal ? '/register?role=lawyer' : '/register'} className="text-[var(--color-navy)] font-semibold">
            Sign up
          </Link>
        </p>
        {!isLawyerPortal && (
          <p className="text-center text-xs text-[var(--color-slate-light)] mt-2">
            Advocate?{' '}
            <Link to="/login?portal=lawyer" className="text-[var(--color-brass)] font-semibold">Use lawyer login</Link>
          </p>
        )}
      </div>
    </div>
  )
}