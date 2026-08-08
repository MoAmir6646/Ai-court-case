  // import { useState } from 'react'
  // import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
  // import { toast } from 'react-toastify'
  // import { Calendar, IndianRupee } from 'lucide-react'
  // import { caseService } from '../services/caseService'
  // import { paymentService } from '../services/paymentService'
  // import { useAuth } from '../hooks/useAuth'

  // export default function BookConsultation() {
  //   const { caseId } = useParams()
  //   const [searchParams] = useSearchParams()
  //   const lawyerId = searchParams.get('lawyerId')
  //   const fee = parseInt(searchParams.get('fee') || '500')
  //   const navigate = useNavigate()
  //   const { user } = useAuth()

  //   const [scheduledAt, setScheduledAt] = useState('')
  //   const [type, setType] = useState('video_call')
  //   const [loading, setLoading] = useState(false)

  //   const handleBookAndPay = async () => {
  //     if (!scheduledAt) {
  //       toast.error('Consultation date/time select karein')
  //       return
  //     }

  //     setLoading(true)
  //     try {
  //       // Step 1: Consultation create karo (status: pending)
  //       const consultRes = await caseService.bookConsultation({
  //         caseId,
  //         lawyerId,
  //         type,
  //         scheduledAt
  //       })
  //       const consultation = consultRes.data.data.consultation
  //       const order = consultRes.data.data.paymentOrder

  //       // Step 2: Razorpay checkout kholo
  //       const options = {
  //         key: import.meta.env.VITE_RAZORPAY_KEY_ID,
  //         amount: order.amount,
  //         currency: order.currency,
  //         name: 'Nyaya Sahayak',
  //         description: 'Legal Consultation Fee',
  //         order_id: order.id,
  //         handler: async (response) => {
  //           try {
  //             await paymentService.verify({
  //               orderId: response.razorpay_order_id,
  //               paymentId: response.razorpay_payment_id,
  //               signature: response.razorpay_signature,
  //               consultationId: consultation._id
  //             })
  //             toast.success('Payment successful! Consultation booked.')
  //             navigate(`/cases/${caseId}`)
  //           } catch (err) {
  //             toast.error('Payment verify nahi ho paya')
  //           }
  //         },
  //         prefill: {
  //           name: user?.name,
  //           email: user?.email
  //         },
  //         theme: { color: '#16233D' }
  //       }

  //       const razorpay = new window.Razorpay(options)
  //       razorpay.open()
  //     } catch (err) {
  //       toast.error(err.response?.data?.message || 'Booking fail ho gayi')
  //     } finally {
  //       setLoading(false)
  //     }
  //   }

  //   return (
  //     <div className="max-w-lg mx-auto px-6 py-12">
  //       <h1 className="font-display text-2xl mb-6">Book Consultation</h1>

  //       <div className="surface p-6 space-y-4">
  //         <div>
  //           <label className="label-field">Consultation Type</label>
  //           <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
  //             <option value="video_call">Video Call</option>
  //             <option value="voice_call">Voice Call</option>
  //             <option value="chat">Chat Only</option>
  //           </select>
  //         </div>

  //         <div>
  //           <label className="label-field">Date & Time</label>
  //           <input
  //             type="datetime-local"
  //             className="input-field"
  //             value={scheduledAt}
  //             onChange={(e) => setScheduledAt(e.target.value)}
  //           />
  //         </div>

  //         <div className="flex items-center justify-between p-4 bg-[var(--color-navy-50)] rounded-md">
  //           <span className="text-sm text-[var(--color-slate)]">Consultation Fee</span>
  //           <span className="text-lg font-semibold flex items-center gap-1">
  //             <IndianRupee size={16} /> {fee}
  //           </span>
  //         </div>

  //         <button onClick={handleBookAndPay} disabled={loading} className="btn-brass w-full">
  //           {loading ? 'Processing…' : 'Pay & Book Consultation'}
  //         </button>
  //       </div>
  //     </div>
  //   )
  // }

  import { useState } from 'react'
  import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
  import { toast } from 'react-toastify'
  import { Calendar, IndianRupee } from 'lucide-react'
  import { caseService } from '../services/caseService'
  import { paymentService } from '../services/paymentService'
  import { useAuth } from '../hooks/useAuth'
  import './BookConsultation.css'

  export default function BookConsultation() {
    const { caseId } = useParams()
    const [searchParams] = useSearchParams()
    const lawyerId = searchParams.get('lawyerId')
    const fee = parseInt(searchParams.get('fee') || '500')
    const navigate = useNavigate()
    const { user } = useAuth()

    const [scheduledAt, setScheduledAt] = useState('')
    const [type, setType] = useState('video_call')
    const [loading, setLoading] = useState(false)

    const handleBookAndPay = async () => {
      if (!scheduledAt) {
        toast.error('Consultation date/time select karein')
        return
      }

      setLoading(true)
      try {
        // Step 1: Consultation create karo (status: pending)
        const consultRes = await caseService.bookConsultation({
          caseId,
          lawyerId,
          type,
          scheduledAt
        })
        const consultation = consultRes.data.data.consultation
        const order = consultRes.data.data.paymentOrder

        // Step 2: Razorpay checkout kholo
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: order.amount,
          currency: order.currency,
          name: 'Nyaya Sahayak',
          description: 'Legal Consultation Fee',
          order_id: order.id,
          handler: async (response) => {
            try {
              await paymentService.verify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                consultationId: consultation._id
              })
              toast.success('Payment successful! Consultation booked.')
              navigate(`/cases/${caseId}`)
            } catch (err) {
              toast.error('Payment verify nahi ho paya')
            }
          },
          prefill: {
            name: user?.name,
            email: user?.email
          },
          theme: { color: '#D4A95A' }
        }

        const razorpay = new window.Razorpay(options)
        razorpay.open()
      } catch (err) {
        toast.error(err.response?.data?.message || 'Booking fail ho gayi')
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="book-consultation">
        <h1 className="book-consultation__title">Book Consultation</h1>

        <div className="book-consultation__card">
          <div className="book-consultation__field">
            <label className="book-consultation__label">Consultation Type</label>
            <select
              className="book-consultation__select"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="video_call">Video Call</option>
              <option value="voice_call">Voice Call</option>
              <option value="chat">Chat Only</option>
            </select>
          </div>

          <div className="book-consultation__field">
            <label className="book-consultation__label">
              <Calendar size={13} /> Date & Time
            </label>
            <input
              type="datetime-local"
              className="book-consultation__input"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>

          <div className="book-consultation__fee-row">
            <span className="book-consultation__fee-label">Consultation Fee</span>
            <span className="book-consultation__fee-value">
              <IndianRupee size={16} /> {fee}
            </span>
          </div>

          <button
            onClick={handleBookAndPay}
            disabled={loading}
            className="book-consultation__submit"
          >
            {loading ? 'Processing…' : 'Pay & Book Consultation'}
          </button>
        </div>
      </div>
    )
  }