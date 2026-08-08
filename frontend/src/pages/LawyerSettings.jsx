
// import { useEffect, useState, useMemo } from 'react'
// import { toast } from 'react-toastify'
// import { lawyerService } from '../services/lawyerService'
// import { Clock, Save, Plus, Trash2, IndianRupee, Landmark, Globe, MapPin } from 'lucide-react'

// const DAYS = [
//   { key: 'monday', label: 'Monday' },
//   { key: 'tuesday', label: 'Tuesday' },
//   { key: 'wednesday', label: 'Wednesday' },
//   { key: 'thursday', label: 'Thursday' },
//   { key: 'friday', label: 'Friday' },
//   { key: 'saturday', label: 'Saturday' },
//   { key: 'sunday', label: 'Sunday' },
// ]

// const SPECIALIZATIONS = [
//   'criminal', 'civil', 'family', 'corporate',
//   'property', 'tax', 'constitutional', 'labor',
//   'ipr', 'environmental', 'cyber', 'banking',
// ]

// export default function LawyerSettings() {
//   const [lawyer, setLawyer] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [saving, setSaving] = useState(false)

//   const [consultationFee, setConsultationFee] = useState(0)
//   const [bio, setBio] = useState('')
//   const [isAvailable, setIsAvailable] = useState(true)
//   const [availability, setAvailability] = useState({})

//   // 🔥 NEW fields
//   const [specializations, setSpecializations] = useState([])
//   const [experienceYears, setExperienceYears] = useState(0)
//   const [practiceCities, setPracticeCities] = useState([])
//   const [cityInput, setCityInput] = useState('')
//   const [languages, setLanguages] = useState([])
//   const [languageInput, setLanguageInput] = useState('')
//   const [bankDetails, setBankDetails] = useState({
//     accountName: '', accountNumber: '', ifscCode: '', bankName: '',
//   })

//   const [original, setOriginal] = useState(null)

//   useEffect(() => {
//     lawyerService.getProfile().then((res) => {
//       const l = res.data.data.lawyer
//       setLawyer(l)
//       const initial = {
//         consultationFee: l.consultationFee || 0,
//         bio: l.bio || '',
//         isAvailable: l.isAvailable ?? true,
//         availability: l.availability || {},
//         specializations: l.specializations || [],
//         experienceYears: l.experienceYears || 0,
//         practiceCities: l.practiceCities || [],
//         languages: l.languages || [],
//         bankDetails: {
//           accountName: l.bankDetails?.accountName || '',
//           accountNumber: l.bankDetails?.accountNumber || '',
//           ifscCode: l.bankDetails?.ifscCode || '',
//           bankName: l.bankDetails?.bankName || '',
//         },
//       }
//       setConsultationFee(initial.consultationFee)
//       setBio(initial.bio)
//       setIsAvailable(initial.isAvailable)
//       setAvailability(initial.availability)
//       setSpecializations(initial.specializations)
//       setExperienceYears(initial.experienceYears)
//       setPracticeCities(initial.practiceCities)
//       setLanguages(initial.languages)
//       setBankDetails(initial.bankDetails)
//       setOriginal(initial)
//     }).finally(() => setLoading(false))
//   }, [])

//   const isDirty = useMemo(() => {
//     if (!original) return false
//     return (
//       Number(consultationFee) !== Number(original.consultationFee) ||
//       bio !== original.bio ||
//       isAvailable !== original.isAvailable ||
//       JSON.stringify(availability) !== JSON.stringify(original.availability) ||
//       JSON.stringify(specializations) !== JSON.stringify(original.specializations) ||
//       Number(experienceYears) !== Number(original.experienceYears) ||
//       JSON.stringify(practiceCities) !== JSON.stringify(original.practiceCities) ||
//       JSON.stringify(languages) !== JSON.stringify(original.languages) ||
//       JSON.stringify(bankDetails) !== JSON.stringify(original.bankDetails)
//     )
//   }, [consultationFee, bio, isAvailable, availability, specializations, experienceYears, practiceCities, languages, bankDetails, original])

//   const addSlot = (day) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: [...(prev[day] || []), { start: '10:00', end: '13:00' }],
//     }))
//   }

//   const removeSlot = (day, index) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: prev[day].filter((_, i) => i !== index),
//     }))
//   }

//   const updateSlot = (day, index, field, value) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: prev[day].map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)),
//     }))
//   }

//   const toggleSpecialization = (spec) => {
//     setSpecializations((prev) =>
//       prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
//     )
//   }

//   const addCity = () => {
//     const city = cityInput.trim()
//     if (city && !practiceCities.includes(city)) {
//       setPracticeCities((prev) => [...prev, city])
//     }
//     setCityInput('')
//   }

//   const removeCity = (city) => {
//     setPracticeCities((prev) => prev.filter((c) => c !== city))
//   }

//   const addLanguage = () => {
//     const lang = languageInput.trim()
//     if (lang && !languages.includes(lang)) {
//       setLanguages((prev) => [...prev, lang])
//     }
//     setLanguageInput('')
//   }

//   const removeLanguage = (lang) => {
//     setLanguages((prev) => prev.filter((l) => l !== lang))
//   }

//   const handleSave = async () => {
//     setSaving(true)
//     try {
//       const payload = {
//         consultationFee: Number(consultationFee),
//         bio,
//         isAvailable,
//         availability,
//         specializations,
//         experienceYears: Number(experienceYears),
//         practiceCities,
//         languages,
//         bankDetails,
//       }
//       await lawyerService.updateProfile(payload)
//       setOriginal(payload)
//       toast.success('Profile aur availability update ho gayi')
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Update nahi ho paya')
//     } finally {
//       setSaving(false)
//     }
//   }

//   if (loading) {
//     return (
//       <div className="max-w-3xl mx-auto px-6 py-12">
//         <p className="text-[var(--color-slate)]">Loading…</p>
//       </div>
//     )
//   }

//   if (!lawyer) {
//     return (
//       <div className="max-w-3xl mx-auto px-6 py-12">
//         <p className="text-sm text-[var(--color-slate)]">Lawyer profile nahi mila.</p>
//       </div>
//     )
//   }

//   return (
//     <div className="max-w-3xl mx-auto px-6 py-12">
//       <h1 className="font-display text-2xl mb-8">Profile &amp; Availability</h1>

//       {/* Basic profile */}
//       <div className="surface p-6 mb-8 space-y-4">
//         <h2 className="font-display text-lg mb-2">Basic Details</h2>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="label-field">Consultation Fee</label>
//             <div className="relative">
//               <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-slate-light)]" />
//               <input
//                 type="number"
//                 value={consultationFee}
//                 onChange={(e) => setConsultationFee(e.target.value)}
//                 className="input-field !pl-8"
//                 min={0}
//               />
//             </div>
//           </div>

//           <div>
//             <label className="label-field">Experience (years)</label>
//             <input
//               type="number"
//               value={experienceYears}
//               onChange={(e) => setExperienceYears(e.target.value)}
//               className="input-field"
//               min={0}
//             />
//           </div>
//         </div>

//         <div>
//           <label className="label-field">Bio</label>
//           <textarea
//             value={bio}
//             onChange={(e) => setBio(e.target.value)}
//             className="input-field w-full"
//             rows={4}
//             maxLength={1000}
//             placeholder="Write something about yourself"
//           />
//         </div>

//         <label className="flex items-center gap-2 text-sm">
//           <input
//             type="checkbox"
//             checked={isAvailable}
//             onChange={(e) => setIsAvailable(e.target.checked)}
//           />
//           Currently accepting new consultations
//         </label>
//       </div>

//       {/* Specializations */}
//       <div className="surface p-6 mb-8">
//         <h2 className="font-display text-lg mb-4">Specializations</h2>
//         <div className="flex flex-wrap gap-2">
//           {SPECIALIZATIONS.map((spec) => (
//             <button
//               key={spec}
//               onClick={() => toggleSpecialization(spec)}
//               className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border transition-colors ${
//                 specializations.includes(spec)
//                   ? 'bg-[var(--color-brass)] text-white border-[var(--color-brass)]'
//                   : 'border-[var(--color-border)] text-[var(--color-slate)] hover:border-[var(--color-brass)]'
//               }`}
//             >
//               {spec}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Practice cities */}
//       <div className="surface p-6 mb-8">
//         <div className="flex items-center gap-2 mb-4">
//           <MapPin size={17} className="text-[var(--color-navy)]" />
//           <h2 className="font-display text-lg">Practice Cities</h2>
//         </div>
//         <div className="flex gap-2 mb-3">
//           <input
//             value={cityInput}
//             onChange={(e) => setCityInput(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCity())}
//             placeholder="Type a city name and press Enter"
//             className="input-field flex-1"
//           />
//           <button onClick={addCity} className="btn-outline !px-3">
//             <Plus size={14} />
//           </button>
//         </div>
//         <div className="flex flex-wrap gap-2">
//           {practiceCities.map((city) => (
//             <span key={city} className="flex items-center gap-1.5 px-3 py-1 bg-[var(--color-navy-50)] rounded-full text-xs">
//               {city}
//               <button onClick={() => removeCity(city)} className="text-[var(--color-crimson)]">
//                 <Trash2 size={11} />
//               </button>
//             </span>
//           ))}
//         </div>
//       </div>

//       {/* Languages */}
//       <div className="surface p-6 mb-8">
//         <div className="flex items-center gap-2 mb-4">
//           <Globe size={17} className="text-[var(--color-navy)]" />
//           <h2 className="font-display text-lg">Languages</h2>
//         </div>
//         <div className="flex gap-2 mb-3">
//           <input
//             value={languageInput}
//             onChange={(e) => setLanguageInput(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
//             placeholder="Type a language and press Enter"
//             className="input-field flex-1"
//           />
//           <button onClick={addLanguage} className="btn-outline !px-3">
//             <Plus size={14} />
//           </button>
//         </div>
//         <div className="flex flex-wrap gap-2">
//           {languages.map((lang) => (
//             <span key={lang} className="flex items-center gap-1.5 px-3 py-1 bg-[var(--color-navy-50)] rounded-full text-xs">
//               {lang}
//               <button onClick={() => removeLanguage(lang)} className="text-[var(--color-crimson)]">
//                 <Trash2 size={11} />
//               </button>
//             </span>
//           ))}
//         </div>
//       </div>

//       {/* Bank details */}
//       <div className="surface p-6 mb-8">
//         <div className="flex items-center gap-2 mb-4">
//           <Landmark size={17} className="text-[var(--color-navy)]" />
//           <h2 className="font-display text-lg">Bank Details</h2>
//         </div>
//         <p className="text-xs text-[var(--color-slate)] mb-4">
//          Required for payouts. This information is kept secure.
//         </p>
//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="label-field">Account Holder Name</label>
//             <input
//               value={bankDetails.accountName}
//               onChange={(e) => setBankDetails((p) => ({ ...p, accountName: e.target.value }))}
//               className="input-field"
//             />
//           </div>
//           <div>
//             <label className="label-field">Bank Name</label>
//             <input
//               value={bankDetails.bankName}
//               onChange={(e) => setBankDetails((p) => ({ ...p, bankName: e.target.value }))}
//               className="input-field"
//             />
//           </div>
//           <div>
//             <label className="label-field">Account Number</label>
//             <input
//               value={bankDetails.accountNumber}
//               onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value }))}
//               className="input-field"
//             />
//           </div>
//           <div>
//             <label className="label-field">IFSC Code</label>
//             <input
//               value={bankDetails.ifscCode}
//               onChange={(e) => setBankDetails((p) => ({ ...p, ifscCode: e.target.value.toUpperCase() }))}
//               className="input-field"
//             />
//           </div>
//         </div>
//       </div>

//       {/* Weekly availability */}
//       <div className="surface p-6 mb-8">
//         <div className="flex items-center gap-2 mb-4">
//           <Clock size={17} className="text-[var(--color-navy)]" />
//           <h2 className="font-display text-lg">Weekly Availability</h2>
//         </div>
//         <p className="text-xs text-[var(--color-slate)] mb-5">
//             Add your available time slots for each day. If a day has no slots, bookings will be closed for that day (only if you've set slots for at least one day).
//             If no availability is set at all, you'll be treated as always available.
//         </p>

//         <div className="space-y-5">
//           {DAYS.map(({ key, label }) => (
//             <div key={key} className="pb-4 border-b border-[var(--color-border)] last:border-0">
//               <div className="flex items-center justify-between mb-2">
//                 <p className="text-sm font-semibold">{label}</p>
//                 <button
//                   onClick={() => addSlot(key)}
//                   className="btn-ghost !py-1 !px-2 !text-xs"
//                 >
//                   <Plus size={13} /> Add slot
//                 </button>
//               </div>

//               {(!availability[key] || availability[key].length === 0) ? (
//                 <p className="text-xs text-[var(--color-slate-light)]">No slots added.</p>
//               ) : (
//                 <div className="space-y-2">
//                   {availability[key].map((slot, i) => (
//                     <div key={i} className="flex items-center gap-2">
//                       <input
//                         type="time"
//                         value={slot.start}
//                         onChange={(e) => updateSlot(key, i, 'start', e.target.value)}
//                         className="input-field !py-1.5 !text-xs !w-auto"
//                       />
//                       <span className="text-xs text-[var(--color-slate)]">to</span>
//                       <input
//                         type="time"
//                         value={slot.end}
//                         onChange={(e) => updateSlot(key, i, 'end', e.target.value)}
//                         className="input-field !py-1.5 !text-xs !w-auto"
//                       />
//                       <button
//                         onClick={() => removeSlot(key, i)}
//                         className="text-[var(--color-crimson)] hover:opacity-70"
//                       >
//                         <Trash2 size={14} />
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       <button
//         onClick={handleSave}
//         disabled={saving || !isDirty}
//         className="btn-brass disabled:opacity-40 disabled:cursor-not-allowed"
//       >
//         <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
//       </button>
//     </div>
//   )
// }

// import { useEffect, useState, useMemo } from 'react'
// import { toast } from 'react-toastify'
// import { lawyerService } from '../services/lawyerService'
// import { Clock, Save, Plus, Trash2, IndianRupee, Landmark, Globe, MapPin } from 'lucide-react'
// import './LawyerSettings.css'

// const DAYS = [
//   { key: 'monday', label: 'Monday' },
//   { key: 'tuesday', label: 'Tuesday' },
//   { key: 'wednesday', label: 'Wednesday' },
//   { key: 'thursday', label: 'Thursday' },
//   { key: 'friday', label: 'Friday' },
//   { key: 'saturday', label: 'Saturday' },
//   { key: 'sunday', label: 'Sunday' },
// ]

// const SPECIALIZATIONS = [
//   'criminal', 'civil', 'family', 'corporate',
//   'property', 'tax', 'constitutional', 'labor',
//   'ipr', 'environmental', 'cyber', 'banking',
// ]

// export default function LawyerSettings() {
//   const [lawyer, setLawyer] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [saving, setSaving] = useState(false)

//   const [consultationFee, setConsultationFee] = useState(0)
//   const [bio, setBio] = useState('')
//   const [isAvailable, setIsAvailable] = useState(true)
//   const [availability, setAvailability] = useState({})

//   const [specializations, setSpecializations] = useState([])
//   const [experienceYears, setExperienceYears] = useState(0)
//   const [practiceCities, setPracticeCities] = useState([])
//   const [cityInput, setCityInput] = useState('')
//   const [languages, setLanguages] = useState([])
//   const [languageInput, setLanguageInput] = useState('')
//   const [bankDetails, setBankDetails] = useState({
//     accountName: '', accountNumber: '', ifscCode: '', bankName: '',
//   })

//   const [original, setOriginal] = useState(null)

//   useEffect(() => {
//     lawyerService.getProfile().then((res) => {
//       const l = res.data.data.lawyer
//       setLawyer(l)
//       const initial = {
//         consultationFee: l.consultationFee || 0,
//         bio: l.bio || '',
//         isAvailable: l.isAvailable ?? true,
//         availability: l.availability || {},
//         specializations: l.specializations || [],
//         experienceYears: l.experienceYears || 0,
//         practiceCities: l.practiceCities || [],
//         languages: l.languages || [],
//         bankDetails: {
//           accountName: l.bankDetails?.accountName || '',
//           accountNumber: l.bankDetails?.accountNumber || '',
//           ifscCode: l.bankDetails?.ifscCode || '',
//           bankName: l.bankDetails?.bankName || '',
//         },
//       }
//       setConsultationFee(initial.consultationFee)
//       setBio(initial.bio)
//       setIsAvailable(initial.isAvailable)
//       setAvailability(initial.availability)
//       setSpecializations(initial.specializations)
//       setExperienceYears(initial.experienceYears)
//       setPracticeCities(initial.practiceCities)
//       setLanguages(initial.languages)
//       setBankDetails(initial.bankDetails)
//       setOriginal(initial)
//     }).finally(() => setLoading(false))
//   }, [])

//   const isDirty = useMemo(() => {
//     if (!original) return false
//     return (
//       Number(consultationFee) !== Number(original.consultationFee) ||
//       bio !== original.bio ||
//       isAvailable !== original.isAvailable ||
//       JSON.stringify(availability) !== JSON.stringify(original.availability) ||
//       JSON.stringify(specializations) !== JSON.stringify(original.specializations) ||
//       Number(experienceYears) !== Number(original.experienceYears) ||
//       JSON.stringify(practiceCities) !== JSON.stringify(original.practiceCities) ||
//       JSON.stringify(languages) !== JSON.stringify(original.languages) ||
//       JSON.stringify(bankDetails) !== JSON.stringify(original.bankDetails)
//     )
//   }, [consultationFee, bio, isAvailable, availability, specializations, experienceYears, practiceCities, languages, bankDetails, original])

//   const addSlot = (day) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: [...(prev[day] || []), { start: '10:00', end: '13:00' }],
//     }))
//   }

//   const removeSlot = (day, index) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: prev[day].filter((_, i) => i !== index),
//     }))
//   }

//   const updateSlot = (day, index, field, value) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: prev[day].map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)),
//     }))
//   }

//   const toggleSpecialization = (spec) => {
//     setSpecializations((prev) =>
//       prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
//     )
//   }

//   const addCity = () => {
//     const city = cityInput.trim()
//     if (city && !practiceCities.includes(city)) {
//       setPracticeCities((prev) => [...prev, city])
//     }
//     setCityInput('')
//   }

//   const removeCity = (city) => {
//     setPracticeCities((prev) => prev.filter((c) => c !== city))
//   }

//   const addLanguage = () => {
//     const lang = languageInput.trim()
//     if (lang && !languages.includes(lang)) {
//       setLanguages((prev) => [...prev, lang])
//     }
//     setLanguageInput('')
//   }

//   const removeLanguage = (lang) => {
//     setLanguages((prev) => prev.filter((l) => l !== lang))
//   }

//   const handleSave = async () => {
//     setSaving(true)
//     try {
//       const payload = {
//         consultationFee: Number(consultationFee),
//         bio,
//         isAvailable,
//         availability,
//         specializations,
//         experienceYears: Number(experienceYears),
//         practiceCities,
//         languages,
//         bankDetails,
//       }
//       await lawyerService.updateProfile(payload)
//       setOriginal(payload)
//       toast.success('Profile aur availability update ho gayi')
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Update nahi ho paya')
//     } finally {
//       setSaving(false)
//     }
//   }

//   if (loading) {
//     return (
//       <div className="settings">
//         <p className="settings__state">Loading…</p>
//       </div>
//     )
//   }

//   if (!lawyer) {
//     return (
//       <div className="settings">
//         <p className="settings__state">Lawyer profile nahi mila.</p>
//       </div>
//     )
//   }

//   return (
//     <div className="settings">
//       <h1 className="settings__title">Profile &amp; Availability</h1>

//       {/* Basic profile */}
//       <div className="settings__card">
//         <h2 className="settings__card-title" style={{ marginBottom: 20 }}>Basic Details</h2>

//         <div className="settings__grid-2">
//           <div className="settings__field">
//             <label className="settings__label">Consultation Fee</label>
//             <div className="settings__field-icon-wrap">
//               <IndianRupee size={14} className="settings__field-icon" />
//               <input
//                 type="number"
//                 value={consultationFee}
//                 onChange={(e) => setConsultationFee(e.target.value)}
//                 className="settings__input settings__input--icon"
//                 min={0}
//               />
//             </div>
//           </div>

//           <div className="settings__field">
//             <label className="settings__label">Experience (years)</label>
//             <input
//               type="number"
//               value={experienceYears}
//               onChange={(e) => setExperienceYears(e.target.value)}
//               className="settings__input"
//               min={0}
//             />
//           </div>
//         </div>

//         <div className="settings__field">
//           <label className="settings__label">Bio</label>
//           <textarea
//             value={bio}
//             onChange={(e) => setBio(e.target.value)}
//             className="settings__textarea"
//             rows={4}
//             maxLength={1000}
//             placeholder="Write something about yourself"
//           />
//         </div>

//         <label className="settings__checkbox-row">
//           <input
//             type="checkbox"
//             className="settings__checkbox"
//             checked={isAvailable}
//             onChange={(e) => setIsAvailable(e.target.checked)}
//           />
//           Currently accepting new consultations
//         </label>
//       </div>

//       {/* Specializations */}
//       <div className="settings__card">
//         <h2 className="settings__card-title" style={{ marginBottom: 16 }}>Specializations</h2>
//         <div className="settings__chips">
//           {SPECIALIZATIONS.map((spec) => (
//             <button
//               key={spec}
//               onClick={() => toggleSpecialization(spec)}
//               className={`settings__chip ${specializations.includes(spec) ? 'settings__chip--active' : ''}`}
//             >
//               {spec}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Practice cities */}
//       <div className="settings__card">
//         <div className="settings__card-header">
//           <MapPin size={17} className="settings__card-header-icon" />
//           <h2 className="settings__card-title">Practice Cities</h2>
//         </div>
//         <div className="settings__tag-input-row">
//           <input
//             value={cityInput}
//             onChange={(e) => setCityInput(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCity())}
//             placeholder="Type a city name and press Enter"
//             className="settings__input"
//           />
//           <button onClick={addCity} className="settings__tag-add">
//             <Plus size={14} />
//           </button>
//         </div>
//         <div className="settings__tags">
//           {practiceCities.map((city) => (
//             <span key={city} className="settings__tag">
//               {city}
//               <button onClick={() => removeCity(city)} className="settings__tag-remove">
//                 <Trash2 size={11} />
//               </button>
//             </span>
//           ))}
//         </div>
//       </div>

//       {/* Languages */}
//       <div className="settings__card">
//         <div className="settings__card-header">
//           <Globe size={17} className="settings__card-header-icon" />
//           <h2 className="settings__card-title">Languages</h2>
//         </div>
//         <div className="settings__tag-input-row">
//           <input
//             value={languageInput}
//             onChange={(e) => setLanguageInput(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
//             placeholder="Type a language and press Enter"
//             className="settings__input"
//           />
//           <button onClick={addLanguage} className="settings__tag-add">
//             <Plus size={14} />
//           </button>
//         </div>
//         <div className="settings__tags">
//           {languages.map((lang) => (
//             <span key={lang} className="settings__tag">
//               {lang}
//               <button onClick={() => removeLanguage(lang)} className="settings__tag-remove">
//                 <Trash2 size={11} />
//               </button>
//             </span>
//           ))}
//         </div>
//       </div>

//       {/* Bank details */}
//       <div className="settings__card">
//         <div className="settings__card-header">
//           <Landmark size={17} className="settings__card-header-icon" />
//           <h2 className="settings__card-title">Bank Details</h2>
//         </div>
//         <p className="settings__card-desc">
//           Required for payouts. This information is kept secure.
//         </p>
//         <div className="settings__grid-2">
//           <div className="settings__field">
//             <label className="settings__label">Account Holder Name</label>
//             <input
//               value={bankDetails.accountName}
//               onChange={(e) => setBankDetails((p) => ({ ...p, accountName: e.target.value }))}
//               className="settings__input"
//             />
//           </div>
//           <div className="settings__field">
//             <label className="settings__label">Bank Name</label>
//             <input
//               value={bankDetails.bankName}
//               onChange={(e) => setBankDetails((p) => ({ ...p, bankName: e.target.value }))}
//               className="settings__input"
//             />
//           </div>
//           <div className="settings__field">
//             <label className="settings__label">Account Number</label>
//             <input
//               value={bankDetails.accountNumber}
//               onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value }))}
//               className="settings__input"
//             />
//           </div>
//           <div className="settings__field">
//             <label className="settings__label">IFSC Code</label>
//             <input
//               value={bankDetails.ifscCode}
//               onChange={(e) => setBankDetails((p) => ({ ...p, ifscCode: e.target.value.toUpperCase() }))}
//               className="settings__input"
//             />
//           </div>
//         </div>
//       </div>

//       {/* Weekly availability */}
//       <div className="settings__card">
//         <div className="settings__card-header">
//           <Clock size={17} className="settings__card-header-icon" />
//           <h2 className="settings__card-title">Weekly Availability</h2>
//         </div>
//         <p className="settings__card-desc">
//           Add your available time slots for each day. If a day has no slots, bookings will be closed for that day (only if you've set slots for at least one day).
//           If no availability is set at all, you'll be treated as always available.
//         </p>

//         <div>
//           {DAYS.map(({ key, label }) => (
//             <div key={key} className="settings__day">
//               <div className="settings__day-header">
//                 <p className="settings__day-name">{label}</p>
//                 <button onClick={() => addSlot(key)} className="settings__day-add">
//                   <Plus size={13} /> Add slot
//                 </button>
//               </div>

//               {(!availability[key] || availability[key].length === 0) ? (
//                 <p className="settings__day-empty">No slots added.</p>
//               ) : (
//                 <div className="settings__slot-list">
//                   {availability[key].map((slot, i) => (
//                     <div key={i} className="settings__slot-row">
//                       <input
//                         type="time"
//                         value={slot.start}
//                         onChange={(e) => updateSlot(key, i, 'start', e.target.value)}
//                         className="settings__slot-input"
//                       />
//                       <span className="settings__slot-sep">to</span>
//                       <input
//                         type="time"
//                         value={slot.end}
//                         onChange={(e) => updateSlot(key, i, 'end', e.target.value)}
//                         className="settings__slot-input"
//                       />
//                       <button onClick={() => removeSlot(key, i)} className="settings__slot-remove">
//                         <Trash2 size={14} />
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       <button
//         onClick={handleSave}
//         disabled={saving || !isDirty}
//         className="settings__save"
//       >
//         <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
//       </button>
//     </div>
//   )
// }

import { useEffect, useState, useMemo } from 'react'
import { toast } from 'react-toastify'
import { lawyerService } from '../services/lawyerService'
import { Clock, Save, Plus, Trash2, IndianRupee, Landmark, Globe, MapPin, UserCog, Briefcase } from 'lucide-react'
import './LawyerSettings.css'

const DAYS = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
]

const SPECIALIZATIONS = [
  'criminal', 'civil', 'family', 'corporate',
  'property', 'tax', 'constitutional', 'labor',
  'ipr', 'environmental', 'cyber', 'banking',
]

export default function LawyerSettings() {
  const [lawyer, setLawyer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [consultationFee, setConsultationFee] = useState(0)
  const [bio, setBio] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [availability, setAvailability] = useState({})

  const [specializations, setSpecializations] = useState([])
  const [experienceYears, setExperienceYears] = useState(0)
  const [practiceCities, setPracticeCities] = useState([])
  const [cityInput, setCityInput] = useState('')
  const [languages, setLanguages] = useState([])
  const [languageInput, setLanguageInput] = useState('')
  const [bankDetails, setBankDetails] = useState({
    accountName: '', accountNumber: '', ifscCode: '', bankName: '',
  })

  const [original, setOriginal] = useState(null)

  useEffect(() => {
    lawyerService.getProfile().then((res) => {
      const l = res.data.data.lawyer
      setLawyer(l)
      const initial = {
        consultationFee: l.consultationFee || 0,
        bio: l.bio || '',
        isAvailable: l.isAvailable ?? true,
        availability: l.availability || {},
        specializations: l.specializations || [],
        experienceYears: l.experienceYears || 0,
        practiceCities: l.practiceCities || [],
        languages: l.languages || [],
        bankDetails: {
          accountName: l.bankDetails?.accountName || '',
          accountNumber: l.bankDetails?.accountNumber || '',
          ifscCode: l.bankDetails?.ifscCode || '',
          bankName: l.bankDetails?.bankName || '',
        },
      }
      setConsultationFee(initial.consultationFee)
      setBio(initial.bio)
      setIsAvailable(initial.isAvailable)
      setAvailability(initial.availability)
      setSpecializations(initial.specializations)
      setExperienceYears(initial.experienceYears)
      setPracticeCities(initial.practiceCities)
      setLanguages(initial.languages)
      setBankDetails(initial.bankDetails)
      setOriginal(initial)
    }).finally(() => setLoading(false))
  }, [])

  const isDirty = useMemo(() => {
    if (!original) return false
    return (
      Number(consultationFee) !== Number(original.consultationFee) ||
      bio !== original.bio ||
      isAvailable !== original.isAvailable ||
      JSON.stringify(availability) !== JSON.stringify(original.availability) ||
      JSON.stringify(specializations) !== JSON.stringify(original.specializations) ||
      Number(experienceYears) !== Number(original.experienceYears) ||
      JSON.stringify(practiceCities) !== JSON.stringify(original.practiceCities) ||
      JSON.stringify(languages) !== JSON.stringify(original.languages) ||
      JSON.stringify(bankDetails) !== JSON.stringify(original.bankDetails)
    )
  }, [consultationFee, bio, isAvailable, availability, specializations, experienceYears, practiceCities, languages, bankDetails, original])

  const addSlot = (day) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { start: '10:00', end: '13:00' }],
    }))
  }

  const removeSlot = (day, index) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }))
  }

  const updateSlot = (day, index, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day].map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)),
    }))
  }

  const toggleSpecialization = (spec) => {
    setSpecializations((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    )
  }

  const addCity = () => {
    const city = cityInput.trim()
    if (city && !practiceCities.includes(city)) {
      setPracticeCities((prev) => [...prev, city])
    }
    setCityInput('')
  }

  const removeCity = (city) => {
    setPracticeCities((prev) => prev.filter((c) => c !== city))
  }

  const addLanguage = () => {
    const lang = languageInput.trim()
    if (lang && !languages.includes(lang)) {
      setLanguages((prev) => [...prev, lang])
    }
    setLanguageInput('')
  }

  const removeLanguage = (lang) => {
    setLanguages((prev) => prev.filter((l) => l !== lang))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {
        consultationFee: Number(consultationFee),
        bio,
        isAvailable,
        availability,
        specializations,
        experienceYears: Number(experienceYears),
        practiceCities,
        languages,
        bankDetails,
      }
      await lawyerService.updateProfile(payload)
      setOriginal(payload)
      toast.success('Profile aur availability update ho gayi')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update nahi ho paya')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="settings">
        <p className="settings__state">Loading…</p>
      </div>
    )
  }

  if (!lawyer) {
    return (
      <div className="settings">
        <p className="settings__state">Lawyer profile nahi mila.</p>
      </div>
    )
  }

  return (
    <div className="settings">
      <h1 className="settings__title">Profile &amp; Availability</h1>

      {/* Basic profile */}
      <div className="settings__card">
        <div className="settings__card-header">
          <UserCog size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Basic Details</h2>
        </div>

        <div className="settings__grid-2">
          <div className="settings__field">
            <label className="settings__label">Consultation Fee</label>
            <div className="settings__field-icon-wrap">
              <IndianRupee size={14} className="settings__field-icon" />
              <input
                type="number"
                value={consultationFee}
                onChange={(e) => setConsultationFee(e.target.value)}
                className="settings__input settings__input--icon"
                min={0}
              />
            </div>
          </div>

          <div className="settings__field">
            <label className="settings__label">Experience (years)</label>
            <input
              type="number"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="settings__input"
              min={0}
            />
          </div>
        </div>

        <div className="settings__field">
          <label className="settings__label">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="settings__textarea"
            rows={4}
            maxLength={1000}
            placeholder="Write something about yourself"
          />
        </div>

        <label className="settings__checkbox-row">
          <input
            type="checkbox"
            className="settings__checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
          />
          Currently accepting new consultations
        </label>
      </div>

      {/* Specializations */}
      <div className="settings__card">
        <div className="settings__card-header">
          <Briefcase size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Specializations</h2>
        </div>
        <div className="settings__chips">
          {SPECIALIZATIONS.map((spec) => (
            <button
              key={spec}
              onClick={() => toggleSpecialization(spec)}
              className={`settings__chip ${specializations.includes(spec) ? 'settings__chip--active' : ''}`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Practice cities */}
      <div className="settings__card">
        <div className="settings__card-header">
          <MapPin size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Practice Cities</h2>
        </div>
        <div className="settings__tag-input-row">
          <input
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCity())}
            placeholder="Type a city name and press Enter"
            className="settings__input"
          />
          <button onClick={addCity} className="settings__tag-add">
            <Plus size={14} />
          </button>
        </div>
        <div className="settings__tags">
          {practiceCities.map((city) => (
            <span key={city} className="settings__tag">
              {city}
              <button onClick={() => removeCity(city)} className="settings__tag-remove">
                <Trash2 size={11} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div className="settings__card">
        <div className="settings__card-header">
          <Globe size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Languages</h2>
        </div>
        <div className="settings__tag-input-row">
          <input
            value={languageInput}
            onChange={(e) => setLanguageInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
            placeholder="Type a language and press Enter"
            className="settings__input"
          />
          <button onClick={addLanguage} className="settings__tag-add">
            <Plus size={14} />
          </button>
        </div>
        <div className="settings__tags">
          {languages.map((lang) => (
            <span key={lang} className="settings__tag">
              {lang}
              <button onClick={() => removeLanguage(lang)} className="settings__tag-remove">
                <Trash2 size={11} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Bank details */}
      <div className="settings__card">
        <div className="settings__card-header">
          <Landmark size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Bank Details</h2>
        </div>
        <p className="settings__card-desc">
          Required for payouts. This information is kept secure.
        </p>
        <div className="settings__grid-2">
          <div className="settings__field">
            <label className="settings__label">Account Holder Name</label>
            <input
              value={bankDetails.accountName}
              onChange={(e) => setBankDetails((p) => ({ ...p, accountName: e.target.value }))}
              className="settings__input"
            />
          </div>
          <div className="settings__field">
            <label className="settings__label">Bank Name</label>
            <input
              value={bankDetails.bankName}
              onChange={(e) => setBankDetails((p) => ({ ...p, bankName: e.target.value }))}
              className="settings__input"
            />
          </div>
          <div className="settings__field">
            <label className="settings__label">Account Number</label>
            <input
              value={bankDetails.accountNumber}
              onChange={(e) => setBankDetails((p) => ({ ...p, accountNumber: e.target.value }))}
              className="settings__input"
            />
          </div>
          <div className="settings__field">
            <label className="settings__label">IFSC Code</label>
            <input
              value={bankDetails.ifscCode}
              onChange={(e) => setBankDetails((p) => ({ ...p, ifscCode: e.target.value.toUpperCase() }))}
              className="settings__input"
            />
          </div>
        </div>
      </div>

      {/* Weekly availability */}
      <div className="settings__card">
        <div className="settings__card-header">
          <Clock size={17} className="settings__card-header-icon" />
          <h2 className="settings__card-title">Weekly Availability</h2>
        </div>
        <p className="settings__card-desc">
          Add your available time slots for each day. If a day has no slots, bookings will be closed for that day (only if you've set slots for at least one day).
          If no availability is set at all, you'll be treated as always available.
        </p>

        <div>
          {DAYS.map(({ key, label }) => (
            <div key={key} className="settings__day">
              <div className="settings__day-header">
                <p className="settings__day-name">{label}</p>
                <button onClick={() => addSlot(key)} className="settings__day-add">
                  <Plus size={13} /> Add slot
                </button>
              </div>

              {(!availability[key] || availability[key].length === 0) ? (
                <p className="settings__day-empty">No slots added.</p>
              ) : (
                <div className="settings__slot-list">
                  {availability[key].map((slot, i) => (
                    <div key={i} className="settings__slot-row">
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateSlot(key, i, 'start', e.target.value)}
                        className="settings__slot-input"
                      />
                      <span className="settings__slot-sep">to</span>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateSlot(key, i, 'end', e.target.value)}
                        className="settings__slot-input"
                      />
                      <button onClick={() => removeSlot(key, i)} className="settings__slot-remove">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving || !isDirty}
        className="settings__save"
      >
        <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  )
}