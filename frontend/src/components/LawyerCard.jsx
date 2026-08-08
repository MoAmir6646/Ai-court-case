
// import { Link } from 'react-router-dom'
// import { Star, BadgeCheck, MapPin, UserCheck, CheckCircle2 } from 'lucide-react'

// export default function LawyerCard({ lawyer, onSelect, selecting }) {
//   return (
//     <div className="surface p-5 hover:shadow-md transition-shadow duration-200">
//       <Link to={`/lawyers/${lawyer._id}`} className="block">
//         <div className="flex items-start gap-4">
//           <div className="w-14 h-14 rounded-full bg-[var(--color-navy-50)] flex items-center justify-center font-display text-xl text-[var(--color-navy)] shrink-0">
//             {lawyer.userId?.name?.[0] || 'A'}
//           </div>
//           <div className="min-w-0 flex-1">
//             <div className="flex items-center gap-1.5">
//               <h3 className="font-semibold text-[var(--color-ink)] truncate">{lawyer.userId?.name}</h3>
//               <BadgeCheck size={15} className="text-[var(--color-verified)] shrink-0" />
//             </div>
//             <p className="text-xs text-[var(--color-slate)] capitalize mt-0.5">
//               {lawyer.specializations?.slice(0, 2).join(', ')}
//             </p>
//             <div className="flex items-center gap-3 mt-2 text-xs text-[var(--color-slate)]">
//               <span className="flex items-center gap-1">
//                 <Star size={13} className="text-[var(--color-brass)] fill-[var(--color-brass)]" />
//                 {lawyer.stats?.rating > 0 ? lawyer.stats.rating.toFixed(1) : 'New'}
//                 {lawyer.stats?.totalReviews > 0 && ` (${lawyer.stats.totalReviews})`}
//               </span>
//               <span>{lawyer.experienceYears}+ yrs</span>
//               {lawyer.practiceCities?.[0] && (
//                 <span className="flex items-center gap-1"><MapPin size={12} /> {lawyer.practiceCities[0]}</span>
//               )}
//             </div>
//             {/* Naya — cases solved */}
//             <div className="flex items-center gap-1 mt-1.5 text-xs text-[var(--color-verified)]">
//               <CheckCircle2 size={12} />
//               <span>{lawyer.stats?.completedCases || 0} cases resolved</span>
//             </div>
//           </div>
//         </div>
//       </Link>

//       <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--color-border)]">
//         <span className="text-sm font-semibold text-[var(--color-ink)]">₹{lawyer.consultationFee} / consult</span>
//         {onSelect ? (
//           <button
//             onClick={() => onSelect(lawyer._id)}
//             disabled={selecting}
//             className="btn-brass !py-1.5 !px-3 !text-xs"
//           >
//             <UserCheck size={13} /> {selecting ? 'Selecting…' : 'Select this lawyer'}
//           </button>
//         ) : (
//           <Link to={`/lawyers/${lawyer._id}`} className="text-xs font-medium text-[var(--color-navy)]">
//             View profile →
//           </Link>
//         )}
//       </div>
//     </div>
//   )
// }

import { Link } from 'react-router-dom'
import { Star, BadgeCheck, MapPin, UserCheck, CheckCircle2 } from 'lucide-react'
import './LawyerCard.css'

export default function LawyerCard({ lawyer, onSelect, selecting }) {
  return (
    <div className="lawyer-card">
      <Link to={`/lawyers/${lawyer._id}`} className="lawyer-card__link">
        <div className="lawyer-card__top">
          <div className="lawyer-card__avatar">
            {lawyer.userId?.name?.[0] || 'A'}
          </div>

          <div className="lawyer-card__info">
            <div className="lawyer-card__name-row">
              <h3 className="lawyer-card__name">{lawyer.userId?.name}</h3>
              <BadgeCheck size={15} className="lawyer-card__verified-icon" />
            </div>

            <p className="lawyer-card__specializations">
              {lawyer.specializations?.slice(0, 2).join(', ')}
            </p>

            <div className="lawyer-card__stats">
              <span className="lawyer-card__stat">
                <Star size={13} className="lawyer-card__star" />
                {lawyer.stats?.rating > 0 ? lawyer.stats.rating.toFixed(1) : 'New'}
                {lawyer.stats?.totalReviews > 0 && ` (${lawyer.stats.totalReviews})`}
              </span>
              <span className="lawyer-card__stat">{lawyer.experienceYears}+ yrs</span>
              {lawyer.practiceCities?.[0] && (
                <span className="lawyer-card__stat">
                  <MapPin size={12} /> {lawyer.practiceCities[0]}
                </span>
              )}
            </div>

            {/* Naya — cases solved */}
            <div className="lawyer-card__resolved">
              <CheckCircle2 size={12} />
              <span>{lawyer.stats?.completedCases || 0} cases resolved</span>
            </div>
          </div>
        </div>
      </Link>

      <div className="lawyer-card__footer">
        <span className="lawyer-card__fee">₹{lawyer.consultationFee} / consult</span>

        {onSelect ? (
          <button
            onClick={() => onSelect(lawyer._id)}
            disabled={selecting}
            className="lawyer-card__select-btn"
          >
            <UserCheck size={13} /> {selecting ? 'Selecting…' : 'Select this lawyer'}
          </button>
        ) : (
          <Link to={`/lawyers/${lawyer._id}`} className="lawyer-card__view-link">
            View profile →
          </Link>
        )}
      </div>
    </div>
  )
}