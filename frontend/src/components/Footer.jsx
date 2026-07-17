import { Scale } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[var(--color-ink)] text-white/60 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white">
          <Scale size={18} className="text-[var(--color-brass-light)]" />
          <span className="font-display text-sm">Nyaya Sahayak</span>
        </div>
        <p className="text-xs">© {new Date().getFullYear()} Nyaya Sahayak. AI-assisted legal research — not a substitute for professional legal advice.</p>
      </div>
    </footer>
  )
}