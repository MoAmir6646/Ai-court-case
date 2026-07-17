// import { Link, useNavigate } from 'react-router-dom'
// import { Scale, Menu, X, Briefcase } from 'lucide-react'
// import { useState } from 'react'
// import { useAuth } from '../hooks/useAuth'

// export default function Navbar() {
//   const { user, logout } = useAuth()
//   const navigate = useNavigate()
//   const [open, setOpen] = useState(false)

//   const dashboardPath = user?.role === 'admin' ? '/admin/dashboard'
//     : user?.role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard'

//   return (
//     <header className="sticky top-0 z-40 bg-[var(--color-ink)] text-white">
//       <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
//         <Link to="/" className="flex items-center gap-2.5">
//           <Scale size={22} strokeWidth={2} className="text-[var(--color-brass-light)]" />
//           <span className="font-display text-lg tracking-tight">Nyaya Sahayak</span>
//         </Link>

//         <nav className="hidden md:flex items-center gap-1">
//           <Link to="/lawyers" className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
//             Find a Lawyer
//           </Link>

//           {user ? (
//             <>
//               <Link to={dashboardPath} className="flex items-center gap-2 px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
//                 Dashboard
//                 {user.role === 'lawyer' && (
//                   <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-brass)]/20 text-[var(--color-brass-light)] text-[10px] font-semibold uppercase tracking-wide">
//                     <Briefcase size={10} /> Advocate
//                   </span>
//                 )}
//               </Link>
//               <button
//                 onClick={() => { logout(); navigate('/') }}
//                 className="ml-2 px-4 py-2 text-sm rounded-md border border-white/20 hover:bg-white/10 transition-colors"
//               >
//                 Sign out
//               </button>
//             </>
//           ) : (
//             <>
//               <Link
//                 to="/login?portal=lawyer"
//                 className="ml-2 flex items-center gap-1.5 px-4 py-2 text-sm rounded-md border border-[var(--color-brass-light)]/40 text-[var(--color-brass-light)] hover:bg-[var(--color-brass)]/10 transition-colors"
//               >
//                 <Briefcase size={14} /> For Lawyers
//               </Link>
//               <Link to="/login" className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
//                 Log in
//               </Link>
//               <Link to="/register" className="ml-2 btn-brass !py-2 !px-4 !text-sm">
//                 Get started
//               </Link>
//             </>
//           )}
//         </nav>

//         <button className="md:hidden" onClick={() => setOpen(!open)}>
//           {open ? <X size={22} /> : <Menu size={22} />}
//         </button>
//       </div>

//       {open && (
//         <div className="md:hidden border-t border-white/10 px-6 py-4 flex flex-col gap-3">
//           <Link to="/lawyers" onClick={() => setOpen(false)} className="text-sm text-white/80">Find a Lawyer</Link>
//           {user ? (
//             <>
//               <Link to={dashboardPath} onClick={() => setOpen(false)} className="text-sm text-white/80">
//                 Dashboard {user.role === 'lawyer' && <span className="text-[var(--color-brass-light)]">(Advocate)</span>}
//               </Link>
//               <button onClick={() => { logout(); navigate('/') }} className="text-left text-sm text-white/80">Sign out</button>
//             </>
//           ) : (
//             <>
//               <Link to="/login?portal=lawyer" onClick={() => setOpen(false)} className="flex items-center gap-1.5 text-sm text-[var(--color-brass-light)]">
//                 <Briefcase size={14} /> For Lawyers
//               </Link>
//               <Link to="/login" onClick={() => setOpen(false)} className="text-sm text-white/80">Log in</Link>
//               <Link to="/register" onClick={() => setOpen(false)} className="text-sm text-[var(--color-brass-light)] font-semibold">Get started</Link>
//             </>
//           )}
//         </div>
//       )}
//     </header>
//   )
// }



import { Link, useNavigate } from 'react-router-dom'
import { Scale, Menu, X, Briefcase, ShieldCheck, User } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

const ROLE_BADGE = {
  admin: { label: 'Admin', icon: ShieldCheck, color: 'text-[var(--color-crimson)]', bg: 'bg-[var(--color-crimson)]/10' },
  lawyer: { label: 'Advocate', icon: Briefcase, color: 'text-[var(--color-brass-light)]', bg: 'bg-[var(--color-brass)]/20' },
  user: { label: 'Client', icon: User, color: 'text-white/70', bg: 'bg-white/10' },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const dashboardPath = user?.role === 'admin' ? '/admin/dashboard'
    : user?.role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard'

  const badge = user ? ROLE_BADGE[user.role] : null
  const BadgeIcon = badge?.icon

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-ink)] text-white">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <Scale size={22} strokeWidth={2} className="text-[var(--color-brass-light)]" />
          <span className="font-display text-lg tracking-tight">Nyaya Sahayak</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link to="/lawyers" className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
            Find a Lawyer
          </Link>

          {user ? (
            <>
              {/* Role badge — hamesha visible, confirm karta hai kis account se login hai */}
              {badge && (
                <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${badge.bg} ${badge.color}`}>
                  <BadgeIcon size={12} /> {badge.label}
                </span>
              )}

              <Link to={dashboardPath} className="ml-1 px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
                Dashboard
              </Link>

              <span className="text-sm text-white/50 px-2 hidden lg:inline">|</span>
              <span className="text-sm text-white/60 hidden lg:inline max-w-[120px] truncate">{user.name}</span>

              <button
                onClick={() => { logout(); navigate('/') }}
                className="ml-2 px-4 py-2 text-sm rounded-md border border-white/20 hover:bg-white/10 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login?portal=lawyer"
                className="ml-2 flex items-center gap-1.5 px-4 py-2 text-sm rounded-md border border-[var(--color-brass-light)]/40 text-[var(--color-brass-light)] hover:bg-[var(--color-brass)]/10 transition-colors"
              >
                <Briefcase size={14} /> For Lawyers
              </Link>
              <Link to="/login" className="px-4 py-2 text-sm text-white/80 hover:text-white transition-colors">
                Log in
              </Link>
              <Link to="/register" className="ml-2 btn-brass !py-2 !px-4 !text-sm">
                Get started
              </Link>
            </>
          )}
        </nav>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 px-6 py-4 flex flex-col gap-3">
          <Link to="/lawyers" onClick={() => setOpen(false)} className="text-sm text-white/80">Find a Lawyer</Link>
          {user ? (
            <>
              {badge && (
                <span className={`flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-full text-xs font-semibold ${badge.bg} ${badge.color}`}>
                  <BadgeIcon size={12} /> {badge.label} — {user.name}
                </span>
              )}
              <Link to={dashboardPath} onClick={() => setOpen(false)} className="text-sm text-white/80">Dashboard</Link>
              <button onClick={() => { logout(); navigate('/') }} className="text-left text-sm text-white/80">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login?portal=lawyer" onClick={() => setOpen(false)} className="flex items-center gap-1.5 text-sm text-[var(--color-brass-light)]">
                <Briefcase size={14} /> For Lawyers
              </Link>
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm text-white/80">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="text-sm text-[var(--color-brass-light)] font-semibold">Get started</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}