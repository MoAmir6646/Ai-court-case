import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Users, Scale, FileText, IndianRupee, BadgeCheck, UserCheck, Mail, Phone } from 'lucide-react'
import api from '../services/api'
import './AdminDashboard.css'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [pendingLawyers, setPendingLawyers] = useState([])
  const [unverifiedUsers, setUnverifiedUsers] = useState([])

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setStats(res.data.data.stats))
    api.get('/admin/lawyers', { params: { verificationStatus: 'pending' } })
      .then(res => setPendingLawyers(res.data.data.lawyers))
    api.get('/admin/unverified-users')
      .then(res => setUnverifiedUsers(res.data.data.users))
  }, [])

  const handleVerify = async (lawyerId) => {
    try {
      await api.put(`/admin/verify-lawyer/${lawyerId}`)
      toast.success('Lawyer verified')
      setPendingLawyers(prev => prev.filter(l => l._id !== lawyerId))
    } catch { toast.error('Verification failed') }
  }

  const handleVerifyUser = async (userId) => {
    try {
      await api.put(`/admin/verify-user/${userId}`)
      toast.success('User verified')
      setUnverifiedUsers(prev => prev.filter(u => u._id !== userId))
    } catch { toast.error('Verification failed') }
  }

  const cards = stats ? [
    { icon: Users, label: 'Total Users', value: stats.totalUsers },
    { icon: Scale, label: 'Verified Lawyers', value: stats.totalLawyers },
    { icon: FileText, label: 'Total Cases', value: stats.totalCases },
    { icon: IndianRupee, label: 'Payments Completed', value: stats.totalPayments },
  ] : []

  return (
    <div className="admin-dashboard">
      <h1 className="admin-dashboard__title">Admin control room</h1>

      <div className="admin-dashboard__stats-grid">
        {cards.map((c, i) => (
          <div key={i} className="admin-dashboard__stat-card">
            <c.icon size={18} className="admin-dashboard__stat-icon" />
            <p className="admin-dashboard__stat-value">{c.value}</p>
            <p className="admin-dashboard__stat-label">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="admin-dashboard__panel">
        <h2 className="admin-dashboard__panel-title">Pending lawyer verifications</h2>

        {pendingLawyers.length === 0 ? (
          <p className="admin-dashboard__empty">No pending verifications.</p>
        ) : (
          <div className="admin-dashboard__list">
            {pendingLawyers.map((l) => (
              <div key={l._id} className="admin-dashboard__list-item">
                <div>
                  <p className="admin-dashboard__lawyer-name">{l.userId?.name}</p>
                  <p className="admin-dashboard__lawyer-meta">
                    Bar Council: {l.barCouncilId} · {l.barCouncilState}
                  </p>
                </div>
                <button onClick={() => handleVerify(l._id)} className="admin-dashboard__verify-btn">
                  <BadgeCheck size={14} /> Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🔥 NEW: Pending user (client) verifications */}
      <div className="admin-dashboard__panel">
        <h2 className="admin-dashboard__panel-title">Pending user verifications</h2>

        {unverifiedUsers.length === 0 ? (
          <p className="admin-dashboard__empty">No pending user verifications.</p>
        ) : (
          <div className="admin-dashboard__list">
            {unverifiedUsers.map((u) => (
              <div key={u._id} className="admin-dashboard__list-item">
                <div>
                  <p className="admin-dashboard__lawyer-name">{u.name}</p>
                  <p className="admin-dashboard__lawyer-meta">
                    <Mail size={12} /> {u.email}
                    {u.phone && <> · <Phone size={12} /> {u.phone}</>}
                  </p>
                </div>
                <button onClick={() => handleVerifyUser(u._id)} className="admin-dashboard__verify-btn">
                  <UserCheck size={14} /> Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}