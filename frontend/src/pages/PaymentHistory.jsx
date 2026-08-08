// import { useEffect, useState } from 'react'
// import { paymentService } from '../services/paymentService'
// import { useAuth } from '../hooks/useAuth'
// import { IndianRupee, Wallet } from 'lucide-react'

// export default function PaymentHistory() {
//   const { user } = useAuth()
//   const [payments, setPayments] = useState([])
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     paymentService.getHistory()
//       .then(res => setPayments(res.data.data.payments))
//       .finally(() => setLoading(false))
//   }, [])

//   const formatDate = (date) =>
//     new Date(date).toLocaleString('en-IN', {
//       day: '2-digit', month: 'short', year: 'numeric',
//       hour: '2-digit', minute: '2-digit'
//     })

//   const statusStyle = {
//     completed: { label: '✅ Paid', color: 'text-green-600' },
//     pending: { label: '⏳ Pending', color: 'text-orange-500' },
//     failed: { label: '❌ Failed', color: 'text-red-500' },
//     refunded: { label: '↩️ Refunded', color: 'text-slate-500' },
//   }

//   return (
//     <div className="max-w-3xl mx-auto px-6 py-12">
//       <div className="flex items-center gap-2 mb-8">
//         <Wallet size={22} className="text-[var(--color-brass)]" />
//         <h1 className="font-display text-2xl">Payment History</h1>
//       </div>

//       {loading ? (
//         <p className="text-[var(--color-slate)]">Loading…</p>
//       ) : payments.length === 0 ? (
//         <div className="surface p-12 text-center">
//           <p className="text-sm text-[var(--color-slate)]">Abhi tak koi payment nahi hua hai.</p>
//         </div>
//       ) : (
//         <div className="surface divide-y divide-[var(--color-border)]">
//           {payments.map((p) => {
//             const isReceived = p.toUser?._id === user?._id || p.toUser === user?._id
//             const otherParty = isReceived ? p.fromUser : p.toUser
//             const s = statusStyle[p.status] || statusStyle.pending

//             return (
//               <div key={p._id} className="p-4 flex items-center justify-between gap-4">
//                 <div className="min-w-0">
//                   <p className="font-semibold truncate">
//                     {isReceived ? `${otherParty?.name} ne bheja` : `${otherParty?.name} ko diya`}
//                   </p>
//                   <p className="text-xs text-[var(--color-slate)] truncate">
//                     {p.caseId?.title || p.consultationId?.type || 'Consultation fee'}
//                   </p>
//                   <p className="text-[11px] text-[var(--color-slate-light)] mt-0.5">
//                     {formatDate(p.createdAt)} · {p.transactionId}
//                   </p>
//                 </div>
//                 <div className="text-right shrink-0">
//                   <p className="font-semibold flex items-center gap-0.5 justify-end">
//                     <IndianRupee size={14} /> {p.totalAmount}
//                   </p>
//                   <span className={`text-xs font-medium ${s.color}`}>{s.label}</span>
//                 </div>
//               </div>
//             )
//           })}
//         </div>
//       )}
//     </div>
//   )
// }


import { useEffect, useState } from 'react'
import { paymentService } from '../services/paymentService'
import { useAuth } from '../hooks/useAuth'
import { IndianRupee, Wallet } from 'lucide-react'
import './PaymentHistory.css'

export default function PaymentHistory() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    paymentService.getHistory()
      .then(res => setPayments(res.data.data.payments))
      .finally(() => setLoading(false))
  }, [])

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })

  const statusStyle = {
    completed: { label: '✅ Paid', className: 'payment-history__status--completed' },
    pending: { label: '⏳ Pending', className: 'payment-history__status--pending' },
    failed: { label: '❌ Failed', className: 'payment-history__status--failed' },
    refunded: { label: '↩️ Refunded', className: 'payment-history__status--refunded' },
  }

  return (
    <div className="payment-history">
      <div className="payment-history__header">
        <Wallet size={22} className="payment-history__header-icon" />
        <h1 className="payment-history__title">Payment History</h1>
      </div>

      {loading ? (
        <p className="payment-history__loading">Loading…</p>
      ) : payments.length === 0 ? (
        <div className="payment-history__empty">
          <p className="payment-history__empty-text">Abhi tak koi payment nahi hua hai.</p>
        </div>
      ) : (
        <div className="payment-history__list">
          {payments.map((p) => {
            const isReceived = p.toUser?._id === user?._id || p.toUser === user?._id
            const otherParty = isReceived ? p.fromUser : p.toUser
            const s = statusStyle[p.status] || statusStyle.pending

            return (
              <div key={p._id} className="payment-history__row">
                <div className="payment-history__info">
                  <p className="payment-history__name">
                    {isReceived ? `${otherParty?.name} ne bheja` : `${otherParty?.name} ko diya`}
                  </p>
                  <p className="payment-history__desc">
                    {p.caseId?.title || p.consultationId?.type || 'Consultation fee'}
                  </p>
                  <p className="payment-history__meta">
                    {formatDate(p.createdAt)} · {p.transactionId}
                  </p>
                </div>
                <div className="payment-history__amount-box">
                  <p className="payment-history__amount">
                    <IndianRupee size={14} /> {p.totalAmount}
                  </p>
                  <span className={`payment-history__status ${s.className}`}>{s.label}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}