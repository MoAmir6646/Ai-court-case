
import { useEffect, useState, useMemo } from "react";
import { toast } from "react-toastify";
import { lawyerService } from "../services/lawyerService";
import CaseCard from "../components/CaseCard";
import { Link } from "react-router-dom";
import { Sparkles, Bell, IndianRupee, Star } from "lucide-react";
import { useSocket } from "../hooks/useSocket";
import { consultationService } from "../services/CaseService";
import "./LawyerDashboard.css";

export default function LawyerDashboard() {
  const [cases, setCases] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const socketRef = useSocket();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  
  const load = () =>
    lawyerService
      .getMyCases()
      .then((res) => setCases(res.data.data.cases))
      .finally(() => setLoading(false));

  const loadConsultations = () =>
    consultationService
      .getMyConsultations()
      .then((res) => setConsultations(res.data.data.consultations));

  const loadReviews = () =>
    consultationService.getLawyerReviews().then((res) => {
      setReviews(res.data.data.reviews);
      setAvgRating(res.data.data.averageRating);
      setTotalReviews(res.data.data.totalReviews);
    });
  useEffect(() => {
    load();
    loadConsultations();
    loadReviews();
  }, []);

  // Real-time listener — naya case request aate hi turant list refresh + toast dikhao
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewCase = (data) => {
      toast.info(`🔔 Naya case request: ${data.title}`, { autoClose: 6000 });
      load();
    };

    socket.on("new_case_request", handleNewCase);
    return () => socket.off("new_case_request", handleNewCase);
  }, [socketRef.current]);

  // Real-time listener — naya consultation booking (payment ke saath) aate hi refresh + toast
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewConsultation = (data) => {
      toast.info(`💰 Naya consultation booking! ${data.message || ""}`, {
        autoClose: 6000,
      });
      loadConsultations();
    };

    socket.on("new_consultation", handleNewConsultation);
    return () => socket.off("new_consultation", handleNewConsultation);
  }, [socketRef.current]);

  const handleAccept = async (caseId) => {
    try {
      await lawyerService.acceptCase(caseId);
      toast.success("Case accepted");
      load();
    } catch {
      toast.error("Failed to accept case");
    }
  };

  const handleAcceptConsultation = async (consultationId) => {
    try {
      await consultationService.accept(consultationId);
      toast.success("Consultation accepted");
      loadConsultations();
    } catch {
      toast.error("Consultation accept nahi ho paya");
    }
  };

  const handleRejectConsultation = async (consultationId) => {
    try {
      await consultationService.reject(consultationId, "Not available");
      toast.success("Consultation rejected. Refund initiated.");
      loadConsultations();
    } catch {
      toast.error("Consultation reject nahi ho paya");
    }
  };

  const pending = cases.filter((c) => c.status === "lawyer_assigned");
  const active = cases.filter((c) => c.status === "in_progress");
  const pendingConsultations = consultations.filter(
    (c) => c.status === "pending",
  );

  // 🔥 NEW: Real-time listener — naya chat message aaye toh notify karo
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewMessage = (data) => {
      toast.info(`💬 ${data.from}: ${data.preview}`, { autoClose: 6000 });
    };

    socket.on("new_message_notification", handleNewMessage);
    return () => socket.off("new_message_notification", handleNewMessage);
  }, [socketRef.current]);

  return (
    <div className="lawyer-dashboard">
      <div className="lawyer-dashboard__header">
        <h1 className="lawyer-dashboard__title">Your case docket</h1>
        <Link to="/lawyer/research" className="lawyer-dashboard__research-btn">
          <Sparkles size={14} /> Ask AI Research
        </Link>
      </div>

      <div className="lawyer-dashboard__stats-grid">
        {[
          { label: "Pending requests", value: pending.length },
          { label: "Active cases", value: active.length },
          { label: "Total cases", value: cases.length },
          {
            label: "Pending consultations",
            value: pendingConsultations.length,
          },
        ].map((stat, i) => (
          <div key={i} className="lawyer-dashboard__stat-card">
            <p className="lawyer-dashboard__stat-value">
              {stat.value}
            </p>
            <p className="lawyer-dashboard__stat-label">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* 🔥 NEW: Consultation booking requests (payment ke saath) */}
      {pendingConsultations.length > 0 && (
        <div className="lawyer-dashboard__block">
          <div className="lawyer-dashboard__block-header">
            <IndianRupee size={16} className="lawyer-dashboard__block-icon" />
            <h2 className="lawyer-dashboard__block-title">Consultation requests</h2>
          </div>
          <div className="lawyer-dashboard__grid-2">
            {pendingConsultations.map((c) => (
              <div key={c._id} className="lawyer-dashboard__req-card">
                <div className="lawyer-dashboard__req-top">
                  <span className="lawyer-dashboard__req-type">
                    {c.type?.replace("_", " ")}
                  </span>
                  <span
                    className={`lawyer-dashboard__pay-status ${
                      c.paymentStatus === "paid"
                        ? "lawyer-dashboard__pay-status--paid"
                        : "lawyer-dashboard__pay-status--pending"
                    }`}
                  >
                    {c.paymentStatus === "paid"
                      ? "✅ Paid"
                      : "⏳ Payment pending"}
                  </span>
                </div>
                <h3 className="lawyer-dashboard__req-name">
                  {c.userId?.name || "Client"}
                </h3>
                <p className="lawyer-dashboard__req-case-title">
                  {c.caseId?.title}
                </p>
                <p className="lawyer-dashboard__req-meta">
                  <IndianRupee size={13} /> {c.totalAmount}
                  {" · "}
                  {new Date(c.scheduledAt).toLocaleString("en-IN")}
                </p>
                <div className="lawyer-dashboard__req-actions">
                  <button
                    onClick={() => handleAcceptConsultation(c._id)}
                    className="lawyer-dashboard__accept-btn"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRejectConsultation(c._id)}
                    className="lawyer-dashboard__reject-btn"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pending.length > 0 && (
        <div className="lawyer-dashboard__block">
          <div className="lawyer-dashboard__block-header">
            <Bell size={16} className="lawyer-dashboard__block-icon" />
            <h2 className="lawyer-dashboard__block-title">New requests</h2>
          </div>
          <div className="lawyer-dashboard__grid-2">
            {pending.map((c) => (
              <div key={c._id} className="lawyer-dashboard__req-card">
                <span className="lawyer-dashboard__docket">
                  {c.caseNumber}
                </span>
                <h3 className="lawyer-dashboard__req-name">{c.title}</h3>
                <p className="lawyer-dashboard__req-desc">
                  {c.description}
                </p>
                <button
                  onClick={() => handleAccept(c._id)}
                  className="lawyer-dashboard__accept-btn"
                >
                  Accept case
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🔥 NEW: My Reviews section */}
      <div className="lawyer-dashboard__block">
        <div className="lawyer-dashboard__reviews-header">
          <div className="lawyer-dashboard__block-header-inline">
            <Star size={16} className="lawyer-dashboard__block-icon" />
            <h2 className="lawyer-dashboard__block-title">My Reviews</h2>
          </div>
          <div className="lawyer-dashboard__rating-summary">
            <Star size={16} className="lawyer-dashboard__rating-star" />
            <span className="lawyer-dashboard__rating-value">{avgRating.toFixed(1)}</span>
            <span className="lawyer-dashboard__rating-count">
              ({totalReviews} reviews)
            </span>
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="lawyer-dashboard__empty-text">
            Abhi koi review nahi mila hai.
          </p>
        ) : (
          <div className="lawyer-dashboard__reviews-list">
            {reviews.map((r) => (
              <div key={r._id} className="lawyer-dashboard__review-card">
                <div className="lawyer-dashboard__review-top">
                  <p className="lawyer-dashboard__review-name">
                    {r.userId?.name || "Client"}
                  </p>
                  <div className="lawyer-dashboard__review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={`lawyer-dashboard__star ${
                          star <= r.rating.score ? "lawyer-dashboard__star--filled" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="lawyer-dashboard__review-case">
                  {r.caseId?.title}
                </p>
                {r.rating.review && (
                  <p className="lawyer-dashboard__review-text">
                    {r.rating.review}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <h2 className="lawyer-dashboard__all-cases-title">All cases</h2>
      {loading ? (
        <p className="lawyer-dashboard__loading-text">Loading…</p>
      ) : (
        <div className="lawyer-dashboard__grid-3">
          {cases.map((c) => (
            <CaseCard key={c._id} caseItem={c} />
          ))}
        </div>
      )}
    </div>
  );
}