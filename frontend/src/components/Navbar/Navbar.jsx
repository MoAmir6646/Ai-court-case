// import { Link, useNavigate } from 'react-router-dom'
// import { Scale, Menu, X, Briefcase, ShieldCheck, User, Wallet } from 'lucide-react'
// import { useState } from 'react'
// import { useAuth } from "../../hooks/useAuth";
// import './Navbar.css'

// const ROLE_BADGE = {
//   admin: { label: 'Admin', icon: ShieldCheck, className: 'navbar__badge--admin' },
//   lawyer: { label: 'Advocate', icon: Briefcase, className: 'navbar__badge--lawyer' },
//   user: { label: 'Client', icon: User, className: 'navbar__badge--user' },
// }

// export default function Navbar() {
//   const { user, logout } = useAuth()
//   const navigate = useNavigate()
//   const [open, setOpen] = useState(false)

//   const dashboardPath = user?.role === 'admin' ? '/admin/dashboard'
//     : user?.role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard'

//   const badge = user ? ROLE_BADGE[user.role] : null
//   const BadgeIcon = badge?.icon
//   const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : ''

//   return (
//     <header className="navbar">
//       <div className="navbar__container">
//         <Link to="/" className="navbar__brand">
//           <span className="navbar__brand-icon">
//             <Scale size={20} strokeWidth={2.25} />
//           </span>
//           <span className="navbar__brand-name">Nyaya Sahayak</span>
//         </Link>

//         <nav className="navbar__links">
//           <Link to="/lawyers" className="navbar__link">
//             Find a Lawyer
//           </Link>
//           <Link to="/legal-guide" className="navbar__link">
//             Legal Guide
//           </Link>

//           {user ? (
//             <>
//               {/* Role badge — hamesha visible, confirm karta hai kis account se login hai */}
//               {badge && (
//                 <span className={`navbar__badge ${badge.className}`}>
//                   <BadgeIcon size={12} />
//                   {badge.label}
//                 </span>
//               )}

//               <Link to={dashboardPath} className="navbar__link">
//                 Dashboard
//               </Link>

//               {/* Settings link — sirf lawyer ke liye */}
//               {user.role === 'lawyer' && (
//                 <Link to="/lawyer/settings" className="navbar__link">
//                   Settings
//                 </Link>
//               )}

//               {/* Payment History link */}
//               <Link to="/payments/history" className="navbar__link navbar__link--icon">
//                 <Wallet size={14} /> Payments
//               </Link>

//               <span className="navbar__divider" aria-hidden="true" />

//               <span className="navbar__user">
//                 <span className="navbar__user-avatar">{userInitial}</span>
//                 <span className="navbar__user-name">{user.name}</span>
//               </span>

//               <button
//                 onClick={() => { logout(); navigate('/') }}
//                 className="navbar__signout"
//               >
//                 Sign out
//               </button>
//             </>
//           ) : (
//             <>
//               <Link to="/login?portal=lawyer" className="navbar__link navbar__link--lawyer">
//                 <Briefcase size={14} /> For Lawyers
//               </Link>
//               <Link to="/login" className="navbar__link">
//                 Log in
//               </Link>
//               <Link to="/register" className="navbar__cta">
//                 Get started
//               </Link>
//             </>
//           )}
//         </nav>

//         <button
//           className="navbar__toggle"
//           onClick={() => setOpen(!open)}
//           aria-label={open ? 'Close menu' : 'Open menu'}
//           aria-expanded={open}
//         >
//           {open ? <X size={22} /> : <Menu size={22} />}
//         </button>
//       </div>

//       <div className={`navbar__mobile ${open ? 'navbar__mobile--open' : ''}`}>
//         <div className="navbar__mobile-inner">
//           <Link to="/lawyers" onClick={() => setOpen(false)} className="navbar__mobile-link">
//             Find a Lawyer
//           </Link>

//           {user ? (
//             <>
//               {badge && (
//                 <span className={`navbar__badge navbar__badge--mobile ${badge.className}`}>
//                   <BadgeIcon size={12} /> {badge.label} — {user.name}
//                 </span>
//               )}
//               <Link to={dashboardPath} onClick={() => setOpen(false)} className="navbar__mobile-link">
//                 Dashboard
//               </Link>
//               {user.role === 'lawyer' && (
//                 <Link to="/lawyer/settings" onClick={() => setOpen(false)} className="navbar__mobile-link">
//                   Settings
//                 </Link>
//               )}
//               <Link to="/payments/history" onClick={() => setOpen(false)} className="navbar__mobile-link navbar__mobile-link--icon">
//                 <Wallet size={14} /> Payments
//               </Link>
//               <button
//                 onClick={() => { logout(); navigate('/'); setOpen(false) }}
//                 className="navbar__mobile-signout"
//               >
//                 Sign out
//               </button>
//             </>
//           ) : (
//             <>
//               <Link
//                 to="/login?portal=lawyer"
//                 onClick={() => setOpen(false)}
//                 className="navbar__mobile-link navbar__mobile-link--lawyer"
//               >
//                 <Briefcase size={14} /> For Lawyers
//               </Link>
//               <Link to="/login" onClick={() => setOpen(false)} className="navbar__mobile-link">
//                 Log in
//               </Link>
//               <Link to="/register" onClick={() => setOpen(false)} className="navbar__mobile-link navbar__mobile-link--cta">
//                 Get started
//               </Link>
//             </>
//           )}
//         </div>
//       </div>
//     </header>
//   )
// }

import { Link, useNavigate } from 'react-router-dom'
import { Scale, Menu, X, Briefcase, ShieldCheck, User, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from "../../hooks/useAuth";
import './Navbar.css'

const ROLE_BADGE = {
  admin: { label: 'Admin', icon: ShieldCheck, className: 'navbar__badge--admin' },
  lawyer: { label: 'Advocate', icon: Briefcase, className: 'navbar__badge--lawyer' },
  user: { label: 'Client', icon: User, className: 'navbar__badge--user' },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const dashboardPath = user?.role === 'admin' ? '/admin/dashboard'
    : user?.role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard'

  const badge = user ? ROLE_BADGE[user.role] : null
  const BadgeIcon = badge?.icon
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : ''

  return (
    <header className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__brand">
          <span className="navbar__brand-icon">
            <Scale size={20} strokeWidth={2.25} />
          </span>
          <span className="navbar__brand-name">Nyaya Sahayak</span>
        </Link>

        <nav className="navbar__links">
          <Link to="/lawyers" className="navbar__link">
            Find a Lawyer
          </Link>
          <Link to="/legal-guide" className="navbar__link">
            Legal Guide
          </Link>

          {user ? (
            <>
              {/* Role badge — hamesha visible, confirm karta hai kis account se login hai */}
              {badge && (
                <span className={`navbar__badge ${badge.className}`}>
                  <BadgeIcon size={12} />
                  {badge.label}
                </span>
              )}

              <Link to={dashboardPath} className="navbar__link">
                Dashboard
              </Link>

              {/* Settings link — sirf lawyer ke liye */}
              {user.role === 'lawyer' && (
                <Link to="/lawyer/settings" className="navbar__link">
                  Settings
                </Link>
              )}

              {/* Payment History link */}
              <Link to="/payments/history" className="navbar__link navbar__link--icon">
                <Wallet size={14} /> Payments
              </Link>

              <span className="navbar__divider" aria-hidden="true" />

              <span className="navbar__user">
                <span className="navbar__user-avatar">{userInitial}</span>
                <span className="navbar__user-name">{user.name}</span>
              </span>

              <button
                onClick={() => { logout(); navigate('/') }}
                className="navbar__signout"
              >
                Sign out
              </button>

            </>
          ) : (
            <>
              <Link to="/login?portal=lawyer" className="navbar__link navbar__link--lawyer">
                <Briefcase size={14} /> For Lawyers
              </Link>
              <Link to="/login" className="navbar__link">
                Log in
              </Link>
              <Link to="/register" className="navbar__cta">
                Get started
              </Link>

            </>
          )}
        </nav>

        <button
          className="navbar__toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`navbar__mobile ${open ? 'navbar__mobile--open' : ''}`}>
        <div className="navbar__mobile-inner">
          <div className="navbar__mobile-theme-row">
            <span className="navbar__mobile-theme-label">Theme</span>
         
          </div>

          <Link to="/lawyers" onClick={() => setOpen(false)} className="navbar__mobile-link">
            Find a Lawyer
          </Link>

          {user ? (
            <>
              {badge && (
                <span className={`navbar__badge navbar__badge--mobile ${badge.className}`}>
                  <BadgeIcon size={12} /> {badge.label} — {user.name}
                </span>
              )}
              <Link to={dashboardPath} onClick={() => setOpen(false)} className="navbar__mobile-link">
                Dashboard
              </Link>
              {user.role === 'lawyer' && (
                <Link to="/lawyer/settings" onClick={() => setOpen(false)} className="navbar__mobile-link">
                  Settings
                </Link>
              )}
              <Link to="/payments/history" onClick={() => setOpen(false)} className="navbar__mobile-link navbar__mobile-link--icon">
                <Wallet size={14} /> Payments
              </Link>
              <button
                onClick={() => { logout(); navigate('/'); setOpen(false) }}
                className="navbar__mobile-signout"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login?portal=lawyer"
                onClick={() => setOpen(false)}
                className="navbar__mobile-link navbar__mobile-link--lawyer"
              >
                <Briefcase size={14} /> For Lawyers
              </Link>
              <Link to="/login" onClick={() => setOpen(false)} className="navbar__mobile-link">
                Log in
              </Link>
              <Link to="/register" onClick={() => setOpen(false)} className="navbar__mobile-link navbar__mobile-link--cta">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}