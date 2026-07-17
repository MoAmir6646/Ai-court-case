import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Star, BadgeCheck, MapPin, GraduationCap } from 'lucide-react'
import { lawyerService } from '../services/lawyerService'

export default function LawyerProfile() {
  const { id } = useParams()
  const [lawyer, setLawyer] = useState(null)

  useEffect(() => {
    lawyerService.getById(id).then(res => setLawyer(res.data.data.lawyer))
  }, [id])

  if (!lawyer) return <div className="max-w-4xl mx-auto px-6 py-12 text-[var(--color-slate)]">Loading…</div>

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="surface p-8">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-full bg-[var(--color-navy-50)] flex items-center justify-center font-display text-3xl text-[var(--color-navy)]">
            {lawyer.userId?.name?.[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl">{lawyer.userId?.name}</h1>
              <BadgeCheck size={18} className="text-[var(--color-verified)]" />
            </div>
            <p className="text-sm text-[var(--color-slate)] capitalize mt-1">{lawyer.specializations?.join(' · ')}</p>
            <div className="flex items-center gap-4 mt-3 text-sm">
              <span className="flex items-center gap-1"><Star size={14} className="text-[var(--color-brass)] fill-[var(--color-brass)]" /> {lawyer.stats?.rating?.toFixed(1) || 'New'} ({lawyer.stats?.totalReviews || 0} reviews)</span>
              <span className="flex items-center gap-1"><MapPin size={14} /> {lawyer.practiceCities?.join(', ')}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-display text-[var(--color-ink)]">₹{lawyer.consultationFee}</p>
            <p className="text-xs text-[var(--color-slate)]">per consultation</p>
          </div>
        </div>

        {lawyer.bio && <p className="text-sm text-[var(--color-ink)] leading-relaxed mt-6 pt-6 border-t border-[var(--color-border)]">{lawyer.bio}</p>}

        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[var(--color-border)]">
          <div>
            <p className="text-xs text-[var(--color-slate)] uppercase font-semibold mb-1">Experience</p>
            <p className="text-sm font-medium">{lawyer.experienceYears} years</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-slate)] uppercase font-semibold mb-1">Bar Council</p>
            <p className="text-sm font-medium">{lawyer.barCouncilState}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-slate)] uppercase font-semibold mb-1">Cases Resolved</p>
            <p className="text-sm font-medium">{lawyer.stats?.completedCases || 0}</p>
          </div>
        </div>

        {lawyer.education?.length > 0 && (
          <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
            <div className="flex items-center gap-2 mb-3">
              <GraduationCap size={15} className="text-[var(--color-slate)]" />
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-slate)]">Education</h3>
            </div>
            {lawyer.education.map((e, i) => (
              <p key={i} className="text-sm text-[var(--color-ink)]">{e.degree}, {e.university} ({e.year})</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}