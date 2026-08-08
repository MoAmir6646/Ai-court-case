// import { Sparkles } from 'lucide-react'

// export default function AILoader({ label = 'Analyzing your case…' }) {
//   return (
//     <div className="flex flex-col items-center justify-center py-16 gap-4">
//       <div className="relative w-14 h-14">
//         <div className="absolute inset-0 rounded-full border-2 border-[var(--color-brass-light)] border-t-transparent animate-spin" />
//         <Sparkles size={20} className="absolute inset-0 m-auto text-[var(--color-brass)]" />
//       </div>
//       <p className="text-sm text-[var(--color-slate)] font-medium">{label}</p>
//     </div>
//   )
// }

import { Sparkles } from 'lucide-react'

export default function AILoader({ label = 'Analyzing your case…' }) {
  return (
    <div className="ai-loader">
      <style>{`
        .ai-loader {
          --loader-gold: #d4a95a;
          --loader-gold-light: #eecd8f;
          --loader-text: #b7a4dd;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 64px 16px;
        }

        .ai-loader__ring-wrap {
          position: relative;
          width: 56px;
          height: 56px;
        }

        .ai-loader__ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2.5px solid var(--loader-gold-light);
          border-top-color: transparent;
          animation: ai-loader-spin 0.9s linear infinite;
        }

        .ai-loader__ring--outer {
          border-color: rgba(212, 169, 90, 0.18);
          border-top-color: transparent;
          animation-duration: 1.6s;
          animation-direction: reverse;
        }

        .ai-loader__icon {
          position: absolute;
          inset: 0;
          margin: auto;
          width: fit-content;
          height: fit-content;
          color: var(--loader-gold);
          animation: ai-loader-pulse 1.6s ease-in-out infinite;
        }

        .ai-loader__label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--loader-text);
          letter-spacing: 0.01em;
        }

        @keyframes ai-loader-spin {
          to { transform: rotate(360deg); }
        }

        @keyframes ai-loader-pulse {
          0%, 100% { opacity: 0.65; transform: scale(0.92); }
          50% { opacity: 1; transform: scale(1.05); }
        }
      `}</style>

      <div className="ai-loader__ring-wrap">
        <div className="ai-loader__ring ai-loader__ring--outer" />
        <div className="ai-loader__ring" />
        <Sparkles size={20} className="ai-loader__icon" strokeWidth={2.25} />
      </div>

      <p className="ai-loader__label">{label}</p>
    </div>
  )
}