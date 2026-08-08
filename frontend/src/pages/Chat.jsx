// import { useEffect, useState } from 'react'
// import { useParams } from 'react-router-dom'
// import api from '../services/api'
// import { useAuth } from '../hooks/useAuth'
// import { useSocket } from '../hooks/useSocket'
// import ChatBox from '../components/ChatBox'

// export default function Chat() {
//   const { consultationId } = useParams()
//   const { user } = useAuth()
//   const socketRef = useSocket()
//   const [messages, setMessages] = useState([])

//   useEffect(() => {
//     api.get(`/messages/consultation/${consultationId}`).then(res => setMessages(res.data.data.messages))

//     const socket = socketRef.current
//     socket?.emit('join_consultation', consultationId)
//     socket?.on('new_message', (data) => setMessages(prev => [...prev, data.message]))
//     return () => socket?.off('new_message')
//   }, [consultationId])

//   const handleSend = async (content) => {
//     const res = await api.post('/messages', { consultationId, content })
//     setMessages(prev => [...prev, res.data.data.message])
//   }

//   return (
//     <div className="max-w-3xl mx-auto px-6 py-12">
//       <h1 className="font-display text-2xl mb-6">Consultation chat</h1>
//       <ChatBox messages={messages} onSend={handleSend} currentUserId={user?.id} />
//     </div>
//   )
// }

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useSocket } from '../hooks/useSocket'
import ChatBox from '../components/ChatBox'

export default function Chat() {
  const { consultationId } = useParams()
  const { user } = useAuth()
  const socketRef = useSocket()
  const [messages, setMessages] = useState([])

  useEffect(() => {
    api.get(`/messages/consultation/${consultationId}`).then(res => setMessages(res.data.data.messages))

    const socket = socketRef.current
    socket?.emit('join_consultation', consultationId)
    socket?.on('new_message', (data) => setMessages(prev => [...prev, data.message]))
    return () => socket?.off('new_message')
  }, [consultationId])

  const handleSend = async (content) => {
    const res = await api.post('/messages', { consultationId, content })
    setMessages(prev => [...prev, res.data.data.message])
  }

  return (
    <div className="chat-page">
      <style>{`
        .chat-page {
          --cp-title: #f8f4ec;

          max-width: 720px;
          margin: 0 auto;
          padding: 48px 24px;
        }

        .chat-page__title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 1.6rem;
          font-weight: 600;
          color: var(--cp-title);
          margin: 0 0 24px;
        }

        @media (max-width: 560px) {
          .chat-page {
            padding: 32px 16px;
          }
        }
      `}</style>

      <h1 className="chat-page__title">Consultation chat</h1>
      <ChatBox messages={messages} onSend={handleSend} currentUserId={user?.id} />
    </div>
  )
}