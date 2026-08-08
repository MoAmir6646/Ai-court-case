import { useState, useRef ,useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { UploadCloud, File, X, FileText, Image, AlertCircle } from 'lucide-react'
import { caseService } from '../services/caseService'
import CaseRoom from "../components/CaseRoom";
import { lawyerService } from '../services/lawyerService'
import './CaseUpload.css'

const CATEGORIES = ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other']
const PRIORITIES = [
  { value: 'low', label: 'Low — no urgency' },
  { value: 'medium', label: 'Medium — standard timeline' },
  { value: 'high', label: 'High — needs attention soon' },
  { value: 'urgent', label: 'Urgent — hearing/deadline near' },
]
const DOCUMENT_TYPES = [
  { value: 'fir', label: 'FIR Copy' },
  { value: 'complaint', label: 'Complaint' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'witness_statement', label: 'Witness Statement' },
  { value: 'court_order', label: 'Court Order' },
  { value: 'judgment', label: 'Judgment' },
  { value: 'notice', label: 'Legal Notice' },
  { value: 'affidavit', label: 'Affidavit' },
  { value: 'contract', label: 'Contract / Agreement' },
  { value: 'medical_report', label: 'Medical Report' },
  { value: 'other', label: 'Other' },
]

// Category ke hisaab se helpful hints — user ko pata chale kya upload karna chahiye
const SUGGESTED_DOCS = {
  criminal: ['FIR copy', 'Chargesheet (if filed)', 'Witness statements', 'Medical/forensic report'],
  civil: ['Relevant agreements or contracts', 'Legal notices exchanged', 'Prior correspondence'],
  family: ['Marriage certificate', 'Any prior court orders', 'Correspondence/notices'],
  corporate: ['Company agreements', 'Board resolutions', 'Compliance notices'],
  property: ['Sale deed / title documents', 'Property tax receipts', 'Encumbrance certificate'],
  tax: ['Notice from tax department', 'Filed returns', 'Assessment orders'],
  labor: ['Employment contract', 'Termination letter/notice', 'Salary records'],
  cyber: ['Screenshots of the incident', 'Platform complaint reference', 'Bank/transaction records'],
  other: ['Any document relevant to your case'],
}

const MAX_FILES = 5
const MAX_SIZE_MB = 10
const ACCEPTED_TYPES = ['image/', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

export default function CaseUpload() {
  const [form, setForm] = useState({ title: '', description: '', category: 'civil', priority: 'medium', city: '', state: '' })
  const [files, setFiles] = useState([])
  const [documentType, setDocumentType] = useState('other')
  const [lawyerAvailability, setLawyerAvailability] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadStage, setUploadStage] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const validateAndAddFiles = (fileList) => {
    const incoming = Array.from(fileList)
    const valid = []

    for (const file of incoming) {
      if (files.length + valid.length >= MAX_FILES) {
        toast.error(`Maximum ${MAX_FILES} files allowed`)
        break
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        toast.error(`${file.name} 10MB se bada hai — skip kiya`)
        continue
      }
      const isAccepted = ACCEPTED_TYPES.some(t => file.type.startsWith(t))
      if (!isAccepted) {
        toast.error(`${file.name} — sirf image, PDF, ya Word files allowed`)
        continue
      }
      valid.push(file)
    }
    setFiles(prev => [...prev, ...valid])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    validateAndAddFiles(e.dataTransfer.files)
  }

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx))

  const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      setUploadStage('Filing your case…')
      const res = await caseService.create(form)
      const caseId = res.data.data.case._id

      if (files.length > 0) {
        setUploadStage(`Uploading ${files.length} document${files.length > 1 ? 's' : ''}…`)
        const formData = new FormData()
        files.forEach(f => formData.append('documents', f))
        formData.append('documentType', documentType)
        await caseService.uploadDocuments(caseId, formData)
      }

      toast.success('Case filed successfully')
      navigate(`/cases/${caseId}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create case')
    } finally {
      setLoading(false)
      setUploadStage('')
    }
  }
// 🔥 NEW: category badalte hi check karo us category me lawyers hain ya nahi
  useEffect(() => {
    if (!form.category) return
    lawyerService.checkAvailability(form.category)
      .then((res) => setLawyerAvailability(res.data.data))
      .catch(() => setLawyerAvailability(null))
  }, [form.category])

  return (
    <div className="case-upload">
      <span className="case-upload__stamp">New Filing</span>
      <h1 className="case-upload__title">Tell us about your case</h1>
      <p className="case-upload__subtitle">Be as specific as you can — this helps our AI give a more accurate first read.</p>

      <form onSubmit={handleSubmit} className="case-upload__form">
        <div className="case-upload__field">
          <label className="case-upload__label">Case title</label>
          <input
            required
            className="case-upload__input"
            placeholder="e.g. Property dispute with neighbour over boundary wall"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="case-upload__row">
          <div className="case-upload__field">
            <label className="case-upload__label">Category</label>
            <select
              className="case-upload__select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="case-upload__field">
            <label className="case-upload__label">Priority</label>
            <select
              className="case-upload__select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        </div>

        <div className="case-upload__row">
          <div className="case-upload__field">
            <label className="case-upload__label">City</label>
            <input
              className="case-upload__input"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div className="case-upload__field">
            <label className="case-upload__label">State</label>
            <input
              className="case-upload__input"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
        </div>

        <div className="case-upload__field">
          <label className="case-upload__label">Describe what happened</label>
          <textarea
            required
            rows={6}
            className="case-upload__textarea"
            placeholder="Walk us through the situation, dates, and anyone involved…"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Suggested documents hint — category ke hisaab se badalta hai */}
        <div className="case-upload__hint">
          <AlertCircle size={15} className="case-upload__hint-icon" />
          <div>
            <p className="case-upload__hint-title">Commonly needed for {form.category} cases:</p>
            <p className="case-upload__hint-text">{SUGGESTED_DOCS[form.category]?.join(' · ')}</p>
          </div>
        </div>

        {/* 🔥 NEW: Lawyer availability warning */}
        {lawyerAvailability && !lawyerAvailability.hasLawyers && (
          <div className="case-upload__warning">
            <AlertCircle size={15} className="case-upload__warning-icon" />
            <p className="case-upload__warning-text">
              Abhi humare paas is category ("{form.category}") ke liye koi verified lawyer available nahi hai.
              Aap fir bhi case file kar sakte hain — jaise hi matching lawyer join karega, aapko notify kiya jayega.
            </p>
          </div>
        )}

        {/* Document upload section */}
        <div className="case-upload__field">
          <label className="case-upload__label">Supporting documents (optional)</label>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`case-upload__dropzone ${dragActive ? 'case-upload__dropzone--active' : ''}`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              className="case-upload__hidden-input"
              onChange={(e) => validateAndAddFiles(e.target.files)}
            />
            <UploadCloud size={26} className="case-upload__dropzone-icon" />
            <p className="case-upload__dropzone-title">Drag files here, or click to browse</p>
            <p className="case-upload__dropzone-hint">
              PDF, images, or Word docs · up to {MAX_SIZE_MB}MB each · max {MAX_FILES} files
            </p>
          </div>

          {files.length > 0 && (
            <>
              <div className="case-upload__doctype-field">
                <label className="case-upload__label">These files are</label>
                <select
                  className="case-upload__select"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                >
                  {DOCUMENT_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>

              <div className="case-upload__file-list">
                {files.map((file, idx) => (
                  <div key={idx} className="case-upload__file-item">
                    {file.type.startsWith('image/') ? (
                      <Image size={16} className="case-upload__file-icon" />
                    ) : (
                      <FileText size={16} className="case-upload__file-icon" />
                    )}
                    <div className="case-upload__file-info">
                      <p className="case-upload__file-name">{file.name}</p>
                      <p className="case-upload__file-size">{formatSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="case-upload__file-remove"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <button type="submit" disabled={loading} className="case-upload__submit">
          {loading ? uploadStage || 'Submitting…' : 'Submit case'}
        </button>
      </form>
    </div>
  )
}