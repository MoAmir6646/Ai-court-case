import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Scale, FileSearch, Users, ShieldCheck, ArrowRight, ChevronDown,
  Gavel, Home as HomeIcon, HeartHandshake, Briefcase,
  Building2, Landmark, Wifi, MoreHorizontal
} from 'lucide-react'
import './Home.css'
import CourtIllustration from '../components/CourtIllustration/CourtIllustration'

const SPECIALIZATIONS = [
  { key: 'criminal', label: 'Criminal', icon: Gavel },
  { key: 'civil', label: 'Civil', icon: Scale },
  { key: 'family', label: 'Family', icon: HeartHandshake },
  { key: 'corporate', label: 'Corporate', icon: Briefcase },
  { key: 'property', label: 'Property', icon: HomeIcon },
  { key: 'tax', label: 'Tax', icon: Landmark },
  { key: 'labor', label: 'Labor', icon: Building2 },
  { key: 'cyber', label: 'Cyber', icon: Wifi },
  { key: 'other', label: 'Other', icon: MoreHorizontal },
]

const FAQS = [
  {
    q: 'Is Nyaya Sahayak free to use?',
    a: 'Yes, submitting your case and viewing the AI analysis is free. Lawyers set their own consultation fees, which you can see clearly before booking.',
  },
  {
    q: 'How are lawyer fees decided?',
    a: 'Each verified lawyer sets their own consultation fee and per-hearing fee. This is shown upfront on their profile, with no hidden charges.',
  },
  {
    q: 'Is my case data and documents safe?',
    a: 'Yes, your uploaded documents are only visible to you and the verified lawyer you choose. We never share your data with any third party.',
  },
  {
    q: 'How long does AI case analysis take?',
    a: 'Most cases are analyzed by our AI within a few minutes — you get a plain-language summary, relevant law sections, and matched lawyers right away.',
  },
  {
    q: 'Are all lawyers on the platform verified?',
    a: 'Yes. Every lawyer\u2019s Bar Council Enrollment ID is checked by our admin team, and only appears in client-facing listings after verification.',
  },
]

function FaqItem({ faq, isOpen, onToggle }) {
  return (
    <div className={`home__faq-item ${isOpen ? 'home__faq-item--open' : ''}`}>
      <button type="button" className="home__faq-question" onClick={onToggle}>
        <span>{faq.q}</span>
        <ChevronDown size={18} className="home__faq-chevron" />
      </button>
      {isOpen && <p className="home__faq-answer">{faq.a}</p>}
    </div>
  )
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <div className="home">
      {/* Hero */}
      <section className="home__hero">
        <div className="home__hero-container">
          <div>
            <span className="home__stamp">Case No. AI/2026</span>
            <h1 className="home__hero-title">
              Your case, understood — <span className="home__hero-title-accent">before you walk into a courtroom.</span>
            </h1>
            <p className="home__hero-desc">
              Upload your case, let AI surface the relevant law and precedent, and get matched with a verified lawyer who's argued cases like yours.
            </p>
            <div className="home__hero-actions">
              <Link to="/register" className="home__cta-primary">
                File your case <ArrowRight size={16} />
              </Link>
              <Link to="/lawyers" className="home__cta-secondary">
                Browse lawyers
              </Link>
            </div>
          </div>

          <div className="home__hero-preview">
            <CourtIllustration className="home__court-illustration" />
            <div className="home__preview-card">
              <div className="home__preview-header">
                <span className="home__preview-case-no">CASE-2026-0417</span>
                <span className="home__preview-badge">AI Analyzed</span>
              </div>
              <div className="home__preview-bar">
                <div className="home__preview-bar-fill" />
              </div>
              <p className="home__preview-text">Matched 5 verified property-law advocates in your city</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="home__how">
        <h2 className="home__how-title">How Nyaya Sahayak works</h2>
        <p className="home__how-subtitle">Three steps between your problem and the right advocate.</p>
        <div className="home__steps-grid">
          {[
            { icon: FileSearch, title: 'Submit your case', desc: 'Describe your situation and upload documents — FIRs, notices, contracts, whatever you have.' },
            { icon: Scale, title: 'AI does the groundwork', desc: 'Get a plain-language summary, relevant IPC/CrPC sections, and similar past judgments in minutes.' },
            { icon: Users, title: 'Choose your lawyer', desc: 'Review AI-matched, verified advocates by specialization, city, and rating — then book a consult.' },
          ].map((step, i) => (
            <div key={i} className="home__step-card">
              <span className="home__step-number">0{i + 1}</span>
              <step.icon size={22} className="home__step-icon" />
              <h3 className="home__step-title">{step.title}</h3>
              <p className="home__step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Specializations */}
      <section className="home__spec">
        <h2 className="home__spec-title">Find the right expertise</h2>
        <p className="home__spec-subtitle">Verified advocates across every major area of law.</p>
        <div className="home__spec-grid">
          {SPECIALIZATIONS.map((spec) => (
            <Link
              key={spec.key}
              to={`/lawyers?specialization=${spec.key}`}
              className="home__spec-card"
            >
              <spec.icon size={22} className="home__spec-icon" />
              <span className="home__spec-label">{spec.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="home__trust">
        <div className="home__trust-container">
          <div className="home__trust-info">
            <ShieldCheck size={28} className="home__trust-icon" />
            <div>
              <p className="home__trust-title">Every advocate is Bar Council verified</p>
              <p className="home__trust-desc">Documents checked by our admin team before anyone goes live.</p>
            </div>
          </div>
          <Link to="/register" className="home__trust-cta">Get started free</Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="home__faq">
        <h2 className="home__faq-title">Frequently asked questions</h2>
        <p className="home__faq-subtitle">Everything you need to know before you get started.</p>
        <div className="home__faq-list">
          {FAQS.map((faq, i) => (
            <FaqItem
              key={i}
              faq={faq}
              isOpen={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}