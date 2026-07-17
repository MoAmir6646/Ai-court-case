import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <Scale size={32} className="text-[var(--color-slate-light)] mb-4" />
      <h1 className="font-display text-3xl mb-2">Case not found</h1>
      <p className="text-[var(--color-slate)] mb-6">This docket entry doesn't exist.</p>
      <Link to="/" className="btn-primary">Return home</Link>
    </div>
  )
}