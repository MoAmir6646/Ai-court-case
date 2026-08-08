const STATUS_MAP = {
  draft:              { label: 'Draft',             color: '#b8bccb', bg: 'rgba(184, 188, 203, 0.14)' },
  submitted:          { label: 'Submitted',          color: '#a9b8e8', bg: 'rgba(169, 184, 232, 0.14)' },
  ai_analyzed:        { label: 'AI Analyzed',        color: '#eecd8f', bg: 'rgba(212, 169, 90, 0.16)' },
  lawyer_assigned:    { label: 'Lawyer Assigned',    color: '#a9b8e8', bg: 'rgba(169, 184, 232, 0.14)' },
  in_progress:        { label: 'In Progress',        color: '#eecd8f', bg: 'rgba(212, 169, 90, 0.16)' },
  hearing_scheduled:  { label: 'Hearing Scheduled',  color: '#f3a5a5', bg: 'rgba(243, 114, 114, 0.14)' },
  resolved:           { label: 'Resolved',           color: '#7fe0b4', bg: 'rgba(74, 222, 128, 0.14)' },
  closed:             { label: 'Closed',              color: '#b8bccb', bg: 'rgba(184, 188, 203, 0.14)' },
  disputed:           { label: 'Disputed',            color: '#f3a5a5', bg: 'rgba(243, 114, 114, 0.14)' },
  pending:            { label: 'Pending',             color: '#b8bccb', bg: 'rgba(184, 188, 203, 0.14)' },
  verified:           { label: 'Verified',            color: '#7fe0b4', bg: 'rgba(74, 222, 128, 0.14)' },
}

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.draft
  return (
    <span
      className="status-badge"
      style={{ color: s.color, background: s.bg }}
    >
      <style>{`
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          white-space: nowrap;
        }

        .status-badge__dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
      `}</style>
      <span className="status-badge__dot" style={{ background: s.color }} />
      {s.label}
    </span>
  )
}