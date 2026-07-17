import { Link } from 'react-router-dom'
import { FileText, MapPin } from 'lucide-react'
import { format } from 'date-fns'
import StatusBadge from './StatusBadge'

export default function CaseCard({ caseItem }) {
  return (
    <Link to={`/cases/${caseItem._id}`} className="file-card block p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="docket-stamp">{caseItem.caseNumber}</span>
        <StatusBadge status={caseItem.status} />
      </div>
      <h3 className="font-display text-lg text-[var(--color-ink)] mb-1.5 line-clamp-1">{caseItem.title}</h3>
      <p className="text-sm text-[var(--color-slate)] line-clamp-2 mb-4">{caseItem.description}</p>
      <div className="flex items-center gap-4 text-xs text-[var(--color-slate-light)]">
        <span className="flex items-center gap-1"><FileText size={13} /> {caseItem.category}</span>
        {caseItem.city && <span className="flex items-center gap-1"><MapPin size={13} /> {caseItem.city}</span>}
        <span className="ml-auto">{format(new Date(caseItem.createdAt), 'dd MMM yyyy')}</span>
      </div>
    </Link>
  )
}