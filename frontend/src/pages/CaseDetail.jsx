import { useEffect, useState, useRef } from "react";
import CaseRoom from "../components/CaseRoom";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from '../hooks/useAuth';
import CaseProgressTracker from "../components/CaseProgressTracker";
import {
  Sparkles,
  ScrollText,
  Scale,
  FileText,
  Image,
  Plus,
  Download,
  Newspaper,
  Languages,
  FileSearch,
  Star,
} from "lucide-react";

import { caseService, consultationService } from "../services/caseService";
import StatusBadge from "../components/StatusBadge";
import LawyerCard from "../components/LawyerCard";
import AILoader from "../components/AILoader";
import IPCReferenceCard from "../components/IPCReferenceCard";
import "./CaseDetail.css";


const LANGUAGES = [
  { code: "hi", label: "हिंदी (Hindi)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "en", label: "English" },
];


// JWT payload decode
function getCurrentUserId() {
  const token = localStorage.getItem("token");

  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.id;
  } catch {
    return null;
  }
}


export default function CaseDetail() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [matches, setMatches] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summarizingDoc, setSummarizingDoc] = useState(null);

  const [withdrawing, setWithdrawing] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translated, setTranslated] = useState(null);
  const [targetLang, setTargetLang] = useState("hi");

  const [searched, setSearched] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const inputRef = useRef(null);
  const [loadError, setLoadError] = useState(null);

  const [consultation, setConsultation] = useState(null);
  const [ratingScore, setRatingScore] = useState(0);
  const [ratingHover, setRatingHover] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);

  const load = () =>
    caseService
      .getById(id)
      .then((res) => setData(res.data.data))
      .catch((err) => {
        console.error("Case load failed:", err);
        setLoadError(err.response?.data?.message || "Case load nahi ho paya");
      });

  const loadConsultation = () => {
    consultationService.getMyConsultations().then((res) => {
      const list = res.data.data.consultations || [];
      const match = list.find((c) => {
        const cid = c.caseId?._id || c.caseId;
        return cid?.toString() === id;
      });
      setConsultation(match || null);
    }).catch(() => {});
  };

  useEffect(() => {
    load();
    loadConsultation();
  }, [id]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      await caseService.analyze(id);
      toast.success("AI analysis complete");
      await load();
    } catch (err) {
      toast.error("Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const loadMatches = async () => {
    const res = await caseService.getLawyerMatches(id);
    setMatches(res.data.data.lawyers);
    setSearched(true);
  };

  const handleSelectLawyer = async (lawyerId) => {
    setSelecting(true);
    try {
      await caseService.selectLawyer(id, lawyerId);
      toast.success("Lawyer selected! Request bhej diya gaya hai.");
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lawyer select nahi ho paya");
    } finally {
      setSelecting(false);
    }
  };

  const handleAddDocuments = async (fileList) => {
    if (!fileList.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(fileList).forEach((f) => formData.append("documents", f));
      formData.append("documentType", "other");
      await caseService.uploadDocuments(id, formData);
      toast.success("Documents added");
      await load();
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSummarizeDoc = async (docId) => {
    setSummarizingDoc(docId);
    try {
      await caseService.summarizeDocument(id, docId);
      toast.success("Document summarized");
      await load();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Summarization failed — sirf PDF files support hoti hain",
      );
    } finally {
      setSummarizingDoc(null);
    }
  };

  const handleTranslate = async () => {
    setTranslating(true);
    try {
      const res = await caseService.translate(id, targetLang);
      setTranslated(res.data.data);
    } catch (err) {
      toast.error("Translation failed");
    } finally {
      setTranslating(false);
    }
  };

  const handleWithdrawCase = async () => {
    if (!window.confirm("Are you sure you want to withdraw this case? This action cannot be undone.")) {
      return;
    }
    setWithdrawing(true);
    try {
      await caseService.delete(id);
      toast.success("Case withdrawn successfully");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to withdraw case");
    } finally {
      setWithdrawing(false);
    }
  };

  const handleSubmitRating = async () => {
    if (!ratingScore) {
      toast.error("Kripya star select karein");
      return;
    }
    setSubmittingRating(true);
    try {
      await consultationService.rate(consultation._id, ratingScore, reviewText);
      toast.success("Rating submit ho gayi, dhanyawad!");
      loadConsultation();
    } catch (err) {
      toast.error(err.response?.data?.message || "Rating submit nahi ho payi");
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleCompleteConsultation = async () => {
    try {
      await consultationService.complete(consultation._id);
      toast.success("Consultation complete ho gayi");
      loadConsultation();
    } catch (err) {
      toast.error(err.response?.data?.message || "Complete nahi ho paya");
    }
  };

  const formatSize = (bytes) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  if (loadError)
    return (
      <div className="case-detail">
        <p className="case-detail__error">{loadError}</p>
      </div>
    );

  if (!data)
    return (
      <div className="case-detail">
        <AILoader label="Loading case…" />
      </div>
    );

  const { case: c, documents, aiAnalysis } = data;

  const getLawyerUserId = () => {
    if (!c.lawyerId) return null;
    if (c.lawyerId.userId) {
      return typeof c.lawyerId.userId === "object"
        ? c.lawyerId.userId._id
        : c.lawyerId.userId;
    }
    return c.lawyerId._id;
  };

  return (
    <div className="case-detail">
      <div className="case-detail__header-row">
        <span className="case-detail__docket">{c.caseNumber}</span>
        <div className="case-detail__header-actions">
          <StatusBadge status={c.status} />
          {user?.role === "user" && !["resolved", "closed"].includes(c.status) && (
            <button
              onClick={handleWithdrawCase}
              disabled={withdrawing}
              className="case-detail__withdraw-btn"
            >
              {withdrawing ? "Withdrawing…" : "Withdraw case"}
            </button>
          )}
        </div>
      </div>

      <h1 className="case-detail__title">
        {translated?.title || c.title}
      </h1>
      <p className="case-detail__description">
        {translated?.description || c.description}
      </p>

      <div className="case-detail__translate-bar">
        <Languages size={15} className="case-detail__translate-icon" />
        <select
          value={targetLang}
          onChange={(e) => {
            setTargetLang(e.target.value);
            setTranslated(null);
          }}
          className="case-detail__lang-select"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <button
          onClick={handleTranslate}
          disabled={translating}
          className="case-detail__translate-btn"
        >
          {translating
            ? "Translating…"
            : translated
              ? "Re-translate"
              : "Translate"}
        </button>
        {translated && (
          <button
            onClick={() => setTranslated(null)}
            className="case-detail__show-original-btn"
          >
            Show original
          </button>
        )}
      </div>

      <IPCReferenceCard caseDescription={`${c.title} ${c.description}`} />

      <div className="case-detail__section">
        <div className="case-detail__section-header">
          <div className="case-detail__section-title-row">
            <FileText size={17} className="case-detail__section-icon" />
            <h3 className="case-detail__section-title">
              Documents ({documents?.length || 0})
            </h3>
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="case-detail__upload-btn"
          >
            <Plus size={14} /> {uploading ? "Uploading…" : "Add documents"}
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            className="case-detail__hidden-input"
            onChange={(e) => handleAddDocuments(e.target.files)}
          />
        </div>

        {!documents || documents.length === 0 ? (
          <p className="case-detail__empty-text">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="case-detail__doc-list">
            {documents.map((doc) => (
              <div key={doc._id} className="case-detail__doc-item">
                <div className="case-detail__doc-row">
                  
                  <a href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="case-detail__doc-link"
                  >
                    {doc.mimeType?.startsWith("image/") ? (
                      <Image size={16} className="case-detail__doc-icon" />
                    ) : (
                      <FileText size={16} className="case-detail__doc-icon" />
                    )}
                    <div className="case-detail__doc-info">
                      <p className="case-detail__doc-name">{doc.originalName}</p>
                      <p className="case-detail__doc-meta">
                        {doc.documentType?.replace("_", " ")} ·{" "}
                        {formatSize(doc.size)}
                      </p>
                    </div>
                  </a>
                  <Download size={14} className="case-detail__doc-download" />
                  {doc.mimeType === "application/pdf" &&
                    !doc.aiAnalysis?.summary && (
                      <button
                        onClick={() => handleSummarizeDoc(doc._id)}
                        disabled={summarizingDoc === doc._id}
                        className="case-detail__summarize-btn"
                      >
                        <FileSearch size={13} />{" "}
                        {summarizingDoc === doc._id ? "…" : "Summarize"}
                      </button>
                    )}
                </div>
                {doc.aiAnalysis?.summary && (
                  <div className="case-detail__doc-summary">
                    <Sparkles size={12} className="case-detail__doc-summary-icon" />
                    <p className="case-detail__doc-summary-text">
                      {doc.aiAnalysis.summary}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {!aiAnalysis ? (
        <div className="case-detail__analysis-empty">
          <Sparkles size={26} className="case-detail__analysis-empty-icon" />
          <h3 className="case-detail__analysis-empty-title">Run AI analysis</h3>
          <p className="case-detail__analysis-empty-desc">
            Get a plain-language summary, relevant laws, and a legal news
            briefing.
          </p>
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="case-detail__analyze-btn"
          >
            {analyzing ? "Analyzing…" : "Analyze this case"}
          </button>
          {analyzing && <AILoader label="Reading through relevant law…" />}
        </div>
      ) : (
        <div className="case-detail__analysis">
          <div className="case-detail__analysis-header">
            <Sparkles size={17} className="case-detail__section-icon" />
            <h3 className="case-detail__section-title">AI Case Summary</h3>
          </div>
          <p className="case-detail__analysis-summary">
            {translated?.summary || aiAnalysis.output?.summary}
          </p>

          {aiAnalysis.output?.relevantLaws?.length > 0 && (
            <div className="case-detail__law-block">
              <div className="case-detail__subsection-header">
                <ScrollText size={15} className="case-detail__subsection-icon" />
                <h4 className="case-detail__subsection-title">
                  Relevant Law
                </h4>
              </div>
              <div className="case-detail__law-list">
                {aiAnalysis.output.relevantLaws.map((law, i) => (
                  <div key={i} className="case-detail__law-item">
                    <p className="case-detail__law-name">
                      {law.act} — {law.section}
                    </p>
                    <p className="case-detail__law-desc">
                      {law.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aiAnalysis.output?.riskAssessment && (
            <div className="case-detail__risk-box">
              <div className="case-detail__risk-score">
                {aiAnalysis.output.riskAssessment.score}%
              </div>
              <p className="case-detail__risk-text">
                {aiAnalysis.output.riskAssessment.recommendation}
              </p>
            </div>
          )}

          {aiAnalysis.output?.relatedNews?.briefing && (
            <div className="case-detail__news-block">
              <div className="case-detail__subsection-header">
                <Newspaper size={15} className="case-detail__subsection-icon" />
                <h4 className="case-detail__subsection-title">
                  Legal Landscape Briefing
                </h4>
              </div>
              <div className="case-detail__news-briefing">
                <p className="case-detail__news-briefing-text">
                  {aiAnalysis.output.relatedNews.briefing}
                </p>
              </div>
              {aiAnalysis.output.relatedNews.articles?.length > 0 && (
                <details className="case-detail__news-details">
                  <summary className="case-detail__news-summary">
                    Source articles (
                    {aiAnalysis.output.relatedNews.articles.length})
                  </summary>
                  <div className="case-detail__news-articles">
                    {aiAnalysis.output.relatedNews.articles.map((news, i) => (
                      
                       <a key={i}
                        href={news.url}
                        target="_blank"
                        rel="noreferrer"
                        className="case-detail__news-article"
                      >
                        <p className="case-detail__news-article-title">
                          {news.title}
                        </p>
                        <p className="case-detail__news-article-source">
                          {news.source}
                        </p>
                      </a>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}

          <div className="case-detail__disclaimer">
            <p className="case-detail__disclaimer-text">
              ⚠️ Ye AI-generated draft hai. Citations aur legal sections verify
              karna zaroori hai — final decision se pehle apne lawyer se confirm
              karein.
            </p>
          </div>
        </div>
      )}

      <div className="case-detail__section">
        <div className="case-detail__advocates-header">
          <div className="case-detail__section-title-row">
            <Scale size={17} className="case-detail__section-icon" />
            <h3 className="case-detail__section-title">Matched Advocates</h3>
          </div>
          {!searched && !c.lawyerId && (
            <button onClick={loadMatches} className="case-detail__find-btn">
              Find matches
            </button>
          )}
        </div>

        {c.lawyerId ? (
          <div className="case-detail__selected-wrap">
            <div className="case-detail__selected-box">
              <p className="case-detail__selected-text">
                Aapne ek advocate select kar liya hai. Case status:{" "}
                <strong className="case-detail__selected-status">
                  {c.status.replace("_", " ")}
                </strong>
              </p>
              {["lawyer_assigned", "in_progress"].includes(c.status) && user?.role === "user" && (
                <Link
                  to={`/cases/${id}/book?lawyerId=${c.lawyerId._id}&fee=${c.lawyerId.consultationFee}`}
                  className="case-detail__book-btn"
                >
                  Book Consultation
                </Link>
              )}
            </div>

           <CaseRoom
              caseId={c._id}
              token={localStorage.getItem("token")}
              currentUserId={getCurrentUserId()}
              receiverId={getLawyerUserId()}
              isLawyerViewer={user?.role === "lawyer"}
            />
          </div>
        ) : (
          <>
            {searched && matches.length === 0 && (
              <div className="case-detail__no-matches">
                <p className="case-detail__no-matches-text">
                  Abhi koi lawyer aapke case ki specific category/location ke liye match nahi mila.
                  Agar aapka case urgent hai, aap neeche se koi bhi verified lawyer manually select kar sakte hain.
                </p>
                <Link to="/lawyers" className="case-detail__browse-btn">
                  Saare verified lawyers dekhein
                </Link>
              </div>
            )}
            {matches.length > 0 && (
              <div className="case-detail__matches-grid">
                {matches.map((l) => (
                  <LawyerCard
                    key={l._id}
                    lawyer={l}
                    onSelect={handleSelectLawyer}
                    selecting={selecting}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {user?.role === "user" && consultation && ["confirmed", "in_progress"].includes(consultation.status) && (
        <div className="case-detail__consult-complete">
          <div>
            <p className="case-detail__consult-status">Consultation status: {consultation.status}</p>
            <p className="case-detail__consult-hint">
              Consultation ho jaane ke baad "Mark as Complete" click karein.
            </p>
          </div>
          <button onClick={handleCompleteConsultation} className="case-detail__complete-btn">
            Mark as Complete
          </button>
        </div>
      )}

      {user?.role === "user" && consultation?.status === "completed" && (
        <div className="case-detail__rating-section">
          <h3 className="case-detail__rating-title">
            {consultation.rating?.score ? "Aapki Rating" : "Consultation ko rate karein"}
          </h3>

          {consultation.rating?.score ? (
            <div>
              <div className="case-detail__stars-display">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={22}
                    className={`case-detail__star ${star <= consultation.rating.score ? "case-detail__star--filled" : ""}`}
                  />
                ))}
              </div>
              {consultation.rating.review && (
                <p className="case-detail__review-display">{consultation.rating.review}</p>
              )}
            </div>
          ) : (
            <div>
              <div className="case-detail__stars-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRatingScore(star)}
                    onMouseEnter={() => setRatingHover(star)}
                    onMouseLeave={() => setRatingHover(0)}
                    className="case-detail__star-btn"
                    type="button"
                  >
                    <Star
                      size={28}
                      className={`case-detail__star ${
                        star <= (ratingHover || ratingScore) ? "case-detail__star--filled" : ""
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Apna experience likhein (optional)…"
                className="case-detail__review-textarea"
                rows={3}
              />
              <button
                onClick={handleSubmitRating}
                disabled={submittingRating}
                className="case-detail__submit-rating-btn"
              >
                {submittingRating ? "Submitting…" : "Rating submit karein"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}  