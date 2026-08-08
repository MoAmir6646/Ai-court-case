import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Scale, Briefcase, User, BadgeCheck } from 'lucide-react'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import api from '../services/api'
import './Register.css'

const STATES = [
  'Uttar Pradesh', 'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu',
  'West Bengal', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Bihar',
  'Punjab', 'Haryana', 'Kerala', 'Telangana', 'Andhra Pradesh'
]

const SPECIALIZATIONS = ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other']

// 🔥 Turns raw backend/network errors into clear, specific messages for the user.
function getFriendlyErrorMessage(err, context) {
  const rawMessage = err?.response?.data?.message || ''
  const status = err?.response?.status
  const lowerMsg = rawMessage.toLowerCase()

  // 🔥 FIX: Check the MORE SPECIFIC "lawyer profile already exists" case FIRST,
  // before the generic "already exists" check below — otherwise this message
  // gets wrongly matched by the email/phone check and shows a misleading popup.
  if (lowerMsg.includes('lawyer profile already exists')) {
    return 'Aapka lawyer profile pehle se ban chuka hai (shayad isi Bar Council ID se). Login karein ya apna Bar Council ID check karein.'
  }

  // Duplicate user (email or phone) — backend sends one combined message,
  // so we look at what the user actually typed to be specific.
  if (lowerMsg.includes('already exists with this email or phone')) {
    return 'Is email ya phone number se pehle se ek account bana hua hai. Login karein ya doosra email/phone try karein.'
  }

  // Duplicate Bar Council ID (Mongo E11000 style errors sometimes leak through)
  if (rawMessage.includes('E11000') || lowerMsg.includes('duplicate key')) {
    if (lowerMsg.includes('barcouncilid')) {
      return 'Yeh Bar Council ID pehle se registered hai. Apna ID dobara check karein.'
    }
    return 'Yeh detail pehle se registered hai. Kripya check karke dobara try karein.'
  }

  if (status === 400 && rawMessage) {
    return rawMessage // backend already sends a clear validation message
  }

  if (!err?.response) {
    return 'Server se connect nahi ho paya. Apna internet check karein aur dobara try karein.'
  }

  if (context === 'lawyer-profile') {
    return rawMessage || 'Aapka account ban gaya hai, lekin lawyer profile save karne mein dikkat aayi. Support se sampark karein.'
  }

  return rawMessage || 'Kuch galat ho gaya. Kripya dobara try karein.'
}

export default function Register() {
  const [searchParams] = useSearchParams()
  const preRole = searchParams.get('role') === 'lawyer' ? 'lawyer' : 'user'
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', role: preRole,
    barCouncilId: '', barCouncilState: '',
    specializations: [], city: '', state: ''
  })
  const [loading, setLoading] = useState(false)
  const submittingRef = useRef(false) // 🔥 hard guard against double-submit (e.g. double-click, double Enter)
  const { login } = useAuth()
  const navigate = useNavigate()

  const isLawyer = form.role === 'lawyer'

  const toggleSpecialization = (spec) => {
    setForm(prev => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter(s => s !== spec)
        : [...prev.specializations, spec]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // 🔥 Block duplicate submits (double-click, double Enter, slow network + impatient re-click)
    if (submittingRef.current) return

    if (isLawyer) {
      if (!form.barCouncilId.trim()) {
        toast.error('Bar Council Enrollment ID zaroori hai lawyer signup ke liye')
        return
      }
      if (!form.barCouncilState) {
        toast.error('Bar Council State select karna zaroori hai')
        return
      }
      if (form.specializations.length === 0) {
        toast.error('Kam se kam ek specialization select karein')
        return
      }
      if (!form.city.trim()) {
        toast.error('Practice city zaroori hai')
        return
      }
    }

    submittingRef.current = true
    setLoading(true)

    try {
      const res = await authService.register({
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, role: form.role
      })
      const { token } = res.data.data

      // User account created successfully at this point.
      let lawyerProfileFailed = false

      if (isLawyer) {
        localStorage.setItem('token', token)
        try {
          await api.post('/lawyers/register', {
            barCouncilId: form.barCouncilId,
            barCouncilState: form.barCouncilState,
            enrollmentYear: new Date().getFullYear(),
            specializations: form.specializations,
            experienceYears: 0,
            practiceCities: [form.city, form.barCouncilState],
            consultationFee: 500
          })
        } catch (lawyerErr) {
          lawyerProfileFailed = true
          toast.error(getFriendlyErrorMessage(lawyerErr, 'lawyer-profile'))
        }
        localStorage.removeItem('token')
      }

      // 🔥 Only show the "all good" success message if everything actually succeeded.
      if (!lawyerProfileFailed) {
        toast.success(
          isLawyer
            ? 'Account created! Login karke apna dashboard access karein.'
            : 'Account created! Ab login karein.'
        )
        navigate(isLawyer ? '/login?portal=lawyer' : '/login')
      }
      // if lawyerProfileFailed, we already showed the specific error above and
      // deliberately do NOT navigate away, so the user can see what happened.

    } catch (err) {
      toast.error(getFriendlyErrorMessage(err, 'account'))
    } finally {
      setLoading(false)
      submittingRef.current = false
    }
  }

  return (
    <div className="register">
      <div className="register__container">
        <div className="register__header">
          <Scale size={26} className="register__header-icon" />
          <h1 className="register__title">Create your account</h1>
          <p className="register__subtitle">Get matched with the right advocate</p>
        </div>

        <form onSubmit={handleSubmit} className="register__form">
          {/* Role selector */}
          <div className="register__role-grid">
            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'user' })}
              className={`register__role-btn ${!isLawyer ? 'register__role-btn--active-user' : ''}`}
            >
              <User size={20} />
              <span className="register__role-label">I need a lawyer</span>
            </button>

            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'lawyer' })}
              className={`register__role-btn ${isLawyer ? 'register__role-btn--active-lawyer' : ''}`}
            >
              <Briefcase size={20} />
              <span className="register__role-label">I am a lawyer</span>
            </button>
          </div>

          {isLawyer && (
            <div className="register__notice">
              <BadgeCheck size={15} className="register__notice-icon" />
              <p className="register__notice-text">
                Bar Council ID compulsory hai. Bina verification ke aap client-facing listing mein nahi dikhenge.
              </p>
            </div>
          )}

          <div className="register__field">
            <label className="register__label">Full name</label>
            <input required className="register__input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="register__field">
            <label className="register__label">Email</label>
            <input type="email" required className="register__input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="register__field">
            <label className="register__label">Phone</label>
            <input required className="register__input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>

          {/* Bar Council ID — compulsory, sirf lawyer ke liye */}
          {isLawyer && (
            <>
              <div className="register__field">
                <label className="register__label">
                  Bar Council Enrollment ID <span className="register__required">*</span>
                </label>
                <input
                  required
                  className="register__input"
                  placeholder="e.g. UP/1234/2015"
                  value={form.barCouncilId}
                  onChange={(e) => setForm({ ...form, barCouncilId: e.target.value })}
                />
                <p className="register__hint">
                  Bina certified Bar Council ID ke lawyer account create nahi hoga.
                </p>
              </div>

              <div className="register__field">
                <label className="register__label">
                  Bar Council State <span className="register__required">*</span>
                </label>
                <select
                  required
                  className="register__select"
                  value={form.barCouncilState}
                  onChange={(e) => setForm({ ...form, barCouncilState: e.target.value })}
                >
                  <option value="">Select state</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="register__field">
                <label className="register__label">
                  Specializations <span className="register__required">*</span>
                </label>
                <div className="register__spec-grid">
                  {SPECIALIZATIONS.map(spec => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => toggleSpecialization(spec)}
                      className={`register__spec-btn ${form.specializations.includes(spec) ? 'register__spec-btn--active' : ''}`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              <div className="register__field">
                <label className="register__label">
                  Practice City <span className="register__required">*</span>
                </label>
                <input
                  required
                  className="register__input"
                  placeholder="e.g. Lucknow"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="register__field">
            <label className="register__label">Password</label>
            <input type="password" required minLength={6} className="register__input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>

          <button type="submit" disabled={loading} className="register__submit">
            {loading ? 'Creating account…' : isLawyer ? 'Create lawyer account' : 'Create account'}
          </button>
        </form>

        <p className="register__login-row">
          Already have an account?{' '}
          <Link to={isLawyer ? '/login?portal=lawyer' : '/login'} className="register__login-link">Log in</Link>
        </p>
      </div>
    </div>
  )
}