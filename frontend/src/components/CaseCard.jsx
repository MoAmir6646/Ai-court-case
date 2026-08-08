import { Link } from 'react-router-dom'
import { FileText, MapPin } from 'lucide-react'
import { format } from 'date-fns'
import StatusBadge from './StatusBadge'

export default function CaseCard({ caseItem }) {
  return (
    <>
      <style>{`
        .case-card {
          --cc-bg: #ffffff;
          --cc-bg-hover: #f1efe9;
          --cc-border: rgba(0, 0, 0, 0.1);
          --cc-border-hover: rgba(169, 118, 47, 0.3);

          --cc-accent: #a9762f;
          --cc-accent-light: #c99a52;

          --cc-title: #1f2430;
          --cc-desc: #4a4f5c;
          --cc-meta: #7a7f8c;

          display: block;
          padding: 20px;
          border-radius: 14px;
          background: var(--cc-bg);
          border: 1px solid var(--cc-border);
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
          text-decoration: none;
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease, background 0.22s ease;
        }

        .case-card:hover {
          background: var(--cc-bg-hover);
          border-color: var(--cc-border-hover);
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.08);
        }

        .case-card__top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }

        .case-card__docket {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.03em;
          color: var(--cc-accent);
          background: rgba(169, 118, 47, 0.1);
          border: 1px solid rgba(169, 118, 47, 0.24);
          border-radius: 6px;
          font-family: 'Courier New', monospace;
          white-space: nowrap;
        }

        .case-card__title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--cc-title);
          margin-bottom: 6px;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .case-card__desc {
          font-size: 0.85rem;
          line-height: 1.55;
          color: var(--cc-desc);
          margin-bottom: 16px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .case-card__meta {
          display: flex;
          align-items: center;
          gap: 16px;
          font-size: 0.75rem;
          color: var(--cc-meta);
          padding-top: 12px;
          border-top: 1px solid var(--cc-border);
        }

        .case-card__meta-item {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .case-card__date {
          margin-left: auto;
          color: var(--cc-accent);
          font-weight: 500;
        }
      `}</style>

      <Link to={`/cases/${caseItem._id}`} className="case-card">
        <div className="case-card__top">
          <span className="case-card__docket">{caseItem.caseNumber}</span>
          <StatusBadge status={caseItem.status} />
        </div>

        <h3 className="case-card__title">{caseItem.title}</h3>
        <p className="case-card__desc">{caseItem.description}</p>

        <div className="case-card__meta">
          <span className="case-card__meta-item">
            <FileText size={13} /> {caseItem.category}
          </span>
          {caseItem.city && (
            <span className="case-card__meta-item">
              <MapPin size={13} /> {caseItem.city}
            </span>
          )}
          <span className="case-card__date">
            {format(new Date(caseItem.createdAt), 'dd MMM yyyy')}
          </span>
        </div>
      </Link>
    </>
  )
}