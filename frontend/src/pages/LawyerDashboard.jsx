import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { lawyerService } from '../services/lawyerService'
import CaseCard from '../components/CaseCard'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

export default function LawyerDashboard() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => lawyerService.getMyCases().then(res => setCases(res.data.data.cases)).finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const handleAccept = async (caseId) => {
    try {
      await lawyerService.acceptCase(caseId)
      toast.success('Case accepted')
      load()
    } catch { toast.error('Failed to accept case') }
  }

  const pending = cases.filter(c => c.status === 'lawyer_assigned')
  const active = cases.filter(c => c.status === 'in_progress')

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl">Your case docket</h1>
        <Link to="/lawyer/research" className="btn-brass !py-2 !px-4 !text-sm">
          <Sparkles size={14} /> Ask AI Research
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Pending requests', value: pending.length },
          { label: 'Active cases', value: active.length },
          { label: 'Total cases', value: cases.length },
        ].map((stat, i) => (
          <div key={i} className="surface p-5">
            <p className="text-3xl font-display text-[var(--color-navy)]">{stat.value}</p>
            <p className="text-xs text-[var(--color-slate)] uppercase font-semibold mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {pending.length > 0 && (
        <div className="mb-10">
          <h2 className="font-display text-lg mb-4">New requests</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {pending.map(c => (
              <div key={c._id} className="file-card p-5">
                <span className="docket-stamp mb-2 inline-flex">{c.caseNumber}</span>
                <h3 className="font-semibold mb-1">{c.title}</h3>
                <p className="text-sm text-[var(--color-slate)] mb-4 line-clamp-2">{c.description}</p>
                <button onClick={() => handleAccept(c._id)} className="btn-primary !py-2 !px-4 !text-sm">Accept case</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-display text-lg mb-4">All cases</h2>
      {loading ? <p className="text-[var(--color-slate)]">Loading…</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map(c => <CaseCard key={c._id} caseItem={c} />)}
        </div>
      )}
    </div>
  )
}