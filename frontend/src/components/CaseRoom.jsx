import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { Phone, Video, Eye } from "lucide-react";
import { toast } from "react-toastify";
import "./CaseRoom.css";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function CaseRoom({ caseId, token, currentUserId, receiverId, isLawyerViewer }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [peerOnline, setPeerOnline] = useState(false);
  const [requestingCall, setRequestingCall] = useState(false);

  // 🔥 NEW: real-time "lawyer is viewing this case" state — only relevant for the client
  const [lawyerViewing, setLawyerViewing] = useState(null); // null | lawyerName string

  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_case", { caseId });

      // 🔥 NEW: agar ye lawyer ka session hai, batao ki wo abhi case dekh raha hai
      if (isLawyerViewer) {
        socket.emit("view_case", { caseId });
      }
    });

    socket.on("chat_history", (history) => setMessages(history));
    socket.on("new_case_message", (msg) => setMessages((prev) => [...prev, msg]));
    socket.on("error_message", (msg) => alert(msg));

    socket.on("peer_joined", () => setPeerOnline(true));
    socket.on("peer_left", () => setPeerOnline(false));

    // 🔥 NEW: dusri party ki call request ka real-time toast
    socket.on("call_request_received", (data) => {
      toast.info(`📞 ${data.fromName} chahte hain ${data.callType === 'video' ? 'video' : 'voice'} call — email check karein`, { autoClose: 8000 });
    });

    // 🔥 NEW: client ke liye — lawyer viewing indicator
    socket.on("lawyer_viewing_case", (data) => {
      if (data.caseId === caseId) {
        setLawyerViewing(data.lawyerName);
      }
    });
    socket.on("lawyer_stopped_viewing_case", (data) => {
      if (data.caseId === caseId) {
        setLawyerViewing(null);
      }
    });

    return () => {
      // 🔥 NEW: lawyer page chhodte waqt client ko batao ki dekhna band kar diya
      if (isLawyerViewer) {
        socket.emit("leave_case_view", { caseId });
      }
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);

  const sendMessage = () => {
    if (!text.trim()) return;
    socketRef.current.emit("send_case_message", { caseId, receiverId, text });
    setText("");
  };

  // 🔥 NEW: call/video request bhejta hai — email trigger karta hai backend se
  const requestCall = async (callType) => {
    setRequestingCall(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/cases/${caseId}/request-call`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ callType }),
      });
      if (!res.ok) throw new Error();
      toast.success(`${callType === 'video' ? 'Video' : 'Voice'} call request bhej diya — email notification gaya`);
    } catch {
      toast.error("Request bhejne mein error aaya");
    } finally {
      setRequestingCall(false);
    }
  };

  return (
    <div className="case-room">
      <div className="case-room__chat-panel">
        <div className="case-room__chat-header">
          <div className="case-room__header-left">
            <h3 className="case-room__panel-title">Chat</h3>
            <span className={`case-room__status ${peerOnline ? "case-room__status--online" : "case-room__status--offline"}`}>
              <span className="case-room__status-dot" />
              {peerOnline ? "Online" : "Offline"}
            </span>
          </div>
          <div className="case-room__header-actions">
            <button
              className="case-room__icon-btn"
              onClick={() => requestCall("voice")}
              disabled={requestingCall}
              title="Request voice call"
            >
              <Phone size={17} />
            </button>
            <button
              className="case-room__icon-btn"
              onClick={() => requestCall("video")}
              disabled={requestingCall}
              title="Request video call"
            >
              <Video size={18} />
            </button>
          </div>
        </div>

        {/* 🔥 NEW: sirf client ko dikhega, jab lawyer abhi case dekh raha ho */}
        {!isLawyerViewer && lawyerViewing && (
          <div className="case-room__viewing-indicator">
            <Eye size={14} />
            <span>{lawyerViewing} abhi is case ko dekh rahe hain</span>
          </div>
        )}

        <div className="case-room__messages">
          {messages.map((m) => {
            const senderId = typeof m.senderId === "object" ? m.senderId?._id : m.senderId;
            const senderName = typeof m.senderId === "object" ? m.senderId?.name : "";
            const isOwn = senderId === currentUserId;
            return (
              <div
                key={m._id}
                className={`case-room__message-row ${isOwn ? "case-room__message-row--own" : ""}`}
              >
                {!isOwn && senderName && (
                  <div className="case-room__message-sender">{senderName}</div>
                )}
                <span className={`case-room__bubble ${isOwn ? "case-room__bubble--own" : ""}`}>
                  {m.content}
                </span>
              </div>
            );
          })}
        </div>

        <div className="case-room__input-row">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message…"
            className="case-room__input"
          />
          <button onClick={sendMessage} className="case-room__send-btn">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}