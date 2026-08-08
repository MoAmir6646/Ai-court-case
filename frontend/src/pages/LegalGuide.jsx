
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { legalGuideService } from '../services/legalGuideService'
import { BookOpen, Scale, HelpCircle, ListChecks, ShieldCheck, ChevronRight,Languages  } from 'lucide-react'
import './LegalGuide.css'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी (Hindi)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
]

const CATEGORY_LABELS = {
  criminal: 'Criminal Law',
  civil: 'Civil Law',
  family: 'Family Law',
  corporate: 'Corporate Law',
  property: 'Property Law',
  tax: 'Tax Law',
  constitutional: 'Constitutional Law',
  labor: 'Labor Law',
  ipr: 'Intellectual Property',
  environmental: 'Environmental Law',
  cyber: 'Cyber Law',
  banking: 'Banking Law',
  other: 'Other',
}

export default function LegalGuide() {
  const { category } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [guide, setGuide] = useState(null)
  const [loading, setLoading] = useState(false)
  const [targetLang, setTargetLang] = useState('en')

  useEffect(() => {
    legalGuideService.getCategories().then((res) => {
      setCategories(res.data.data.categories)
    })
  }, [])

  useEffect(() => {
    if (!category) {
      setGuide(null)
      return
    }
    setLoading(true)
    legalGuideService.getByCategory(category, targetLang)
      .then((res) => setGuide(res.data.data.guide))
      .catch(() => setGuide(null))
      .finally(() => setLoading(false))
  }, [category, targetLang])

  return (
    <div className="guide">
      <div className="guide__header-row">
        <BookOpen size={22} className="guide__header-icon" />
        <h1 className="guide__title">Legal Knowledge Base</h1>
      </div>
     <p className="guide__subtitle">
        General information about common legal matters in India — for education, not legal advice.
      </p>

      <div className="guide__lang-row">
        <Languages size={15} className="guide__lang-icon" />
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="guide__lang-select"
        >
         {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
      </div>

      <div className="guide__layout">
        {/* Category sidebar */}
        <div className="guide__sidebar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => navigate(`/legal-guide/${cat}`)}
              className={`guide__sidebar-item ${category === cat ? 'guide__sidebar-item--active' : ''}`}
            >
              {CATEGORY_LABELS[cat] || cat}
              <ChevronRight size={14} className="guide__sidebar-item-chevron" />
            </button>
          ))}
        </div>

        {/* Guide content */}
        <div className="guide__content">
          {!category ? (
            <div className="guide__placeholder">
              <Scale size={30} className="guide__placeholder-icon" />
              <h3 className="guide__placeholder-title">Select a category</h3>
              <p className="guide__placeholder-desc">
                Choose a legal area from the left to see general information about it.
              </p>
            </div>
          ) : loading ? (
            <p className="guide__loading">Loading guide…</p>
          ) : !guide ? (
            <div className="guide__error">
              <p className="guide__error-text">Could not load this guide. Please try again.</p>
            </div>
          ) : (
            <div className="guide__body">
              <div>
                <h2 className="guide__intro-title">{CATEGORY_LABELS[category] || category}</h2>
                <p className="guide__intro-text">{guide.overview}</p>
              </div>

              {guide.commonScenarios?.length > 0 && (
                <div className="guide__section">
                  <div className="guide__section-header">
                    <ListChecks size={16} className="guide__section-header-icon" />
                    <h3 className="guide__section-title">Common Scenarios</h3>
                  </div>
                  <ul className="guide__list">
                    {guide.commonScenarios.map((s, i) => (
                      <li key={i} className="guide__list-item">
                        <span className="guide__list-bullet">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {guide.applicableLaws?.length > 0 && (
                <div className="guide__section">
                  <div className="guide__section-header">
                    <Scale size={16} className="guide__section-header-icon" />
                    <h3 className="guide__section-title">Applicable Laws</h3>
                  </div>
                  <div className="guide__laws">
                    {guide.applicableLaws.map((law, i) => (
                      <div key={i} className="guide__law-item">
                        <p className="guide__law-act">{law.act} — {law.section}</p>
                        <p className="guide__law-desc">{law.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {guide.generalRights?.length > 0 && (
                <div className="guide__section">
                  <div className="guide__section-header">
                    <ShieldCheck size={16} className="guide__section-header-icon" />
                    <h3 className="guide__section-title">Your General Rights</h3>
                  </div>
                  <ul className="guide__list">
                    {guide.generalRights.map((r, i) => (
                      <li key={i} className="guide__list-item">
                        <span className="guide__list-bullet">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {guide.typicalProcess?.length > 0 && (
                <div className="guide__section">
                  <div className="guide__section-header">
                    <h3 className="guide__section-title">Typical Process</h3>
                  </div>
                  <ol className="guide__steps">
                    {guide.typicalProcess.map((step, i) => (
                      <li key={i} className="guide__step">
                        <span className="guide__step-number">{i + 1}</span>
                        <span className="guide__step-text">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {guide.faqs?.length > 0 && (
                <div className="guide__section">
                  <div className="guide__section-header">
                    <HelpCircle size={16} className="guide__section-header-icon" />
                    <h3 className="guide__section-title">FAQs</h3>
                  </div>
                  <div className="guide__faqs">
                    {guide.faqs.map((f, i) => (
                      <div key={i}>
                        <p className="guide__faq-question">{f.question}</p>
                        <p className="guide__faq-answer">{f.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="guide__disclaimer">
                <p className="guide__disclaimer-text">
                  ⚠️ This is general educational information, not legal advice. Every case is different — consult a qualified lawyer for guidance specific to your situation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}