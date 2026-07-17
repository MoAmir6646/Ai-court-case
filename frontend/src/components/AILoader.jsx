import { Sparkles } from 'lucide-react'

export default function AILoader({ label = 'Analyzing your case…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-[var(--color-brass-light)] border-t-transparent animate-spin" />
        <Sparkles size={20} className="absolute inset-0 m-auto text-[var(--color-brass)]" />
      </div>
      <p className="text-sm text-[var(--color-slate)] font-medium">{label}</p>
    </div>
  )
}