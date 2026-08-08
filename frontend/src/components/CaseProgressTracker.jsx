import { FileText, Sparkles, UserCheck, Loader2, CheckCircle2 } from 'lucide-react'
import './CaseProgressTracker.css'

const STEPS = [
  { key: 'submitted', label: 'Case Filed', icon: FileText },
  { key: 'ai_analyzed', label: 'AI Analyzed', icon: Sparkles },
  { key: 'lawyer_assigned', label: 'Lawyer Assigned', icon: UserCheck },
  { key: 'in_progress', label: 'In Progress', icon: Loader2 },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2 },
]

// Case status ko step-index mein map karta hai — taaki har status ke liye
// pata chale ki tracker mein kaunsa step "current" hai
const STATUS_TO_STEP_INDEX = {
  draft: 0,
  submitted: 0,
  ai_analyzed: 1,
  lawyer_assigned: 2,
  in_progress: 3,
  hearing_scheduled: 3,
  disputed: 3,
  resolved: 4,
  closed: 4,
  verified: 4,
  pending: 0,
}

export default function CaseProgressTracker({ status, lawyer }) {
  const currentIndex = STATUS_TO_STEP_INDEX[status] ?? 0
  const lawyerName = lawyer?.userId?.name || lawyer?.name
  const lawyerInitial = lawyerName ? lawyerName.charAt(0).toUpperCase() : ''

  return (
    <div className="case-tracker">
      <h3 className="case-tracker__title">Case Progress</h3>

      <div className="case-tracker__steps">
        {STEPS.map((step, i) => {
          const isDone = i < currentIndex
          const isCurrent = i === currentIndex
          const StepIcon = step.icon

          return (
            <div
              key={step.key}
              className={`case-tracker__step ${isDone ? 'case-tracker__step--done' : ''} ${isCurrent ? 'case-tracker__step--current' : ''}`}
            >
              <div className="case-tracker__step-icon-wrap">
                <StepIcon size={16} className="case-tracker__step-icon" />
              </div>
              <span className="case-tracker__step-label">{step.label}</span>
              {i < STEPS.length - 1 && <span className="case-tracker__step-connector" />}
            </div>
          )
        })}
      </div>

      {lawyer && (
        <div className="case-tracker__lawyer">
          <span className="case-tracker__lawyer-avatar">{lawyerInitial}</span>
          <div className="case-tracker__lawyer-info">
            <p className="case-tracker__lawyer-label">Your case is being handled by</p>
            <p className="case-tracker__lawyer-name">{lawyerName}</p>
          </div>
        </div>
      )}
    </div>
  )
}