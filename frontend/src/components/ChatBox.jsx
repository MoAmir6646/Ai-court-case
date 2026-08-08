// import { useState, useEffect, useRef } from 'react'
// import { Send, Paperclip } from 'lucide-react'
// import { format } from 'date-fns'
// import './ChatBox.css'

// export default function ChatBox({ messages, onSend, currentUserId }) {
//   const [text, setText] = useState('')
//   const bottomRef = useRef(null)

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [messages])

//   const handleSend = () => {
//     if (!text.trim()) return
//     onSend(text)
//     setText('')
//   }

//   return (
//     <div className="chatbox">
//       <div className="chatbox__messages">
//         {messages.map((msg) => {
//           const isMe = msg.senderId === currentUserId || msg.senderId?._id === currentUserId
//           return (
//             <div key={msg._id} className={`chatbox__row ${isMe ? 'chatbox__row--me' : ''}`}>
//               <div className={`chatbox__bubble ${isMe ? 'chatbox__bubble--me' : ''}`}>
//                 <p className="chatbox__text">{msg.content}</p>
//                 <span className="chatbox__time">
//                   {format(new Date(msg.createdAt), 'hh:mm a')}
//                 </span>
//               </div>
//             </div>
//           )
//         })}
//         <div ref={bottomRef} />
//       </div>

//       <div className="chatbox__input-bar">
//         <button className="chatbox__attach-btn" type="button">
//           <Paperclip size={18} />
//         </button>
//         <input
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           onKeyDown={(e) => e.key === 'Enter' && handleSend()}
//           placeholder="Type a message…"
//           className="chatbox__input"
//         />
//         <button onClick={handleSend} className="chatbox__send-btn" type="button">
//           <Send size={16} />
//         </button>
//       </div>
//     </div>
//   )
// }

import { useState, useEffect, useRef } from 'react'
import { Send, Paperclip } from 'lucide-react'
import { format } from 'date-fns'
import './ChatBox.css'

export default function ChatBox({ messages, onSend, currentUserId }) {
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="chatbox">
      <div className="chatbox__messages">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUserId || msg.senderId?._id === currentUserId
          return (
            <div key={msg._id} className={`chatbox__row ${isMe ? 'chatbox__row--me' : ''}`}>
              <div className={`chatbox__bubble ${isMe ? 'chatbox__bubble--me' : ''}`}>
                <p className="chatbox__text">{msg.content}</p>
                <span className="chatbox__time">
                  {format(new Date(msg.createdAt), 'hh:mm a')}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <div className="chatbox__input-bar">
        <button className="chatbox__attach-btn" type="button">
          <Paperclip size={18} />
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message…"
          className="chatbox__input"
        />
        <button onClick={handleSend} className="chatbox__send-btn" type="button">
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}