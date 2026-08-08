export default function CourtIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 680 460"
      className={className}
      role="img"
      aria-label="Courthouse with scales of justice illustration"
    >
      <circle cx="340" cy="150" r="120" fill="#f1efe9" />
      <rect x="60" y="330" width="560" height="14" fill="#a9762f" />
      <rect x="80" y="200" width="520" height="130" fill="#ffffff" stroke="#e0d9c8" strokeWidth="1" />
      <polygon points="90,200 340,110 590,200" fill="#c99a52" />
      <polygon points="115,200 340,130 565,200" fill="#a9762f" />
      <g>
        <rect x="120" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="180" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="240" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="327" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="414" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="474" y="220" width="26" height="110" fill="#e9e1cf" />
        <rect x="534" y="220" width="26" height="110" fill="#e9e1cf" />
      </g>
      <rect x="80" y="330" width="520" height="14" fill="#c99a52" />
      <rect x="270" y="230" width="140" height="100" fill="#a9762f" />
      <rect x="300" y="255" width="30" height="75" fill="#8f632a" />
      <rect x="350" y="255" width="30" height="75" fill="#8f632a" />
      <line x1="340" y1="60" x2="340" y2="130" stroke="#1f2430" strokeWidth="3" />
      <line x1="280" y1="80" x2="400" y2="80" stroke="#1f2430" strokeWidth="3" />
      <line x1="280" y1="80" x2="260" y2="115" stroke="#1f2430" strokeWidth="1.5" />
      <line x1="280" y1="80" x2="300" y2="115" stroke="#1f2430" strokeWidth="1.5" />
      <path d="M260 115 Q280 135 300 115" fill="none" stroke="#1f2430" strokeWidth="1.5" />
      <line x1="400" y1="80" x2="380" y2="115" stroke="#1f2430" strokeWidth="1.5" />
      <line x1="400" y1="80" x2="420" y2="115" stroke="#1f2430" strokeWidth="1.5" />
      <path d="M380 115 Q400 135 420 115" fill="none" stroke="#1f2430" strokeWidth="1.5" />
      <circle cx="340" cy="60" r="6" fill="#1f2430" />
      <rect x="320" y="128" width="40" height="8" fill="#1f2430" rx="2" />
    </svg>
  )
}