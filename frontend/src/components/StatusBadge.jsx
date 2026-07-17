const STATUS_MAP = {
  draft: { label: 'Draft', color: '#8792A6', bg: '#EEF1F6' },
  submitted: { label: 'Submitted', color: '#2C4470', bg: '#EEF1F6' },
  ai_analyzed: { label: 'AI Analyzed', color: '#A67C3D', bg: '#FBF4EA' },
  lawyer_assigned: { label: 'Lawyer Assigned', color: '#2C4470', bg: '#EEF1F6' },
  in_progress: { label: 'In Progress', color: '#A67C3D', bg: '#FBF4EA' },
  hearing_scheduled: { label: 'Hearing Scheduled', color: '#8B3A3A', bg: '#F7EBEB' },
  resolved: { label: 'Resolved', color: '#2F6B52', bg: '#E7F1EC' },
  closed: { label: 'Closed', color: '#55617A', bg: '#EEF1F6' },
  disputed: { label: 'Disputed', color: '#8B3A3A', bg: '#F7EBEB' },
  pending: { label: 'Pending', color: '#8792A6', bg: '#EEF1F6' },
  verified: { label: 'Verified', color: '#2F6B52', bg: '#E7F1EC' },
}

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.draft
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ color: s.color, background: s.bg }}
    >
      <span className="status-dot" style={{ background: s.color }} />
      {s.label}
    </span>
  )
}