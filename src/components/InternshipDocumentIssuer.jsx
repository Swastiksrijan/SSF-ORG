import { useState } from "react";
import { FaCheckCircle, FaIdCard, FaClipboardList, FaCertificate, FaFileSignature, FaUndo } from "react-icons/fa";
import { ENDPOINTS } from "../config/api";

const TOKEN_KEY = "ssf_admin_token";

// The four documents an intern can hold. Nothing is visible in the intern's own
// login until the office issues it here, and withdrawing takes it back.
const DOCS = [
  { key: "id", field: "internId", issuedAt: "idCardIssuedAt", hi: "इंटर्न पहचान-पत्र", en: "Intern ID card", icon: FaIdCard, hint: "चयन के बाद — इंटर्न आईडी और वैधता अवधि" },
  { key: "letter", field: "joiningLetterId", issuedAt: "letterIssuedAt", hi: "चयन पत्र", en: "Selection letter", icon: FaFileSignature, hint: "जॉइनिंग से पहले — विभाग, अवधि, शर्तें" },
  { key: "assignment", field: "assignmentId", issuedAt: "assignmentIssuedAt", hi: "कार्य आवंटन", en: "Work assignment", icon: FaClipboardList, hint: "जॉइनिंग के साथ — काम, परिणाम, समय-सीमा" },
  { key: "certificate", field: "completionCertId", issuedAt: "certIssuedAt", hi: "पूर्णता प्रमाण-पत्र", en: "Completion certificate", icon: FaCertificate, hint: "समापन पर — आईडी जारी होने के बाद" },
];

const dateText = (value) => (value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "");

export default function InternshipDocumentIssuer({ record, onChange, hi = false }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [validFrom, setValidFrom] = useState(record.validFrom || "");
  const [validTill, setValidTill] = useState(record.validTill || "");
  const [supervisor, setSupervisor] = useState(record.supervisor || "");

  const call = async (document, method = "POST") => {
    setBusy(document);
    setError("");
    try {
      const url = method === "POST" ? ENDPOINTS.ADMIN_INTERNSHIP_ISSUE(record.id) : ENDPOINTS.ADMIN_INTERNSHIP_WITHDRAW(record.id, document);
      const response = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) || ""}`, "Content-Type": "application/json" },
        body: method === "POST" ? JSON.stringify({ document, validFrom, validTill, supervisor }) : undefined,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to update the document.");
      onChange?.(result.data);
    } catch (e) {
      setError(e.message || "Unable to update the document.");
    } finally {
      setBusy("");
    }
  };

  const issuedCount = DOCS.filter((doc) => record[doc.field]).length;

  return (
    <div className="border-t border-zinc-100 pt-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-zinc-400">{hi ? 'इंटर्नशिप दस्तावेज़' : 'Internship documents'}</p>
          <p className="mt-1 text-xs text-zinc-500">{hi ? 'कोई दस्तावेज़ इंटर्न के लॉगिन में तभी दिखेगा जब यहाँ से जारी किया जाएगा।' : 'The intern sees a document in their own login only after it is issued here.'}</p>
        </div>
        <span className="rounded-lg bg-[#EAF0F6] px-2.5 py-1 text-[11px] font-black text-[#12345A]">{issuedCount}/4 {hi ? 'जारी' : 'issued'}</span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-[11px] font-bold text-zinc-500">
          {hi ? 'मार्गदर्शक' : 'Supervisor'}
          <input value={supervisor} onChange={(e) => setSupervisor(e.target.value)} placeholder="नाम" className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-[#12345A]" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-bold text-zinc-500">
            {hi ? 'वैधता से' : 'Valid from'}
            <input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-[#12345A]" />
          </label>
          <label className="text-[11px] font-bold text-zinc-500">
            {hi ? 'वैधता तक' : 'Valid till'}
            <input type="date" value={validTill} onChange={(e) => setValidTill(e.target.value)} className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-[#12345A]" />
          </label>
        </div>
      </div>

      <ul className="space-y-2">
        {DOCS.map((doc) => {
          const Icon = doc.icon;
          const number = record[doc.field];
          return (
            <li key={doc.key} className={`rounded-xl border p-3 ${number ? "border-[#176447]/30 bg-[#F4FAF6]" : "border-zinc-200 bg-white"}`}>
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${number ? "bg-[#176447] text-white" : "bg-[#EAF0F6] text-[#12345A]"}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-[#12345A]">{doc.hi} <span className="font-semibold text-zinc-400">· {doc.en}</span></p>
                  {number ? (
                    <p className="mt-0.5 text-[12px] font-bold text-[#176447]">
                      {number} <span className="font-semibold text-zinc-500">· {dateText(record[doc.issuedAt])}</span>
                    </p>
                  ) : (
                    <p className="mt-0.5 text-[12px] text-zinc-500">{doc.hint}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  {number ? (
                    <button
                      type="button"
                      onClick={() => { if (window.confirm(`Withdraw ${doc.en} (${number})?\n\nThe intern will no longer see this document.`)) call(doc.key, "DELETE"); }}
                      disabled={busy === doc.key}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[11px] font-black text-zinc-700 hover:bg-zinc-200 disabled:opacity-50"
                    >
                      <FaUndo className="h-3 w-3" /> {busy === doc.key ? "…" : (hi ? 'वापस लें' : 'Withdraw')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => call(doc.key)}
                      disabled={busy === doc.key || record.status === "rejected"}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-2.5 py-1.5 text-[11px] font-black text-white hover:bg-[#0d2740] disabled:opacity-40"
                    >
                      <FaCheckCircle className="h-3 w-3" /> {busy === doc.key ? "…" : (hi ? 'जारी करें' : 'Issue')}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {record.status === "rejected" && <p className="text-[11px] font-bold text-red-600">{hi ? 'यह आवेदन अस्वीकृत है — दस्तावेज़ जारी करने से पहले स्थिति बदलें।' : 'This application is rejected — change the status before issuing documents.'}</p>}
      {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
    </div>
  );
}
