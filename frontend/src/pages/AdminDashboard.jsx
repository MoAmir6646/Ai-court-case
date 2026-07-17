import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Users, Scale, FileText, IndianRupee, BadgeCheck } from 'lucide-react'
import api from '../services/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [pendingLawyers, setPendingLawyers] = useState([])

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setStats(res.data.data.stats))
    api.get('/admin/lawyers', { params: { verificationStatus: 'pending' } })
      .then(res => setPendingLawyers(res.data.data.lawyers))
  }, [])

  const handleVerify = async (lawyerId) => {
    try {
      await api.put(`/admin/verify-lawyer/${lawyerId}`)
      toast.success('Lawyer verified')
      setPendingLawyers(prev => prev.filter(l => l._id !== lawyerId))
    } catch { toast.error('Verification failed') }
  }

  const cards = stats ? [
    { icon: Users, label: 'Total Users', value: stats.totalUsers },
    { icon: Scale, label: 'Verified Lawyers', value: stats.totalLawyers },
    { icon: FileText, label: 'Total Cases', value: stats.totalCases },
    { icon: IndianRupee, label: 'Payments Completed', value: stats.totalPayments },
  ] : []

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl mb-8">Admin control room</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {cards.map((c, i) => (
          <div key={i} className="surface p-5">
            <c.icon size={18} className="text-[var(--color-brass)] mb-3" />
            <p className="text-2xl font-display">{c.value}</p>
            <p className="text-xs text-[var(--color-slate)] uppercase font-semibold mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="surface p-6">
        <h2 className="font-display text-lg mb-5">Pending lawyer verifications</h2>
        {pendingLawyers.length === 0 ? (
          <p className="text-sm text-[var(--color-slate)]">No pending verifications.</p>
        ) : (
          <div className="space-y-3">
            {pendingLawyers.map((l) => (
              <div key={l._id} className="flex items-center justify-between p-4 bg-[var(--color-paper)] rounded-md">
                <div>
                  <p className="font-semibold text-sm">{l.userId?.name}</p>
                  <p className="text-xs text-[var(--color-slate)]">Bar Council: {l.barCouncilId} · {l.barCouncilState}</p>
                </div>
                <button onClick={() => handleVerify(l._id)} className="btn-brass !py-2 !px-4 !text-xs">
                  <BadgeCheck size={14} /> Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}