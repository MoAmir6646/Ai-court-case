import { Link } from 'react-router-dom'
import { Scale, FileSearch, Users, ShieldCheck, ArrowRight } from 'lucide-react'

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[var(--color-ink)] text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="docket-stamp !text-[var(--color-brass-light)] !border-[var(--color-brass-light)] mb-6 inline-flex">
              Case No. AI/2026
            </span>
            <h1 className="font-display text-5xl leading-[1.1] mb-6">
              Your case, understood — <span className="text-[var(--color-brass-light)]">before you walk into a courtroom.</span>
            </h1>
            <p className="text-white/70 text-lg mb-8 max-w-md">
              Upload your case, let AI surface the relevant law and precedent, and get matched with a verified lawyer who's argued cases like yours.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/register" className="btn-brass">
                File your case <ArrowRight size={16} />
              </Link>
              <Link to="/lawyers" className="btn-outline !border-white/30 !text-white hover:!bg-white/10">
                Browse lawyers
              </Link>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="surface !bg-white/5 !border-white/10 p-6 space-y-3">
              <div className="flex items-center justify-between text-white/90 text-sm">
                <span className="font-mono text-xs text-[var(--color-brass-light)]">CASE-2026-0417</span>
                <span className="text-xs px-2 py-1 rounded-full bg-[var(--color-brass)]/20 text-[var(--color-brass-light)]">AI Analyzed</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-3/4 bg-[var(--color-brass)]" />
              </div>
              <p className="text-xs text-white/50">Matched 5 verified property-law advocates in your city</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="font-display text-3xl text-center mb-2">How Nyaya Sahayak works</h2>
        <p className="text-[var(--color-slate)] text-center mb-12">Three steps between your problem and the right advocate.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: FileSearch, title: 'Submit your case', desc: 'Describe your situation and upload documents — FIRs, notices, contracts, whatever you have.' },
            { icon: Scale, title: 'AI does the groundwork', desc: 'Get a plain-language summary, relevant IPC/CrPC sections, and similar past judgments in minutes.' },
            { icon: Users, title: 'Choose your lawyer', desc: 'Review AI-matched, verified advocates by specialization, city, and rating — then book a consult.' },
          ].map((step, i) => (
            <div key={i} className="surface p-6">
              <step.icon size={22} className="text-[var(--color-brass)] mb-4" />
              <h3 className="font-display text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-[var(--color-slate)]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="bg-[var(--color-navy-50)] py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <ShieldCheck size={28} className="text-[var(--color-verified)]" />
            <div>
              <p className="font-semibold text-[var(--color-ink)]">Every advocate is Bar Council verified</p>
              <p className="text-sm text-[var(--color-slate)]">Documents checked by our admin team before anyone goes live.</p>
            </div>
          </div>
          <Link to="/register" className="btn-primary">Get started free</Link>
        </div>
      </section>
    </div>
  )
}