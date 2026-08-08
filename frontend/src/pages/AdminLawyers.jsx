import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { CheckCircle, XCircle, ShieldCheck } from 'lucide-react'
import { adminService } from '../services/AdminService'
import './AdminLawyer.css'

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
  { value: '', label: 'All' },
]

export default function AdminLawyers() {
  const [lawyers, setLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('pending')
  const [actingId, setActingId] = useState(null)

  const fetchLawyers = () => {
    setLoading(true)
    const params = status ? { verificationStatus: status } : {}
    adminService.getAllLawyers(params)
      .then(res => setLawyers(res.data.data.lawyers))
      .catch(() => toast.error('Failed to fetch lawyers'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchLawyers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const handleVerify = async (lawyerId) => {
    setActingId(lawyerId)
    try {
      await adminService.verifyLawyer(lawyerId)
      toast.success('Lawyer verified')
      setLawyers(prev => prev.filter(l => l._id !== lawyerId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    } finally {
      setActingId(null)
    }
  }

  const handleReject = async (lawyerId) => {
    const reason = window.prompt('Reason for rejection (optional):') || ''
    setActingId(lawyerId)
    try {
      await adminService.rejectLawyer(lawyerId, reason)
      toast.success('Lawyer rejected')
      setLawyers(prev => prev.filter(l => l._id !== lawyerId))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed')
    } finally {
      setActingId(null)
    }
  }

  return (
    <div className="admin-lawyers">
      <div className="admin-lawyers__header">
        <ShieldCheck size={20} className="admin-lawyers__header-icon" />
        <h1 className="admin-lawyers__title">Lawyer Verification</h1>
      </div>

      <div className="admin-lawyers__tabs">
        {STATUS_TABS.map(tab => (
          <button
            key={tab.value}
            className={`admin-lawyers__tab ${status === tab.value ? 'admin-lawyers__tab--active' : ''}`}
            onClick={() => setStatus(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="admin-lawyers__loading">Loading…</p>
      ) : lawyers.length === 0 ? (
        <div className="admin-lawyers__empty">
          <ShieldCheck size={32} className="admin-lawyers__empty-icon" />
          <p>No lawyers in this category.</p>
        </div>
      ) : (
        <div className="admin-lawyers__table-wrap">
          <table className="admin-lawyers__table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email / Phone</th>
                <th>Bar Council ID</th>
                <th>Specializations</th>
                <th>Practice Cities</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {lawyers.map(l => (
                <tr key={l._id}>
                  <td>{l.userId?.name || '—'}</td>
                  <td>
                    <div>{l.userId?.email}</div>
                    <div className="admin-lawyers__muted">{l.userId?.phone}</div>
                  </td>
                  <td>{l.barCouncilId || <span className="admin-lawyers__muted">Not provided</span>}</td>
                  <td>{l.specializations?.length ? l.specializations.join(', ') : <span className="admin-lawyers__muted">None</span>}</td>
                  <td>{l.practiceCities?.length ? l.practiceCities.join(', ') : <span className="admin-lawyers__muted">None</span>}</td>
                  <td>
                    <span className={`admin-lawyers__badge admin-lawyers__badge--${l.verificationStatus}`}>
                      {l.verificationStatus}
                    </span>
                  </td>
                  <td>
                    {l.verificationStatus === 'pending' && (
                      <div className="admin-lawyers__actions">
                        <button
                          disabled={actingId === l._id}
                          onClick={() => handleVerify(l._id)}
                          className="admin-lawyers__btn admin-lawyers__btn--verify"
                        >
                          <CheckCircle size={14} /> Verify
                        </button>
                        <button
                          disabled={actingId === l._id}
                          onClick={() => handleReject(l._id)}
                          className="admin-lawyers__btn admin-lawyers__btn--reject"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}