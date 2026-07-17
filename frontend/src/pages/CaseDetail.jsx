import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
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
} from "lucide-react";
import { caseService } from "../services/caseService";
import StatusBadge from "../components/StatusBadge";
import LawyerCard from "../components/LawyerCard";
import AILoader from "../components/AILoader";
import IPCReferenceCard from "../components/IPCReferenceCard";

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

export default function CaseDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [matches, setMatches] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summarizingDoc, setSummarizingDoc] = useState(null);

  const [translating, setTranslating] = useState(false);
  const [translated, setTranslated] = useState(null);
  const [targetLang, setTargetLang] = useState("hi");

  const [searched, setSearched] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const inputRef = useRef(null);

  const load = () =>
    caseService.getById(id).then((res) => setData(res.data.data));

  useEffect(() => {
    load();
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
  setSelecting(true)
  try {
    await caseService.selectLawyer(id, lawyerId)
    toast.success('Lawyer selected! Request bhej diya gaya hai.')
    await load()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Lawyer select nahi ho paya')
  } finally {
    setSelecting(false)
  }
}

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

  const formatSize = (bytes) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  if (!data)
    return (
      <div className="max-w-5xl mx-auto px-6 py-12">
        <AILoader label="Loading case…" />
      </div>
    );

  const { case: c, documents, aiAnalysis } = data;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-start justify-between mb-2">
        <span className="docket-stamp">{c.caseNumber}</span>
        <StatusBadge status={c.status} />
      </div>

      {/* Title/description — translate ho to translated version dikhao */}
      <h1 className="font-display text-3xl mt-3 mb-2">
        {translated?.title || c.title}
      </h1>
      <p className="text-[var(--color-slate)] mb-4">
        {translated?.description || c.description}
      </p>

      {/* Translate control */}
      <div className="flex items-center gap-2 mb-8">
        <Languages size={15} className="text-[var(--color-slate)]" />
        <select
          value={targetLang}
          onChange={(e) => {
            setTargetLang(e.target.value);
            setTranslated(null);
          }}
          className="input-field !py-1.5 !w-auto !text-xs"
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
          className="btn-outline !py-1.5 !px-3 !text-xs"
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
            className="btn-ghost !py-1.5 !px-3 !text-xs"
          >
            Show original
          </button>
        )}
      </div>
      <IPCReferenceCard text={`${c.title} ${c.description}`} />
      {/* Documents section */}
      <div className="surface p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText size={17} className="text-[var(--color-navy)]" />
            <h3 className="font-display text-lg">
              Documents ({documents?.length || 0})
            </h3>
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="btn-outline !py-2 !px-3 !text-xs"
          >
            <Plus size={14} /> {uploading ? "Uploading…" : "Add documents"}
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => handleAddDocuments(e.target.files)}
          />
        </div>

        {!documents || documents.length === 0 ? (
          <p className="text-sm text-[var(--color-slate-light)]">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc._id}
                className="p-3 bg-[var(--color-paper)] rounded-md"
              >
                <div className="flex items-center gap-3">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-70"
                  >
                    {doc.mimeType?.startsWith("image/") ? (
                      <Image
                        size={16}
                        className="text-[var(--color-navy)] shrink-0"
                      />
                    ) : (
                      <FileText
                        size={16}
                        className="text-[var(--color-navy)] shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate">{doc.originalName}</p>
                      <p className="text-[11px] text-[var(--color-slate-light)] capitalize">
                        {doc.documentType?.replace("_", " ")} ·{" "}
                        {formatSize(doc.size)}
                      </p>
                    </div>
                  </a>
                  <Download
                    size={14}
                    className="text-[var(--color-slate-light)] shrink-0"
                  />
                  {doc.mimeType === "application/pdf" &&
                    !doc.aiAnalysis?.summary && (
                      <button
                        onClick={() => handleSummarizeDoc(doc._id)}
                        disabled={summarizingDoc === doc._id}
                        className="btn-ghost !py-1 !px-2 !text-xs shrink-0"
                      >
                        <FileSearch size={13} />{" "}
                        {summarizingDoc === doc._id ? "…" : "Summarize"}
                      </button>
                    )}
                </div>
                {doc.aiAnalysis?.summary && (
                  <div className="mt-2.5 pt-2.5 border-t border-[var(--color-border)] flex items-start gap-2">
                    <Sparkles
                      size={12}
                      className="text-[var(--color-brass)] mt-0.5 shrink-0"
                    />
                    <p className="text-xs text-[var(--color-ink)] leading-relaxed">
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
        <div className="surface p-8 text-center mb-8">
          <Sparkles
            size={26}
            className="mx-auto text-[var(--color-brass)] mb-3"
          />
          <h3 className="font-display text-lg mb-2">Run AI analysis</h3>
          <p className="text-sm text-[var(--color-slate)] mb-5">
            Get a plain-language summary, relevant laws, and a legal news
            briefing.
          </p>
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="btn-brass"
          >
            {analyzing ? "Analyzing…" : "Analyze this case"}
          </button>
          {analyzing && <AILoader label="Reading through relevant law…" />}
        </div>
      ) : (
        <div className="surface p-6 mb-8 space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles size={17} className="text-[var(--color-brass)]" />
            <h3 className="font-display text-lg">AI Case Summary</h3>
          </div>
          <p className="text-sm text-[var(--color-ink)] leading-relaxed">
            {translated?.summary || aiAnalysis.output?.summary}
          </p>

          {aiAnalysis.output?.relevantLaws?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ScrollText size={15} className="text-[var(--color-slate)]" />
                <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-slate)]">
                  Relevant Law
                </h4>
              </div>
              <div className="space-y-2">
                {aiAnalysis.output.relevantLaws.map((law, i) => (
                  <div
                    key={i}
                    className="p-3 bg-[var(--color-navy-50)] rounded-md"
                  >
                    <p className="text-sm font-semibold">
                      {law.act} — {law.section}
                    </p>
                    <p className="text-xs text-[var(--color-slate)] mt-0.5">
                      {law.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aiAnalysis.output?.riskAssessment && (
            <div className="flex items-center gap-4 p-4 bg-[var(--color-paper)] rounded-md">
              <div className="text-2xl font-display text-[var(--color-navy)]">
                {aiAnalysis.output.riskAssessment.score}%
              </div>
              <p className="text-xs text-[var(--color-slate)]">
                {aiAnalysis.output.riskAssessment.recommendation}
              </p>
            </div>
          )}

          {aiAnalysis.output?.relatedNews?.briefing && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Newspaper size={15} className="text-[var(--color-slate)]" />
                <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-slate)]">
                  Legal Landscape Briefing
                </h4>
              </div>
              <div className="p-4 bg-[var(--color-navy-50)] rounded-md mb-3">
                <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                  {aiAnalysis.output.relatedNews.briefing}
                </p>
              </div>
              {aiAnalysis.output.relatedNews.articles?.length > 0 && (
                <details>
                  <summary className="text-xs font-medium text-[var(--color-navy)] cursor-pointer">
                    Source articles (
                    {aiAnalysis.output.relatedNews.articles.length})
                  </summary>
                  <div className="mt-2 space-y-2">
                    {aiAnalysis.output.relatedNews.articles.map((news, i) => (
                      <a
                        key={i}
                        href={news.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block p-2.5 bg-[var(--color-paper)] rounded-md hover:bg-[var(--color-navy-50)] transition-colors"
                      >
                        <p className="text-sm text-[var(--color-ink)] line-clamp-1">
                          {news.title}
                        </p>
                        <p className="text-[11px] text-[var(--color-slate-light)] mt-0.5">
                          {news.source}
                        </p>
                      </a>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}

          <div className="p-3 bg-[var(--color-crimson)]/5 border border-[var(--color-crimson)]/20 rounded-md">
            <p className="text-xs text-[var(--color-crimson)]">
              ⚠️ Ye AI-generated draft hai. Citations aur legal sections verify
              karna zaroori hai — final decision se pehle apne lawyer se confirm
              karein.
            </p>
          </div>
        </div>
      )}
      <div className="surface p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Scale size={17} className="text-[var(--color-navy)]" />
            <h3 className="font-display text-lg">Matched Advocates</h3>
          </div>
          {!searched && !c.lawyerId && (
            <button
              onClick={loadMatches}
              className="btn-outline !py-2 !px-4 !text-xs"
            >
              Find matches
            </button>
          )}
        </div>

        {c.lawyerId ? (
          <div className="flex items-center gap-2 p-3 bg-[var(--color-verified-light)] rounded-md">
            <p className="text-sm text-[var(--color-ink)]">
              Aapne ek advocate select kar liya hai. Case status:{" "}
              <strong className="capitalize">
                {c.status.replace("_", " ")}
              </strong>
            </p>
          </div>
        ) : (
          <>
            {searched && matches.length === 0 && (
              <p className="text-sm text-[var(--color-slate-light)]">
                Abhi koi verified lawyer match nahi mila is case ke
                category/location ke liye. Baad mein dobara try karein.
              </p>
            )}
            {matches.length > 0 && (
              <div className="grid md:grid-cols-2 gap-4">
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
    </div>
  );
}
