
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Star, BadgeCheck, MapPin, GraduationCap } from 'lucide-react'
import { lawyerService } from '../services/lawyerService'
import './LawyerProfile.css'

export default function LawyerProfile() {
  const { id } = useParams()
  const [lawyer, setLawyer] = useState(null)

  useEffect(() => {
    lawyerService.getById(id).then(res => setLawyer(res.data.data.lawyer))
  }, [id])

  if (!lawyer) return <div className="lawyer-profile lawyer-profile--loading">Loading…</div>

  return (
    <div className="lawyer-profile">
      <div className="lawyer-profile__card">
        <div className="lawyer-profile__header">
          <div className="lawyer-profile__avatar">
            {lawyer.userId?.name?.[0]}
          </div>
          <div className="lawyer-profile__info">
            <div className="lawyer-profile__name-row">
              <h1 className="lawyer-profile__name">{lawyer.userId?.name}</h1>
              <BadgeCheck size={18} className="lawyer-profile__verified-icon" />
            </div>
            <p className="lawyer-profile__specializations">{lawyer.specializations?.join(' · ')}</p>
            <div className="lawyer-profile__meta">
              <span className="lawyer-profile__meta-item">
                <Star size={14} className="lawyer-profile__star" />
                {lawyer.stats?.rating?.toFixed(1) || 'New'} ({lawyer.stats?.totalReviews || 0} reviews)
              </span>
              <span className="lawyer-profile__meta-item">
                <MapPin size={14} /> {lawyer.practiceCities?.join(', ')}
              </span>
            </div>
          </div>
          <div className="lawyer-profile__fee-box">
            <p className="lawyer-profile__fee">₹{lawyer.consultationFee}</p>
            <p className="lawyer-profile__fee-label">per consultation</p>
          </div>
        </div>

        {lawyer.bio && <p className="lawyer-profile__bio">{lawyer.bio}</p>}

        <div className="lawyer-profile__stats-row">
          <div className="lawyer-profile__stat">
            <p className="lawyer-profile__stat-label">Experience</p>
            <p className="lawyer-profile__stat-value">{lawyer.experienceYears} years</p>
          </div>
          <div className="lawyer-profile__stat">
            <p className="lawyer-profile__stat-label">Bar Council</p>
            <p className="lawyer-profile__stat-value">{lawyer.barCouncilState}</p>
          </div>
          <div className="lawyer-profile__stat">
            <p className="lawyer-profile__stat-label">Cases Resolved</p>
            <p className="lawyer-profile__stat-value">{lawyer.stats?.completedCases || 0}</p>
          </div>
        </div>

        {lawyer.education?.length > 0 && (
          <div className="lawyer-profile__education">
            <div className="lawyer-profile__section-header">
              <GraduationCap size={15} className="lawyer-profile__section-icon" />
              <h3 className="lawyer-profile__section-title">Education</h3>
            </div>
            {lawyer.education.map((e, i) => (
              <p key={i} className="lawyer-profile__edu-item">{e.degree}, {e.university} ({e.year})</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}