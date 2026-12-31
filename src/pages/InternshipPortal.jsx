import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearch } from '@tanstack/react-router';
import {
  AlertCircle, Award, BadgeCheck, CalendarDays, ClipboardList, Download, FileSignature,
  IdCard, Loader2, LogOut, Mail, Send, ShieldCheck, Video,
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

// The intern's own page. The token in the address is the only key: it opens one
// record, shows only what the office has issued, and nothing is editable except
// the acknowledgement and the daily record.
const STEPS = [
  { id: 'applied', hi: 'आवेदन', en: 'Application' },
  { id: 'verified', hi: 'सत्यापन', en: 'Verification' },
  { id: 'letter-sent', hi: 'चयन पत्र', en: 'Selection letter' },
  { id: 'accepted', hi: 'स्वीकृति', en: 'Acceptance' },
  { id: 'assigned', hi: 'कार्य आवंटन', en: 'Work assignment' },
  { id: 'working', hi: 'कार्यकाल', en: 'Working' },
  { id: 'completed', hi: 'मूल्यांकन', en: 'Assessment' },
  { id: 'certified', hi: 'प्रमाण-पत्र', en: 'Certificate' },
];
const ORDER = STEPS.map((step) => step.id);
const stageIndex = (stage) => (stage === 'rejected' ? -1 : Math.max(0, ORDER.indexOf(stage)));
const day = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

const call = async (path, body) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'कुछ गलत हो गया। फिर कोशिश करें।');
  return data;
};

const OUTCOME_LABEL = {
  selected: 'चयनित · Selected',
  'on-hold': 'विचाराधीन · On hold',
  reschedule: 'फिर से बात · Reschedule',
  'not-selected': 'चयनित नहीं · Not selected',
};

export default function InternshipPortal() {
  const { t = '' } = useSearch({ strict: false });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [signedName, setSignedName] = useState('');
  const [consent, setConsent] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [report, setReport] = useState({ reportDate: '', title: '', workDone: '', hours: '' });
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));

  const load = useCallback(async () => {
    if (!t) { setLoading(false); setError('यह लिंक अधूरा है। कृपया ईमेल में मिला पूरा लिंक खोलें।'); return; }
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/internship/portal?t=${encodeURIComponent(t)}`);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || 'यह लिंक मान्य नहीं है।');
      setData(body.data || null);
    } catch (err) {
      setError(err.message || 'यह लिंक मान्य नहीं है।');
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { document.title = 'मेरा इंटर्नशिप रिकॉर्ड · Swastik Srijan Foundation'; load(); }, [load]);

  const docs = data?.documents || {};
  const stage = data?.stage || '';
  const stepIndex = stageIndex(stage);
  const docLink = (type, number) => `${API_BASE_URL}/api/user-document/${type}/${encodeURIComponent(number)}?t=${encodeURIComponent(t)}`;

  const run = async (message, work) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await work();
      setNotice(message);
      await load();
    } catch (err) {
      setError(err.message || 'कुछ गलत हो गया।');
    } finally {
      setBusy(false);
    }
  };

  const summary = data?.summary || {};
  const accepted = Boolean(docs.letter?.acceptedAt);
  const declined = Boolean(docs.letter?.declinedAt);
  const canWork = Boolean(docs.id) && !docs.id?.expired;

  const timeline = useMemo(() => STEPS.map((step, index) => ({
    ...step,
    done: stepIndex >= index,
    active: stepIndex === index,
  })), [stepIndex]);

  return (
    <main className="min-h-screen bg-[#F5F8FB] pb-20">
      <header className="bg-[#002344] text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D6B56D]">Swastik Srijan Foundation Samiti</p>
            <h1 className="mt-1 text-xl font-black sm:text-2xl">मेरा इंटर्नशिप रिकॉर्ड</h1>
            <p className="text-[11px] font-semibold text-white/70">SSF · Internship record</p>
          </div>
          {data && (
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">आवेदन क्रमांक</p>
              <p className="text-sm font-black">{data.applicationNo}</p>
              <p className="text-[11px] font-semibold text-white/70">{data.name}</p>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-5 sm:px-6">
        {loading && (
          <div className="flex items-center gap-2 rounded-2xl bg-white p-6 text-sm font-bold text-slate-500 shadow-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> रिकॉर्ड खोला जा रहा है…
          </div>
        )}

        {error && !loading && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
          </div>
        )}

        {data && (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">वर्तमान चरण</p>
                  <p className="text-lg font-black text-[#12345A]">{STEPS[Math.max(0, stepIndex)]?.hi} <span className="text-xs font-bold text-slate-400">· {STEPS[Math.max(0, stepIndex)]?.en}</span></p>
                </div>
                {stage === 'rejected' && <span className="rounded-full bg-rose-100 px-3 py-1 text-[11px] font-black text-rose-700">आवेदन स्वीकृत नहीं हुआ</span>}
                {docs.id && (
                  <span className={`rounded-full px-3 py-1 text-[11px] font-black ${docs.id.expired ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'}`}>
                    इंटर्न आईडी {docs.id.expired ? 'अवधि समाप्त' : 'वैध'}
                  </span>
                )}
              </div>
              <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                {timeline.map((step) => (
                  <li key={step.id} className={`rounded-xl border px-2 py-2 ${step.done ? 'border-[#176447]/40 bg-[#F2F9F5]' : 'border-slate-200 bg-slate-50'}`}>
                    <p className={`text-[10px] font-black uppercase tracking-wider ${step.done ? 'text-[#176447]' : 'text-slate-400'}`}>{step.done ? '✓' : '•'} {step.en}</p>
                    <p className="text-[11px] font-bold text-[#12345A]">{step.hi}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-black text-[#12345A]"><FileSignature className="h-4 w-4 text-[#176447]" /> चयन पत्र</h2>
                {!docs.letter ? (
                  <p className="mt-2 text-xs font-semibold text-slate-500">अभी जारी नहीं हुआ। सत्यापन के बाद कार्यालय इसे जारी करेगा और इसी पेज पर दिखेगा।</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F9FC] px-3 py-2">
                      <div>
                        <p className="text-xs font-black text-[#12345A]">{docs.letter.number}</p>
                        <p className="text-[11px] font-semibold text-slate-500">जारी: {day(docs.letter.issuedAt)}</p>
                      </div>
                      <a href={docLink('intern-letter', docs.letter.number)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-2 text-[11px] font-black text-white">
                        <Download className="h-3.5 w-3.5" /> देखें / PDF
                      </a>
                    </div>
                    {accepted ? (
                      <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-black text-emerald-800">
                        स्वीकार किया — {docs.letter.acceptedName} · {day(docs.letter.acceptedAt)}
                      </p>
                    ) : declined ? (
                      <p className="rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-black text-slate-600">आपने यह प्रस्ताव स्वीकार नहीं किया। कार्यालय संपर्क करेगा।</p>
                    ) : (
                      <div className="space-y-2 rounded-xl border border-[#176447]/30 bg-[#F4FAF6] p-3">
                        <p className="text-[11px] font-semibold text-slate-600">
                          स्वीकार करने के लिए अपना पूरा नाम लिखें (यही आपका इलेक्ट्रॉनिक हस्ताक्षर माना जाएगा) और शर्तें स्वीकार करें।
                        </p>
                        <input value={signedName} onChange={(event) => setSignedName(event.target.value)} placeholder="पूरा नाम" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#12345A]" />
                        <label className="flex items-start gap-2 text-[11px] font-semibold text-slate-600">
                          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5" />
                          मैं शर्तें स्वीकार करता/करती हूँ — इंटर्नशिप निःशुल्क है, कोई वेतन नहीं, यात्रा/खर्च मेरा अपना, और पहचान-पत्र केवल प्रशिक्षु के रूप में है।
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" disabled={busy} onClick={() => run('चयन पत्र स्वीकार हुआ।', () => call('/api/internship/portal/letter', { t, decision: 'accept', signedName, consent }))} className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-3 py-2 text-[11px] font-black text-white disabled:opacity-50">
                            <Send className="h-3.5 w-3.5" /> स्वीकार करें
                          </button>
                          <button type="button" disabled={busy} onClick={() => setDeclineOpen((value) => !value)} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-black text-slate-600">स्वीकार नहीं करना</button>
                        </div>
                        {declineOpen && (
                          <div className="space-y-2">
                            <textarea value={declineReason} onChange={(event) => setDeclineReason(event.target.value)} rows={2} placeholder="कारण (वैकल्पिक)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold" />
                            <button type="button" disabled={busy} onClick={() => run('सूचित कर दिया गया।', () => call('/api/internship/portal/letter', { t, decision: 'decline', reason: declineReason }))} className="rounded-lg bg-rose-600 px-3 py-2 text-[11px] font-black text-white disabled:opacity-50">
                              पुष्टि करें
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-black text-[#12345A]"><IdCard className="h-4 w-4 text-[#B8860B]" /> इंटर्न पहचान-पत्र</h2>
                {!docs.id ? (
                  <p className="mt-2 text-xs font-semibold text-slate-500">कार्य आवंटन के बाद कार्यालय अवधि लिखकर आईडी जारी करेगा।</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    <div className="rounded-xl bg-gradient-to-br from-[#002344] to-[#12345A] p-4 text-white">
                      <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#D6B56D]">Intern · प्रशिक्षु</p>
                      <p className="mt-1 text-lg font-black leading-tight">{data.name}</p>
                      <p className="text-[11px] font-semibold text-white/80">{data.programme} · {data.department}</p>
                      <p className="mt-2 font-mono text-sm font-black text-[#D6B56D]">{docs.id.number}</p>
                      <p className="text-[10px] font-semibold text-white/75">{day(docs.id.validFrom)} → {day(docs.id.validTill)}</p>
                    </div>
                    <p className="rounded-xl bg-[#FFF8E7] px-3 py-2 text-[10px] font-semibold leading-relaxed text-[#7a5a10]">
                      यह कार्ड स्वास्तिक सृजन फाउंडेशन समिति की संपत्ति है। यह केवल प्रशिक्षु (Intern) की पहचान है — कर्मचारी, पदाधिकारी या संस्था का अधिकृत प्रतिनिधि नहीं। किसी अन्य कार्य, लाभ या प्रमाण के लिए इसका उपयोग मान्य नहीं है। अवधि समाप्त होते ही यह स्वतः अमान्य हो जाता है।
                    </p>
                    <a href={docLink('intern-id', docs.id.number)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8860B] px-3 py-2 text-[11px] font-black text-white">
                      <Download className="h-3.5 w-3.5" /> आईडी कार्ड डाउनलोड / प्रिंट
                    </a>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-black text-[#12345A]"><ClipboardList className="h-4 w-4 text-[#176447]" /> कार्य आवंटन</h2>
                {!docs.assignment ? (
                  <p className="mt-2 text-xs font-semibold text-slate-500">चयन पत्र स्वीकार होने के बाद कार्य आवंटन जारी होगा।</p>
                ) : (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#F7F9FC] px-3 py-2">
                    <div>
                      <p className="text-xs font-black text-[#12345A]">{docs.assignment.number}</p>
                      <p className="text-[11px] font-semibold text-slate-500">जारी: {day(docs.assignment.issuedAt)} · मार्गदर्शक: {data.supervisor || '—'}</p>
                    </div>
                    <a href={docLink('intern-assignment', docs.assignment.number)} target="_blank" rel="noreferrer" className="rounded-lg bg-[#12345A] px-3 py-2 text-[11px] font-black text-white">देखें</a>
                  </div>
                )}
                {data.meetingLink && (
                  <a href={data.meetingLink} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 rounded-xl border border-[#176447]/30 bg-[#F4FAF6] px-3 py-2 text-[11px] font-black text-[#176447]">
                    <Video className="h-3.5 w-3.5" /> ऑनलाइन बैठक में जुड़ें
                  </a>
                )}
                {data.meetingFeedback && (
                  <div className="mt-2 rounded-xl border border-slate-200 bg-[#F7F9FC] px-3 py-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">बैठक का नतीजा · Meeting note</p>
                    <p className="text-[11px] font-black text-[#12345A]">
                      {OUTCOME_LABEL[data.meetingFeedback.outcome] || data.meetingFeedback.outcome}
                      {data.meetingFeedback.rating ? ` · ${data.meetingFeedback.rating}/5` : ''}
                      {data.meetingFeedback.at ? ` · ${day(data.meetingFeedback.at)}` : ''}
                    </p>
                    {data.meetingFeedback.note && <p className="text-[11px] font-semibold text-slate-600">{data.meetingFeedback.note}</p>}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-black text-[#12345A]"><Award className="h-4 w-4 text-[#B8860B]" /> पूर्णता प्रमाण-पत्र</h2>
                {!docs.certificate ? (
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    अवधि पूरी होने, रिपोर्ट जमा होने और मूल्यांकन के बाद कार्यालय प्रमाण-पत्र जारी करेगा।
                  </p>
                ) : (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#FFF8E7] px-3 py-2">
                    <div>
                      <p className="text-xs font-black text-[#7a5a10]">{docs.certificate.number}</p>
                      <p className="text-[11px] font-semibold text-[#7a5a10]/80">जारी: {day(docs.certificate.issuedAt)}</p>
                    </div>
                    <a href={docLink('intern-certificate', docs.certificate.number)} target="_blank" rel="noreferrer" className="rounded-lg bg-[#B8860B] px-3 py-2 text-[11px] font-black text-white">देखें / PDF</a>
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-black text-[#12345A]"><CalendarDays className="h-4 w-4 text-[#176447]" /> उपस्थिति और दैनिक रिपोर्ट</h2>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ['उपस्थित दिन', summary.presentDays],
                  ['अनुपस्थित', summary.absentDays],
                  ['अवकाश', summary.leaveDays],
                  ['रिपोर्ट', `${summary.reportsApproved || 0}/${summary.reportsSubmitted || 0}`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-[#F7F9FC] px-3 py-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p>
                    <p className="text-base font-black text-[#12345A]">{value ?? 0}</p>
                  </div>
                ))}
              </div>

              {!canWork ? (
                <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-500">
                  उपस्थिति और दैनिक रिपोर्ट इंटर्न आईडी जारी होने के बाद खुलेंगी।
                </p>
              ) : (
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">आज की उपस्थिति</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <input type="date" value={attendanceDate} max={new Date().toISOString().slice(0, 10)} onChange={(event) => setAttendanceDate(event.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                      <button type="button" disabled={busy} onClick={() => run('उपस्थिति दर्ज हुई।', () => call('/api/internship/portal/attendance', { t, workDate: attendanceDate, status: 'present' }))} className="rounded-lg bg-[#176447] px-3 py-1.5 text-[11px] font-black text-white disabled:opacity-50">उपस्थित</button>
                      <button type="button" disabled={busy} onClick={() => run('अवकाश दर्ज हुआ।', () => call('/api/internship/portal/attendance', { t, workDate: attendanceDate, status: 'leave' }))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-[11px] font-black text-slate-600 disabled:opacity-50">अवकाश</button>
                    </div>
                    <p className="text-[10px] font-semibold text-slate-400">एक दिन का रिकॉर्ड कार्यालय बदल सकता है।</p>
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">आज की रिपोर्ट</p>
                    <input value={report.title} onChange={(event) => setReport((state) => ({ ...state, title: event.target.value }))} placeholder="विषय (वैकल्पिक)" className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <textarea value={report.workDone} onChange={(event) => setReport((state) => ({ ...state, workDone: event.target.value }))} rows={3} placeholder="आज क्या काम किया — संक्षेप में" className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-[#12345A]" />
                    <div className="flex items-center gap-2">
                      <input value={report.hours} onChange={(event) => setReport((state) => ({ ...state, hours: event.target.value }))} placeholder="घंटे" className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                      <button type="button" disabled={busy} onClick={() => run('रिपोर्ट जमा हुई। कार्यालय समीक्षा करेगा।', () => call('/api/internship/portal/report', { t, ...report }))} className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-1.5 text-[11px] font-black text-white disabled:opacity-50">
                        <Send className="h-3.5 w-3.5" /> रिपोर्ट भेजें
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {(data.reports || []).length > 0 && (
                <ul className="mt-3 max-h-64 space-y-2 overflow-auto pr-1">
                  {(data.reports || []).map((item) => (
                    <li key={item.id} className="rounded-xl bg-[#F7F9FC] px-3 py-2">
                      <p className="text-[11px] font-black text-[#12345A]">{day(item.reportDate)} · {item.status === 'approved' ? 'स्वीकृत' : item.status === 'returned' ? 'लौटाई गई' : 'समीक्षा में'}</p>
                      <p className="text-[11px] font-semibold text-slate-600">{item.workDone}</p>
                      {item.reviewNote && <p className="text-[10px] font-bold text-slate-500">टिप्पणी: {item.reviewNote}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 text-[11px] font-semibold leading-relaxed text-slate-600 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-black text-[#12345A]"><ShieldCheck className="h-4 w-4 text-[#176447]" /> सुरक्षा और शर्तें</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>यह लिंक आपका निजी है — इसे किसी और को न भेजें। लिंक के जरिए कोई भी आपका रिकॉर्ड देख सकता है।</li>
                <li>संस्था किसी भी चरण पर शुल्क नहीं लेती। कोई पैसे माँगे तो तुरंत <a className="font-black text-[#176447]" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर लिखें।</li>
                <li>इंटर्न पहचान-पत्र केवल प्रशिक्षु की पहचान है; यह कर्मचारी-पद, वेतन या संस्था का प्रतिनिधित्व नहीं देता।</li>
                <li>कोई भी तीसरा व्यक्ति दस्तावेज़ का नंबर <a className="font-black text-[#176447]" href={`https://swastiksrijan.org/verify/${docs.id?.number || ''}`}>यहाँ</a> जाँच सकता है।</li>
              </ul>
            </section>
          </>
        )}

        <p className="pt-2 text-center text-[11px] font-semibold text-slate-400">
          <Mail className="mr-1 inline h-3.5 w-3.5" /> कोई दिक्कत हो तो info@swastiksrijan.org · <LogOut className="ml-1 mr-1 inline h-3.5 w-3.5" />यह पेज बंद करके लिंक सुरक्षित रखें
        </p>
      </div>
    </main>
  );
}
