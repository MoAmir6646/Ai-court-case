import { Link } from 'react-router-dom'
import { Star, BadgeCheck, MapPin } from 'lucide-react'

export default function LawyerCard({ lawyer }) {
  return (
    <Link to={`/lawyers/${lawyer._id}`} className="surface p-5 hover:shadow-md transition-shadow duration-200 block">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-[var(--color-navy-50)] flex items-center justify-center font-display text-xl text-[var(--color-navy)] shrink-0">
          {lawyer.userId?.name?.[0] || 'A'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="font-semibold text-[var(--color-ink)] truncate">{lawyer.userId?.name}</h3>
            <BadgeCheck size={15} className="text-[var(--color-verified)] shrink-0" />
          </div>
          <p className="text-xs text-[var(--color-slate)] capitalize mt-0.5">
            {lawyer.specializations?.slice(0, 2).join(', ')}
          </p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[var(--color-slate)]">
            <span className="flex items-center gap-1">
              <Star size={13} className="text-[var(--color-brass)] fill-[var(--color-brass)]" />
              {lawyer.stats?.rating?.toFixed(1) || 'New'}
            </span>
            <span>{lawyer.experienceYears}+ yrs</span>
            {lawyer.practiceCities?.[0] && (
              <span className="flex items-center gap-1"><MapPin size={12} /> {lawyer.practiceCities[0]}</span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--color-border)]">
        <span className="text-sm font-semibold text-[var(--color-ink)]">₹{lawyer.consultationFee} / consult</span>
        <span className="text-xs font-medium text-[var(--color-navy)]">View profile →</span>
      </div>
    </Link>
  )
}