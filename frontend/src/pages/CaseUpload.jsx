// import { useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { toast } from 'react-toastify'
// import { caseService } from '../services/caseService'

// const CATEGORIES = ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other']

// export default function CaseUpload() {
//   const [form, setForm] = useState({ title: '', description: '', category: 'civil', city: '', state: '' })
//   const [loading, setLoading] = useState(false)
//   const navigate = useNavigate()

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setLoading(true)
//     try {
//       const res = await caseService.create(form)
//       toast.success('Case filed successfully')
//       navigate(`/cases/${res.data.data.case._id}`)
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Failed to create case')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="max-w-2xl mx-auto px-6 py-12">
//       <span className="docket-stamp mb-4 inline-flex">New Filing</span>
//       <h1 className="font-display text-3xl mb-2">Tell us about your case</h1>
//       <p className="text-[var(--color-slate)] mb-8">Be as specific as you can — this helps our AI give a more accurate first read.</p>

//       <form onSubmit={handleSubmit} className="surface p-6 space-y-5">
//         <div>
//           <label className="label-field">Case title</label>
//           <input required className="input-field" placeholder="e.g. Property dispute with neighbour over boundary wall"
//             value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
//         </div>
//         <div>
//           <label className="label-field">Category</label>
//           <select className="input-field capitalize" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
//             {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
//           </select>
//         </div>
//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="label-field">City</label>
//             <input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
//           </div>
//           <div>
//             <label className="label-field">State</label>
//             <input className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
//           </div>
//         </div>
//         <div>
//           <label className="label-field">Describe what happened</label>
//           <textarea required rows={6} className="input-field resize-none"
//             placeholder="Walk us through the situation, dates, and anyone involved…"
//             value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
//         </div>
//         <button type="submit" disabled={loading} className="btn-primary w-full">
//           {loading ? 'Filing case…' : 'Submit case'}
//         </button>
//       </form>
//     </div>
//   )
// }


import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { UploadCloud, File, X, FileText, Image, AlertCircle } from 'lucide-react'
import { caseService } from '../services/caseService'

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

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <span className="docket-stamp mb-4 inline-flex">New Filing</span>
      <h1 className="font-display text-3xl mb-2">Tell us about your case</h1>
      <p className="text-[var(--color-slate)] mb-8">Be as specific as you can — this helps our AI give a more accurate first read.</p>

      <form onSubmit={handleSubmit} className="surface p-6 space-y-5">
        <div>
          <label className="label-field">Case title</label>
          <input required className="input-field" placeholder="e.g. Property dispute with neighbour over boundary wall"
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">Category</label>
            <select className="input-field capitalize" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label-field">Priority</label>
            <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">City</label>
            <input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="label-field">State</label>
            <input className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label-field">Describe what happened</label>
          <textarea required rows={6} className="input-field resize-none"
            placeholder="Walk us through the situation, dates, and anyone involved…"
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        {/* Suggested documents hint — category ke hisaab se badalta hai */}
        <div className="flex items-start gap-2 p-3 bg-[var(--color-navy-50)] rounded-md">
          <AlertCircle size={15} className="text-[var(--color-navy)] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[var(--color-navy)] mb-1">Commonly needed for {form.category} cases:</p>
            <p className="text-xs text-[var(--color-slate)]">{SUGGESTED_DOCS[form.category]?.join(' · ')}</p>
          </div>
        </div>

        {/* Document upload section */}
        <div>
          <label className="label-field">Supporting documents (optional)</label>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragActive ? 'border-[var(--color-brass)] bg-[var(--color-brass)]/5' : 'border-[var(--color-border)] hover:border-[var(--color-slate-light)]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => validateAndAddFiles(e.target.files)}
            />
            <UploadCloud size={26} className="mx-auto text-[var(--color-slate-light)] mb-3" />
            <p className="text-sm font-medium text-[var(--color-ink)]">Drag files here, or click to browse</p>
            <p className="text-xs text-[var(--color-slate-light)] mt-1">PDF, images, or Word docs · up to {MAX_SIZE_MB}MB each · max {MAX_FILES} files</p>
          </div>

          {files.length > 0 && (
            <>
              <div className="mt-3">
                <label className="label-field">These files are</label>
                <select className="input-field" value={documentType} onChange={(e) => setDocumentType(e.target.value)}>
                  {DOCUMENT_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>

              <div className="mt-3 space-y-2">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2.5 bg-[var(--color-paper)] rounded-md">
                    {file.type.startsWith('image/') ? (
                      <Image size={16} className="text-[var(--color-navy)] shrink-0" />
                    ) : (
                      <FileText size={16} className="text-[var(--color-navy)] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate">{file.name}</p>
                      <p className="text-[11px] text-[var(--color-slate-light)]">{formatSize(file.size)}</p>
                    </div>
                    <button type="button" onClick={() => removeFile(idx)} className="p-1 text-[var(--color-slate)] hover:text-[var(--color-crimson)]">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? uploadStage || 'Submitting…' : 'Submit case'}
        </button>
      </form>
    </div>
  )
}   