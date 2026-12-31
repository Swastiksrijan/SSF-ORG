import { useState } from "react";
import { FaCheckCircle, FaDownload, FaPrint, FaRegEnvelope, FaTimes, FaCopy } from "react-icons/fa";
import {
  applicationRows, applicationPdfName, buildInternshipApplicationPdf, printInternshipApplication,
} from "../utils/internshipApplicationPdf";

// Shown the moment an application is accepted: the applicant keeps the number,
// sees exactly what was stored, and leaves with a copy on their own phone.
export default function InternshipApplicationReceipt({ applicationNo, portalUrl, data, resumeName, photoName, nocName, submittedAt, onClose }) {
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const payload = { applicationNo, data, resumeName, photoName, nocName, submittedAt };
  const rows = applicationRows(payload);

  const download = async () => {
    setBusy("pdf"); setNote("");
    try {
      const pdf = await buildInternshipApplicationPdf(payload);
      pdf.save(applicationPdfName(applicationNo));
    } catch {
      setNote("इस फ़ोन/ब्राउज़र में PDF सीधे नहीं बन सकी। नीचे ‘प्रिंट करें’ दबाइए और प्रिंट विंडो में ‘Save as PDF’ चुनिए।");
    } finally { setBusy(""); }
  };

  const print = () => {
    const opened = printInternshipApplication(payload);
    if (!opened) setNote("पॉप-अप ब्लॉक हो गया। ब्राउज़र में इस साइट के लिए पॉप-अप की अनुमति दें, फिर दोबारा दबाइए।");
  };

  const copyId = async () => {
    try { await navigator.clipboard.writeText(applicationNo || ""); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { /* clipboard may be blocked; the number is on screen anyway */ }
  };

  const mailto = `mailto:info@swastiksrijan.org?subject=${encodeURIComponent(`Internship Application ${applicationNo} — ${data.fullName || ''}`)}&body=${encodeURIComponent(`Respected Sir/Madam,\n\nPlease find my internship application attached.\n\nApplication ID: ${applicationNo}\nName: ${data.fullName || ''}\nMobile: ${data.countryCode || ''} ${data.phone || ''}\nProgramme: ${data.programmeType || ''}\n\n(मैं अपनी आवेदन PDF संलग्न कर रहा/रही हूँ।)\n\nThank you.`)}`;

  return (
    <div className="p-6 md:p-9">
      <div className="rounded-2xl border border-[#176447]/30 bg-[#176447]/5 p-6 text-center">
        <FaCheckCircle className="mx-auto text-4xl text-[#176447]" aria-hidden="true" />
        <h3 className="mt-3 text-xl md:text-2xl font-black text-[#12345A]">आवेदन सफलतापूर्वक जमा हुआ</h3>
        <p className="mt-1 text-sm font-semibold text-[#176447]">Your application has been submitted successfully.</p>

        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#12345A]/20 bg-white px-4 py-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-zinc-500">Application ID</span>
          <strong className="font-mono text-base md:text-lg text-[#12345A]">{applicationNo || "—"}</strong>
          {applicationNo ? (
            <button type="button" onClick={copyId} className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF0F6] px-2.5 py-1.5 text-[11px] font-bold text-[#12345A]">
              <FaCopy aria-hidden="true" /> {copied ? "कॉपी हुआ" : "कॉपी करें"}
            </button>
          ) : null}
        </div>

        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-zinc-600">
          इस संख्या को संभाल कर रखें — चयन, पत्र और प्रमाण-पत्र इसी से जुड़े रहेंगे। पावती की एक प्रति आपके ईमेल पर भी भेजी गई है (न दिखे तो स्पैम/प्रोमोशन फ़ोल्डर देखें)।
        </p>

        {portalUrl ? (
          <div className="mx-auto mt-4 max-w-lg rounded-xl border border-[#176447]/30 bg-white p-3 text-left">
            <p className="text-[11px] font-black uppercase tracking-widest text-[#176447]">आपका अपना पेज · Your own page</p>
            <p className="mt-1 text-[11px] font-semibold leading-relaxed text-zinc-600">
              इस लिंक में आपका सत्यापन, चयन पत्र, कार्य आवंटन, इंटर्न आईडी, दैनिक रिपोर्ट और प्रमाण-पत्र — सब दिखेगा। लिंक सुरक्षित रखें और किसी और को न दें।
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={portalUrl} className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-3 py-2 text-[11px] font-black text-white">मेरा पेज खोलें</a>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(portalUrl); setCopied(true); setTimeout(() => setCopied(false), 2200); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF0F6] px-3 py-2 text-[11px] font-black text-[#12345A]">
                <FaCopy aria-hidden="true" /> {copied ? "कॉपी हुआ" : "लिंक कॉपी करें"}
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={download} disabled={busy === "pdf"} className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
            <FaDownload aria-hidden="true" /> {busy === "pdf" ? "PDF बन रही है…" : "आवेदन PDF डाउनलोड करें"}
          </button>
          <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-xl border border-[#12345A] px-5 py-3 text-sm font-bold text-[#12345A]">
            <FaPrint aria-hidden="true" /> प्रिंट करें
          </button>
          <a href={mailto} className="inline-flex items-center gap-2 rounded-xl border border-[#176447] px-5 py-3 text-sm font-bold text-[#176447]">
            <FaRegEnvelope aria-hidden="true" /> office को ईमेल करें
          </a>
          {onClose ? (
            <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-3 text-sm font-bold text-zinc-700">
              <FaTimes aria-hidden="true" /> बंद करें
            </button>
          ) : null}
        </div>
        {note && <p className="mx-auto mt-3 max-w-md rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">{note}</p>}
      </div>

      <div className="mt-6 rounded-2xl border border-zinc-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3">
          <h4 className="text-sm font-black text-[#12345A]">आपके भरे हुए विवरण · Application preview</h4>
          <span className="text-[11px] font-bold text-zinc-500">{submittedAt}</span>
        </div>
        <div className="divide-y divide-zinc-100">
          {rows.map((group) => (
            <div key={group.title} className="px-4 py-3">
              <p className="mb-2 text-[11px] font-black uppercase tracking-widest text-[#176447]">{group.title}</p>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {group.rows.map(([hi, en, value]) => (
                  <div key={en} className="flex flex-col gap-0.5 border-b border-dashed border-zinc-100 pb-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                    <dt className="text-xs text-zinc-500">{hi} <span className="hidden sm:inline text-[10px] uppercase tracking-wide">· {en}</span></dt>
                    <dd className="text-xs font-bold break-words text-[#12345A] sm:text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          {data.message ? (
            <div className="px-4 py-3">
              <p className="mb-1 text-[11px] font-black uppercase tracking-widest text-[#176447]">आपका संदेश · Your message</p>
              <p className="whitespace-pre-line text-xs leading-relaxed text-[#12345A]">{data.message}</p>
            </div>
          ) : null}
        </div>
        <p className="rounded-b-2xl bg-zinc-50 px-4 py-3 text-[11px] leading-relaxed text-zinc-600">
          आगे क्या: आपका आवेदन संस्था के रिकॉर्ड (IMS) में दर्ज है। समीक्षा के बाद चयन की सूचना ईमेल/फ़ोन पर दी जाएगी। चयन होने पर इंटर्न पहचान-पत्र, चयन पत्र, कार्य आवंटन और पूर्णता प्रमाण-पत्र आपके लॉगिन में मिलेंगे — किसी भी चरण पर कोई शुल्क नहीं है।
        </p>
      </div>
    </div>
  );
}
