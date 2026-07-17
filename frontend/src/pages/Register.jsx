import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Scale, Briefcase, User, BadgeCheck } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import api from '../services/api'

const STATES = [
  'Uttar Pradesh', 'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu',
  'West Bengal', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Bihar',
  'Punjab', 'Haryana', 'Kerala', 'Telangana', 'Andhra Pradesh'
]

export default function Register() {
  const [searchParams] = useSearchParams()
  const preRole = searchParams.get('role') === 'lawyer' ? 'lawyer' : 'user'
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', role: preRole,
    barCouncilId: '', barCouncilState: ''
  })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const isLawyer = form.role === 'lawyer'

  const handleSubmit = async (e) => {
  e.preventDefault()

  if (isLawyer) {
    if (!form.barCouncilId.trim()) {
      toast.error('Bar Council Enrollment ID zaroori hai lawyer signup ke liye')
      return
    }
    if (!form.barCouncilState) {
      toast.error('Bar Council State select karna zaroori hai')
      return
    }
  }

  setLoading(true)
  try {
    const res = await authService.register({
      name: form.name, email: form.email, phone: form.phone,
      password: form.password, role: form.role
    })
    const { token } = res.data.data

    if (isLawyer) {
      // Bar Council ID save karne ke liye temporarily token use karo, phir turant logout
      const tempApi = (await import('../services/api')).default
      localStorage.setItem('token', token) // temporary — sirf lawyer profile create karne ke liye
      try {
        await tempApi.post('/lawyers/register', {
          barCouncilId: form.barCouncilId,
          barCouncilState: form.barCouncilState,
          enrollmentYear: new Date().getFullYear(),
          specializations: ['civil'],
          experienceYears: 0,
          consultationFee: 500
        })
      } catch (lawyerErr) {
        toast.error(lawyerErr.response?.data?.message || 'Bar Council ID save nahi ho paya')
      }
      localStorage.removeItem('token') // turant hata do — login page se hi session banega
    }

    toast.success(
      isLawyer
        ? 'Account created! Login karke apna dashboard access karein.'
        : 'Account created! Ab login karein.'
    )

    navigate(isLawyer ? '/login?portal=lawyer' : '/login')
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Scale size={26} className="mx-auto text-[var(--color-brass)] mb-3" />
          <h1 className="font-display text-2xl">Create your account</h1>
          <p className="text-sm text-[var(--color-slate)] mt-1">Get matched with the right advocate</p>
        </div>

        <form onSubmit={handleSubmit} className="surface p-6 space-y-4">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'user' })}
              className={`flex flex-col items-center gap-2 py-4 rounded-lg border-2 transition-all ${
                !isLawyer ? 'border-[var(--color-navy)] bg-[var(--color-navy-50)]' : 'border-[var(--color-border)] hover:border-[var(--color-slate-light)]'
              }`}
            >
              <User size={20} className={!isLawyer ? 'text-[var(--color-navy)]' : 'text-[var(--color-slate-light)]'} />
              <span className={`text-xs font-semibold ${!isLawyer ? 'text-[var(--color-navy)]' : 'text-[var(--color-slate)]'}`}>
                I need a lawyer
              </span>
            </button>

            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'lawyer' })}
              className={`flex flex-col items-center gap-2 py-4 rounded-lg border-2 transition-all ${
                isLawyer ? 'border-[var(--color-brass)] bg-[var(--color-brass)]/5' : 'border-[var(--color-border)] hover:border-[var(--color-slate-light)]'
              }`}
            >
              <Briefcase size={20} className={isLawyer ? 'text-[var(--color-brass)]' : 'text-[var(--color-slate-light)]'} />
              <span className={`text-xs font-semibold ${isLawyer ? 'text-[var(--color-brass)]' : 'text-[var(--color-slate)]'}`}>
                I am a lawyer
              </span>
            </button>
          </div>

          {isLawyer && (
            <div className="flex items-start gap-2 p-3 bg-[var(--color-brass)]/5 border border-[var(--color-brass)]/20 rounded-md">
              <BadgeCheck size={15} className="text-[var(--color-brass)] mt-0.5 shrink-0" />
              <p className="text-xs text-[var(--color-slate)]">
                Bar Council ID compulsory hai. Bina verification ke aap client-facing listing mein nahi dikhenge.
              </p>
            </div>
          )}

          <div>
            <label className="label-field">Full name</label>
            <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Email</label>
            <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Phone</label>
            <input required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>

          {/* Bar Council ID — compulsory, sirf lawyer ke liye */}
          {isLawyer && (
            <>
              <div>
                <label className="label-field">
                  Bar Council Enrollment ID <span className="text-[var(--color-crimson)]">*</span>
                </label>
                <input
                  required
                  className="input-field"
                  placeholder="e.g. UP/1234/2015"
                  value={form.barCouncilId}
                  onChange={(e) => setForm({ ...form, barCouncilId: e.target.value })}
                />
                <p className="text-[11px] text-[var(--color-slate-light)] mt-1">
                  Bina certified Bar Council ID ke lawyer account create nahi hoga.
                </p>
              </div>

              <div>
                <label className="label-field">
                  Bar Council State <span className="text-[var(--color-crimson)]">*</span>
                </label>
                <select
                  required
                  className="input-field"
                  value={form.barCouncilState}
                  onChange={(e) => setForm({ ...form, barCouncilState: e.target.value })}
                >
                  <option value="">Select state</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="label-field">Password</label>
            <input type="password" required minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>

          <button type="submit" disabled={loading} className={isLawyer ? 'btn-brass w-full' : 'btn-primary w-full'}>
            {loading ? 'Creating account…' : isLawyer ? 'Create lawyer account' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--color-slate)] mt-6">
          Already have an account?{' '}
          <Link to={isLawyer ? '/login?portal=lawyer' : '/login'} className="text-[var(--color-navy)] font-semibold">Log in</Link>
        </p>
      </div>
    </div>
  )
}