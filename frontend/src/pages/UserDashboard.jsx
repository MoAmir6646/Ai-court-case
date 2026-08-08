
// import { useEffect, useState, useCallback } from 'react'
// import { Link } from 'react-router-dom'
// import { toast } from 'react-toastify'
// import { Plus, FileText, Search, X } from 'lucide-react'
// import { caseService } from '../services/caseService'
// import CaseCard from '../components/CaseCard'
// import { useAuth } from '../hooks/useAuth'
// import { useSocket } from '../hooks/useSocket'

// export default function UserDashboard() {
//   const { user } = useAuth()
//   const [cases, setCases] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState('')
//   const socketRef = useSocket()

//   const loadCases = useCallback((search = '') => {
//   setLoading(true)
//   caseService.getMyCases(search ? { search } : {})
//     .then(res => setCases(res.data.data.cases))
//     .catch(err => {
//       console.error('Cases load failed:', err)
//       toast.error('Cases load nahi ho paye')
//     })
//     .finally(() => setLoading(false))
// }, [])

//   useEffect(() => { loadCases() }, [loadCases])

//   // Debounce — 400ms typing rukne ke baad hi search fire hoga, har keystroke pe nahi
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       loadCases(searchTerm)
//     }, 400)
//     return () => clearTimeout(timer)
//   }, [searchTerm, loadCases])

//   // 🔥 NEW: Real-time listener — lawyer consultation accept kare toh turant notify karo
//   useEffect(() => {
//     const socket = socketRef.current
//     if (!socket) return

//     const handleConfirmed = (data) => {
//       toast.success(`✅ ${data.message}`, { autoClose: 8000 })
//       loadCases(searchTerm)
//     }

//     socket.on('consultation_confirmed', handleConfirmed)
//     return () => socket.off('consultation_confirmed', handleConfirmed)
//   }, [socketRef.current, loadCases, searchTerm])
 
//   useEffect(() => {
//   const socket = socketRef.current
//   if (!socket) return

//   const handleNewMessage = (data) => {
//     toast.info(`💬 ${data.from}: ${data.preview}`, { autoClose: 6000 })
//   }

//   socket.on('new_message_notification', handleNewMessage)
//   return () => socket.off('new_message_notification', handleNewMessage)
// }, [socketRef.current])
// useEffect(() => {
//   const socket = socketRef.current
//   if (!socket) return

//   const handleMatchFound = (data) => {
//     toast.success(`🎉 ${data.message}`, { autoClose: 8000 })
//     loadCases(searchTerm)
//   }

//   socket.on('lawyer_match_found', handleMatchFound)
//   return () => socket.off('lawyer_match_found', handleMatchFound)
// }, [socketRef.current, loadCases, searchTerm])
//   return (
//     <div className="max-w-7xl mx-auto px-6 py-12">
//       <div className="flex items-center justify-between mb-6">
//         <div>
//           <p className="text-xs uppercase tracking-wide text-[var(--color-slate)] font-semibold">Welcome back</p>
//           <h1 className="font-display text-3xl mt-1">{user?.name}</h1>
//         </div>
//         <Link to="/cases/new" className="btn-brass">
//           <Plus size={16} /> New case
//         </Link>
//       </div>

//       {/* Search bar */}
//       <div className="relative mb-8 max-w-md">
//         <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-slate-light)]" />
//         <input
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           placeholder="Search by title, category, or case number…"
//           className="input-field !pl-9 !pr-9"
//         />
//         {searchTerm && (
//           <button
//             onClick={() => setSearchTerm('')}
//             className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-slate-light)] hover:text-[var(--color-ink)]"
//           >
//             <X size={15} />
//           </button>
//         )}
//       </div>

//       {loading ? (
//         <p className="text-[var(--color-slate)]">Loading cases…</p>
//       ) : cases.length === 0 ? (
//         searchTerm ? (
//           <div className="surface p-12 text-center">
//             <Search size={32} className="mx-auto text-[var(--color-slate-light)] mb-4" />
//             <h3 className="font-display text-lg mb-2">Koi case nahi mila</h3>
//             <p className="text-sm text-[var(--color-slate)]">"{searchTerm}" se match karta koi case nahi hai.</p>
//           </div>
//         ) : (
//           <div className="surface p-12 text-center">
//             <FileText size={32} className="mx-auto text-[var(--color-slate-light)] mb-4" />
//             <h3 className="font-display text-lg mb-2">No cases yet</h3>
//             <p className="text-sm text-[var(--color-slate)] mb-6">File your first case to get an AI summary and lawyer matches.</p>
//             <Link to="/cases/new" className="btn-primary">File a case</Link>
//           </div>
//         )
//       ) : (
//         <>
//           {searchTerm && (
//             <p className="text-xs text-[var(--color-slate-light)] mb-4">
//               {cases.length} result{cases.length !== 1 ? 's' : ''} for "{searchTerm}"
//             </p>
//           )}
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
//             {cases.map((c) => <CaseCard key={c._id} caseItem={c} />)}
//           </div>
//         </>
//       )}
//     </div>
//   )
// }

import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Plus, FileText, Search, X } from 'lucide-react'
import { caseService } from '../services/caseService'
import CaseCard from '../components/CaseCard'
import { useAuth } from '../hooks/useAuth'
import { useSocket } from '../hooks/useSocket'
import './UserDashboard.css'

export default function UserDashboard() {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const socketRef = useSocket()

  const loadCases = useCallback((search = '') => {
  setLoading(true)
  caseService.getMyCases(search ? { search } : {})
    .then(res => setCases(res.data.data.cases))
    .catch(err => {
      console.error('Cases load failed:', err)
      toast.error('Cases load nahi ho paye')
    })
    .finally(() => setLoading(false))
}, [])

  useEffect(() => { loadCases() }, [loadCases])

  // Debounce — 400ms typing rukne ke baad hi search fire hoga, har keystroke pe nahi
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCases(searchTerm)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, loadCases])

  // 🔥 NEW: Real-time listener — lawyer consultation accept kare toh turant notify karo
  useEffect(() => {
    const socket = socketRef.current
    if (!socket) return

    const handleConfirmed = (data) => {
      toast.success(`✅ ${data.message}`, { autoClose: 8000 })
      loadCases(searchTerm)
    }

    socket.on('consultation_confirmed', handleConfirmed)
    return () => socket.off('consultation_confirmed', handleConfirmed)
  }, [socketRef.current, loadCases, searchTerm])
 
  useEffect(() => {
  const socket = socketRef.current
  if (!socket) return

  const handleNewMessage = (data) => {
    toast.info(`💬 ${data.from}: ${data.preview}`, { autoClose: 6000 })
  }

  socket.on('new_message_notification', handleNewMessage)
  return () => socket.off('new_message_notification', handleNewMessage)
}, [socketRef.current])
useEffect(() => {
  const socket = socketRef.current
  if (!socket) return

  const handleMatchFound = (data) => {
    toast.success(`🎉 ${data.message}`, { autoClose: 8000 })
    loadCases(searchTerm)
  }

  socket.on('lawyer_match_found', handleMatchFound)
  return () => socket.off('lawyer_match_found', handleMatchFound)
}, [socketRef.current, loadCases, searchTerm])

  return (
    <div className="user-dashboard">
      <div className="user-dashboard__header">
        <div>
          <p className="user-dashboard__welcome">Welcome back</p>
          <h1 className="user-dashboard__name">{user?.name}</h1>
        </div>
        <Link to="/cases/new" className="user-dashboard__new-btn">
          <Plus size={16} /> New case
        </Link>
      </div>

      {/* Search bar */}
      <div className="user-dashboard__search-wrap">
        <Search size={16} className="user-dashboard__search-icon" />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by title, category, or case number…"
          className="user-dashboard__search-input"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="user-dashboard__search-clear"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {loading ? (
        <p className="user-dashboard__loading">Loading cases…</p>
      ) : cases.length === 0 ? (
        searchTerm ? (
          <div className="user-dashboard__empty">
            <Search size={32} className="user-dashboard__empty-icon" />
            <h3 className="user-dashboard__empty-title">Koi case nahi mila</h3>
            <p className="user-dashboard__empty-desc">"{searchTerm}" se match karta koi case nahi hai.</p>
          </div>
        ) : (
          <div className="user-dashboard__empty">
            <FileText size={32} className="user-dashboard__empty-icon" />
            <h3 className="user-dashboard__empty-title">No cases yet</h3>
            <p className="user-dashboard__empty-desc">File your first case to get an AI summary and lawyer matches.</p>
            <Link to="/cases/new" className="user-dashboard__empty-cta">File a case</Link>
          </div>
        )
      ) : (
        <>
          {searchTerm && (
            <p className="user-dashboard__result-count">
              {cases.length} result{cases.length !== 1 ? 's' : ''} for "{searchTerm}"
            </p>
          )}
          <div className="user-dashboard__grid">
            {cases.map((c) => <CaseCard key={c._id} caseItem={c} />)}
          </div>
        </>
      )}
    </div>
  )
}