// import { Link } from 'react-router-dom'
// import { Scale } from 'lucide-react'

// export default function NotFound() {
//   return (
//     <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
//       <Scale size={32} className="text-[var(--color-slate-light)] mb-4" />
//       <h1 className="font-display text-3xl mb-2">Case not found</h1>
//       <p className="text-[var(--color-slate)] mb-6">This docket entry doesn't exist.</p>
//       <Link to="/" className="btn-primary">Return home</Link>
//     </div>
//   )
// }


import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="not-found">
      <style>{`
        .not-found {
          --nf-gold: #d4a95a;
          --nf-gold-light: #eecd8f;
          --nf-title: #f8f4ec;
          --nf-muted: #a89bc4;

          min-height: 70vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0 24px;
        }

        .not-found__stamp {
          font-family: 'Courier New', monospace;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: var(--nf-gold-light);
          background: rgba(212, 169, 90, 0.14);
          border: 1px solid rgba(212, 169, 90, 0.24);
          border-radius: 999px;
          padding: 4px 14px;
          margin-bottom: 20px;
        }

        .not-found__icon {
          color: var(--nf-gold);
          margin-bottom: 16px;
        }

        .not-found__title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 1.9rem;
          font-weight: 600;
          color: var(--nf-title);
          margin: 0 0 8px;
        }

        .not-found__desc {
          font-size: 0.92rem;
          color: var(--nf-muted);
          margin: 0 0 28px;
        }

        .not-found__link {
          display: inline-flex;
          padding: 12px 26px;
          font-size: 0.88rem;
          font-weight: 600;
          color: #1a1030;
          background: linear-gradient(135deg, var(--nf-gold-light), var(--nf-gold));
          border-radius: 10px;
          text-decoration: none;
          box-shadow: 0 4px 16px rgba(212, 169, 90, 0.3);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .not-found__link:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(212, 169, 90, 0.42);
        }
      `}</style>

      <span className="not-found__stamp">Case No. 404</span>
      <Scale size={32} className="not-found__icon" />
      <h1 className="not-found__title">Case not found</h1>
      <p className="not-found__desc">This docket entry doesn't exist.</p>
      <Link to="/" className="not-found__link">Return home</Link>
    </div>
  )
}