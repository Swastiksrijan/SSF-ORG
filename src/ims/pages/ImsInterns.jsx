import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList, FileSignature, IdCard, MousePointerClick, Search as IcoSearch, ShieldCheck } from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Badge, Button, Card, Empty, SectionHero } from '../ui';
import { useLabel } from '../LangContext';
import { ims } from '../api';
import InternVerificationModal from '../InternVerificationModal';

// The stage is read from the record's own dates on the server, so the board and
// the intern's page can never disagree about where a case stands.
const STAGES = [
  { id: 'applied', en: 'Applied', hi: 'आवेदन', badge: 'pending' },
  { id: 'verified', en: 'Verified', hi: 'सत्यापित', badge: 'inProgress' },
  { id: 'letter-sent', en: 'Letter sent', hi: 'चयन पत्र भेजा', badge: 'sent' },
  { id: 'accepted', en: 'Accepted', hi: 'स्वीकृत', badge: 'approved' },
  { id: 'assigned', en: 'Work assigned', hi: 'कार्य आवंटित', badge: 'assigned' },
  { id: 'working', en: 'Working', hi: 'कार्यरत', badge: 'active' },
  { id: 'completed', en: 'Assessed', hi: 'मूल्यांकित', badge: 'completed' },
  { id: 'certified', en: 'Certified', hi: 'प्रमाणित', badge: 'approved' },
  { id: 'rejected', en: 'Rejected', hi: 'अस्वीकृत', badge: 'rejected' },
];

const stageOf = (record) => {
  if (String(record.status) === 'rejected') return 'rejected';
  if (record.completionCertId) return 'certified';
  if (record.completedAt) return 'completed';
  if (record.idCardIssuedAt) return 'working';
  if (record.assignmentId) return 'assigned';
  if (record.letterAcceptedAt) return 'accepted';
  if (record.joiningLetterId) return 'letter-sent';
  if (record.verifiedAt || String(record.status) === 'reviewed') return 'verified';
  return 'applied';
};

const day = (value) => (value ? String(value).slice(0, 10) : '');

export default function ImsInterns() {
  const L = useLabel();
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [openId, setOpenId] = useState('');
  const [verifyFor, setVerifyFor] = useState(null);
  const [work, setWork] = useState(null);
  const [form, setForm] = useState({ supervisor: '', validFrom: '', validTill: '', rating: '', note: '', when: '', meeting: '', outcome: 'selected', feedbackRating: '', feedbackNote: '', closeNote: '' });

  const load = useCallback(() => {
    setBusy(true);
    setError('');
    ims.interns()
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || 'Unable to load the internship register.'))
      .finally(() => setBusy(false));
  }, []);

  useEffect(load, [load]);

  const open = useMemo(() => rows.find((row) => row.id === openId) || null, [rows, openId]);

  const loadWork = useCallback((id) => {
    setWork(null);
    ims.internWork(id).then((d) => setWork(d.data || d)).catch(() => setWork(null));
  }, []);

  useEffect(() => { if (openId) loadWork(openId); }, [openId, loadWork]);

  useEffect(() => {
    if (!open) return;
    setForm({ supervisor: open.supervisor || '', validFrom: day(open.validFrom) || day(open.startDate), validTill: day(open.validTill), rating: open.evaluationRating || '', note: open.evaluationNote || '', when: '', meeting: open.meetingLink || '', outcome: open.meetingOutcome || 'selected', feedbackRating: open.meetingFeedbackRating || '', feedbackNote: open.meetingFeedbackNote || '' });
  }, [open]);

  const act = async (label, run) => {
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await run();
      if (result?.whatsappUrl) {
        setNotice(`${label} — ${L(['WhatsApp message is ready; opening it.', 'WhatsApp संदेश तैयार है; खोला जा रहा है।'])}`);
        window.open(result.whatsappUrl, '_blank', 'noopener');
      } else {
        setNotice(result?.message || `${label} — ${L(['done', 'पूरा'])}`);
      }
      load();
      if (openId) loadWork(openId);
      return result;
    } catch (err) {
      setError(err.message || 'The action failed.');
    } finally {
      setBusy(false);
    }
    return null;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((row) => (stage ? stageOf(row) === stage : true))
      .filter((row) => (q ? [row.fullName, row.applicationNo, row.email, row.phone, row.internId, row.joinIn_error].filter(Boolean).join(' ').toLowerCase().includes(q) : true));
  }, [rows, query, stage]);

  const counts = useMemo(() => rows.reduce((map, row) => { const key = stageOf(row); map[key] = (map[key] || 0) + 1; return map; }, {}), [rows]);

  const portalUrl = (row) => (row?.portalToken ? `${window.location.origin}/Internship/portal?t=${row.portalToken}` : '');
  const docUrl = (row, type, number) => (row && number ? `${ims.base}/api/user-document/${type}/${encodeURIComponent(number)}?t=${row.portalToken}` : '');

  return (
    <ImsLayout>
      <SectionHero
        title={L(['Interns', 'इंटर्न'])}
        hi="इंटर्नशिप प्रक्रिया"
        eyebrow={L(['Programmes', 'कार्यक्रम'])}
        icon="GraduationCap"
        tone="teal"
        actions={<Button variant="hero" icon="RefreshCw" onClick={load} disabled={busy}>{L(['Refresh', 'रीफ़्रेश'])}</Button>}
      />

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-9">
          {STAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStage(stage === item.id ? '' : item.id)}
              className={`rounded-xl border px-3 py-2 text-left transition ${stage === item.id ? 'border-[#12345A] bg-[#12345A] text-white' : 'border-zinc-200 bg-white hover:border-zinc-300'}`}
            >
              <p className={`text-[10px] font-black uppercase tracking-wider ${stage === item.id ? 'text-white/70' : 'text-zinc-400'}`}>{L([item.en, item.hi])}</p>
              <p className="text-lg font-black">{counts[item.id] || 0}</p>
            </button>
          ))}
        </div>

        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <IcoSearch className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={L(['Search name, application no, intern ID, phone', 'नाम, आवेदन क्रमांक, इंटर्न आईडी, फोन खोजें'])}
                className="w-full rounded-xl border border-zinc-200 py-2 pl-9 pr-3 text-sm font-semibold text-[#12345A]"
              />
            </div>
            {stage && <Button variant="ghost" icon="X" onClick={() => setStage('')}>{L(['Clear filter', 'फ़िल्टर हटाएँ'])}</Button>}
            <Badge>{filtered.length} / {rows.length}</Badge>
          </div>
        </Card>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
        {notice && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{notice}</p>}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
          <Card className="h-fit overflow-hidden">
            {filtered.length === 0 ? (
              <Empty label={L(['No internship record in this stage.', 'इस चरण में कोई इंटर्न रिकॉर्ड नहीं।'])} />
            ) : (
              <ul className="divide-y divide-zinc-100">
                {filtered.map((row) => {
                  const current = STAGES.find((item) => item.id === stageOf(row)) || STAGES[0];
                  return (
                    <li key={row.id}>
                      <button type="button" onClick={() => setOpenId(row.id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50 ${openId === row.id ? 'bg-[#F4F7FB]' : ''}`}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF0F6] text-[11px] font-black text-[#12345A]">
                          {String(row.fullName || '?').slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-black text-[#12345A]">{row.fullName}</span>
                          <span className="block truncate text-[11px] font-semibold text-zinc-500">{row.applicationNo} · {row.internshipType || row.programmeType} · {row.duration}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <Badge status={current.badge} label={L([current.en, current.hi])} />
                          <span className={`mt-1 block text-[10px] font-bold ${row.completionCertId ? 'text-[#176447]' : row.status === 'rejected' ? 'text-rose-600' : 'text-zinc-400'}`}>
                            {row.completionCertId
                              ? `${row.completionCertId}${row.completedAt ? ` · ${day(row.completedAt)}` : ''}`
                              : row.status === 'rejected'
                                ? L(['Closed', 'बंद'])
                                : row.internId || ''}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="h-fit p-4">
            {!open ? (
              <div className="space-y-2 py-10 text-center text-sm font-semibold text-zinc-400">
                <MousePointerClick className="mx-auto h-6 w-6" />
                <p>{L(['Pick a record to run the next step.', 'अगला चरण चलाने के लिए एक रिकॉर्ड चुनें।'])}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-black leading-tight text-[#12345A]">{open.fullName}</h2>
                      <p className="text-[11px] font-bold text-zinc-500">{open.applicationNo} · {open.email} · {open.phone}</p>
                    </div>
                    <Badge status={(STAGES.find((item) => item.id === stageOf(open)) || {}).badge} label={(STAGES.find((item) => item.id === stageOf(open)) || {}).en || stageOf(open)} />
                  </div>
                  <div className="mt-2 grid gap-1 text-[11px] font-semibold text-zinc-600">
                    <p>{open.internshipType} · {open.programmeType} · {open.duration} · {open.mode || '-'}</p>
                    <p>{open.college || '-'} · {open.course || '-'}</p>
                    <p>{L(['Serial', 'क्रमांक'])}: {open.serialNo || L(['not reserved', 'आरक्षित नहीं'])} · {L(['Supervisor', 'मार्गदर्शक'])}: {open.supervisor || '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button type="button" disabled={busy} onClick={() => setVerifyFor(open)} className={`rounded-lg px-3 py-2 text-[11px] font-black text-white ${open.verifiedAt ? 'bg-[#176447]' : 'bg-[#12345A]'}`}>
                    <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />{open.verifiedAt ? L(['Verification slip', 'सत्यापन पर्ची']) : L(['Verify on a call', 'कॉल पर सत्यापित करें'])}
                  </button>
                  <button type="button" disabled={busy || Boolean(open.joiningLetterId)} onClick={() => act(L(['Selection letter', 'चयन पत्र']), () => ims.internIssue(open.id, { document: 'letter', supervisor: form.supervisor }))} className="rounded-lg bg-[#176447] px-3 py-2 text-[11px] font-black text-white disabled:opacity-40">
                    <FileSignature className="mr-1 inline h-3.5 w-3.5" />{open.joiningLetterId ? L(['Letter issued', 'पत्र जारी']) : L(['Issue letter', 'पत्र जारी करें'])}
                  </button>
                  <button type="button" disabled={busy || Boolean(open.assignmentId)} onClick={() => act(L(['Work assignment', 'कार्य आवंटन']), () => ims.internIssue(open.id, { document: 'assignment', supervisor: form.supervisor }))} className="rounded-lg bg-[#176447] px-3 py-2 text-[11px] font-black text-white disabled:opacity-40">
                    <ClipboardList className="mr-1 inline h-3.5 w-3.5" />{open.assignmentId ? L(['Assigned', 'आवंटित']) : L(['Assign work', 'कार्य आवंटित करें'])}
                  </button>
                  <button type="button" disabled={busy || Boolean(open.internId)} onClick={() => act(L(['Intern ID', 'इंटर्न आईडी']), () => ims.internIssue(open.id, { document: 'id', validFrom: form.validFrom, validTill: form.validTill, supervisor: form.supervisor }))} className="rounded-lg bg-[#B8860B] px-3 py-2 text-[11px] font-black text-white disabled:opacity-40">
                    <IdCard className="mr-1 inline h-3.5 w-3.5" />{open.internId ? L(['ID issued', 'आईडी जारी']) : L(['Issue ID card', 'आईडी जारी करें'])}
                  </button>
                </div>

                <div className="grid gap-2 rounded-xl bg-[#F7F9FC] p-3 sm:grid-cols-3">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    {L(['Supervisor', 'मार्गदर्शक'])}
                    <input value={form.supervisor} onChange={(event) => setForm((state) => ({ ...state, supervisor: event.target.value }))} className="mt-1 w-full rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                  </label>
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    {L(['Card valid from', 'कार्ड से'])}
                    <input type="date" value={form.validFrom} onChange={(event) => setForm((state) => ({ ...state, validFrom: event.target.value }))} className="mt-1 w-full rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                  </label>
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    {L(['Card valid till', 'कार्ड तक'])}
                    <input type="date" value={form.validTill} onChange={(event) => setForm((state) => ({ ...state, validTill: event.target.value }))} className="mt-1 w-full rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                  </label>
                </div>

                <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">{L(['Video call', 'वीडियो कॉल'])}</p>
                  <div className="rounded-lg bg-white px-2 py-1.5 text-[11px] font-semibold text-zinc-600">
                    <p className="font-black text-[#12345A]">{open.applicationNo} · {open.fullName}</p>
                    <p>{open.email} · {open.phone}</p>
                    <p>{open.internshipType || '—'} · {open.duration || '—'} · {open.mode || '—'}</p>
                  </div>
                  <p className="text-[10px] font-semibold leading-relaxed text-zinc-500">
                    {L(['Leave the box empty and a Jitsi room is made at once — it opens in any phone or laptop without an account. To use Google Meet instead, open', 'बॉक्स खाली छोड़ेंगे तो तुरंत जित्सी कमरा बन जाएगा — किसी खाते की ज़रूरत नहीं, किसी भी फ़ोन/लैपटॉप पर खुलता है। Google Meet चाहिए तो'])}{' '}
                    <a href="https://meet.google.com/new" target="_blank" rel="noreferrer" className="font-black text-[#176447] underline">meet.google.com/new</a>
                    {L([', copy that link and paste it here.', ' खोलकर लिंक कॉपी कीजिए और यहाँ चिपका दीजिए।'])}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input value={form.when} onChange={(event) => setForm((state) => ({ ...state, when: event.target.value }))} placeholder={L(['e.g. 5 Jan, 4:00 pm', 'जैसे 5 जन, शाम 4:00'])} className="min-w-[140px] flex-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <input value={form.meeting} onChange={(event) => setForm((state) => ({ ...state, meeting: event.target.value }))} placeholder={L(['Paste the Google Meet link here', 'Google Meet लिंक यहाँ चिपकाएँ'])} className="min-w-[180px] flex-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <Button variant="ghost" icon="Video" onClick={() => act(L(['Meeting link', 'मीटिंग लिंक']), () => ims.internMeeting(open.id, { when: form.when, link: form.meeting }))} disabled={busy || (!form.meeting.trim() && Boolean(open.meetingLink))}>
                      {form.meeting.trim() ? L(['Save & send this link', 'यह लिंक भेजें']) : open.meetingLink ? L(['Link already sent', 'लिंक भेजा जा चुका']) : L(['Make a Jitsi room', 'जित्सी कमरा बनाएँ'])}
                    </Button>
                  </div>
                  {open.meetingLink && <a href={open.meetingLink} target="_blank" rel="noreferrer" className="block truncate text-[11px] font-bold text-[#176447]">{open.meetingLink}</a>}
                  <div className="mt-2 grid gap-2 rounded-lg bg-[#F7F9FC] p-2 sm:grid-cols-[130px_70px_1fr_auto]">
                    <select value={form.outcome} onChange={(event) => setForm((state) => ({ ...state, outcome: event.target.value }))} className="rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]">
                      <option value="selected">{L(['Selected', 'चयनित'])}</option>
                      <option value="on-hold">{L(['On hold', 'विचाराधीन'])}</option>
                      <option value="reschedule">{L(['Reschedule', 'फिर से बात'])}</option>
                      <option value="not-selected">{L(['Not selected', 'चयनित नहीं'])}</option>
                    </select>
                    <input value={form.feedbackRating} onChange={(event) => setForm((state) => ({ ...state, feedbackRating: event.target.value }))} placeholder="1-5" className="rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <input value={form.feedbackNote} onChange={(event) => setForm((state) => ({ ...state, feedbackNote: event.target.value }))} placeholder={L(['What came out of the call', 'बातचीत का नतीजा'])} className="min-w-0 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <Button variant="ghost" icon="MessageSquare" disabled={busy} onClick={() => act(L(['Meeting feedback', 'मीटिंग फीडबैक']), () => ims.internFeedback(open.id, { outcome: form.outcome, rating: form.feedbackRating, note: form.feedbackNote }))}>{L(['Save', 'सहेजें'])}</Button>
                  </div>
                  {open.meetingFeedbackAt && (
                    <p className="text-[11px] font-semibold text-zinc-600">
                      {L(['Last note', 'पिछला नतीजा'])}: {open.meetingOutcome} · {open.meetingFeedbackRating ? `${open.meetingFeedbackRating}/5 · ` : ''}{open.meetingFeedbackNote || '—'}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" icon="Mail" disabled={busy} onClick={() => act(L(['Send page link', 'पेज लिंक भेजें']), () => ims.internNotify(open.id, { channel: 'email' }))}>{L(['Email page link', 'ईमेल पेज लिंक'])}</Button>
                  <Button variant="ghost" icon="MessageCircle" disabled={busy} onClick={() => act(L(['WhatsApp', 'WhatsApp']), () => ims.internNotify(open.id, { channel: 'whatsapp' }))}>WhatsApp</Button>
                  {portalUrl(open) && (
                    <Button variant="ghost" icon="ExternalLink" onClick={() => window.open(portalUrl(open), '_blank', 'noopener')}>{L(['Intern page', 'इंटर्न पेज'])}</Button>
                  )}
                </div>

                <div className="space-y-1 rounded-xl border border-zinc-200 p-3 text-[11px] font-semibold text-zinc-600">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">{L(['Issued documents', 'जारी दस्तावेज़'])}</p>
                  {[
                    ['letter', 'intern-letter', open.joiningLetterId, L(['Selection letter', 'चयन पत्र'])],
                    ['assignment', 'intern-assignment', open.assignmentId, L(['Work assignment', 'कार्य आवंटन'])],
                    ['id', 'intern-id', open.internId, L(['Intern ID card', 'इंटर्न पहचान-पत्र'])],
                    ['certificate', 'intern-certificate', open.completionCertId, L(['Completion certificate', 'प्रमाण-पत्र'])],
                  ].map(([key, type, number, label]) => (
                    <div key={key} className="flex items-center justify-between gap-2">
                      <span className="truncate">{label}</span>
                      {number ? (
                        <a href={docUrl(open, type, number)} target="_blank" rel="noreferrer" className="shrink-0 font-black text-[#176447]">{number}</a>
                      ) : (
                        <span className="shrink-0 text-zinc-400">{L(['not issued', 'जारी नहीं'])}</span>
                      )}
                    </div>
                  ))}
                  <p className="pt-1 text-[10px] font-bold text-zinc-500">
                    {L(['Card period', 'कार्ड अवधि'])}: {day(open.validFrom) || '—'} → {day(open.validTill) || '—'}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">{L(['Closing assessment', 'समापन मूल्यांकन'])}</p>
                  <div className="flex gap-2">
                    <input value={form.rating} onChange={(event) => setForm((state) => ({ ...state, rating: event.target.value }))} placeholder="1-5" className="w-16 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <input value={form.note} onChange={(event) => setForm((state) => ({ ...state, note: event.target.value }))} placeholder={L(['Remark', 'टिप्पणी'])} className="min-w-0 flex-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                    <Button variant="ghost" icon="Star" disabled={busy} onClick={() => act(L(['Assessment', 'मूल्यांकन']), () => ims.internAssess(open.id, { rating: Number(form.rating), note: form.note }))}>{L(['Save', 'सहेजें'])}</Button>
                  </div>
                  {(open.evaluationRating || open.completedAt) && (
                    <p className="text-[11px] font-semibold text-zinc-600">
                      {L(['Recorded', 'दर्ज'])}: {open.evaluationRating ? `${open.evaluationRating}/5` : '—'} · {day(open.completedAt) || '—'} · {open.evaluationNote || '—'}
                    </p>
                  )}
                  <Button variant="hero" icon="Award" className="w-full" disabled={busy || Boolean(open.completionCertId)} onClick={() => act(L(['Certificate', 'प्रमाण-पत्र']), () => ims.internIssue(open.id, { document: 'certificate' }))}>
                    {open.completionCertId ? L(['Certificate issued', 'प्रमाण-पत्र जारी']) : L(['Issue completion certificate', 'पूर्णता प्रमाण-पत्र जारी करें'])}
                  </Button>
                </div>

                {open.status === 'rejected' ? (
                  <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-rose-700">{L(['Record closed', 'रिकॉर्ड बंद'])}</p>
                    <p className="text-[11px] font-semibold text-rose-800">{open.decisionNote || '—'}{open.closedAt ? ` · ${day(open.closedAt)}` : ''}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="ghost" icon="RotateCcw" disabled={busy} onClick={() => act(L(['Reopen', 'फिर खोलें']), () => ims.internReopen(open.id))}>{L(['Reopen', 'फिर खोलें'])}</Button>
                      <Button
                        variant="danger"
                        icon="Trash2"
                        disabled={busy}
                        onClick={() => {
                          if (!window.confirm(L(['Delete this record for good? The number is freed.', 'यह रिकॉर्ड हमेशा के लिए हटाएँ? नंबर खाली हो जाएगा।']))) return;
                          act(L(['Deleted', 'हटाया']), async () => { const result = await ims.internDelete(open.id); setOpenId(null); return result; });
                        }}
                      >
                        {L(['Delete record', 'रिकॉर्ड हटाएँ'])}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">{L(['Close the record', 'रिकॉर्ड बंद करें'])}</p>
                    <div className="flex gap-2">
                      <input value={form.closeNote} onChange={(event) => setForm((state) => ({ ...state, closeNote: event.target.value }))} placeholder={L(['Reason — stays in the register', 'कारण — रजिस्टर में रहेगा'])} className="min-w-0 flex-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-bold text-[#12345A]" />
                      <Button variant="ghost" icon="Archive" disabled={busy || Boolean(open.completionCertId)} onClick={() => act(L(['Record closed', 'रिकॉर्ड बंद']), () => ims.internClose(open.id, { note: form.closeNote }))}>{L(['Close', 'बंद करें'])}</Button>
                    </div>
                    <p className="text-[10px] font-semibold text-zinc-400">
                      {open.completionCertId
                        ? L(['A certified record stays open in the register.', 'प्रमाण-पत्र जारी होने पर रिकॉर्ड बंद नहीं होता।'])
                        : L(['Use this for a rejected, withdrawn or test entry.', 'अस्वीकृत, वापस लिए या टेस्ट रिकॉर्ड के लिए।'])}
                    </p>
                  </div>
                )}

                <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">{L(['Attendance & daily reports', 'उपस्थिति और दैनिक रिपोर्ट'])}</p>
                    <span className="text-[10px] font-black text-zinc-500">
                      {work?.summary ? `${work.summary.presentDays}P / ${work.summary.absentDays}A / ${work.summary.leaveDays}L` : '—'}
                    </span>
                  </div>
                  {(work?.reports || []).length === 0 && <p className="text-[11px] font-semibold text-zinc-400">{L(['No report submitted yet.', 'अभी कोई रिपोर्ट नहीं।'])}</p>}
                  <ul className="max-h-56 space-y-2 overflow-auto pr-1">
                    {(work?.reports || []).slice(0, 12).map((report) => (
                      <li key={report.id} className="rounded-lg bg-[#F7F9FC] p-2">
                        <p className="text-[11px] font-black text-[#12345A]">{day(report.reportDate)} · {report.status}</p>
                        <p className="text-[11px] font-semibold text-zinc-600">{report.workDone}</p>
                        {report.status === 'submitted' && (
                          <div className="mt-1 flex gap-1">
                            <button type="button" className="rounded bg-[#176447] px-2 py-1 text-[10px] font-black text-white" onClick={() => act(L(['Report approved', 'रिपोर्ट स्वीकृत']), () => ims.internReviewReport(open.id, report.id, { status: 'approved' }))}>{L(['Approve', 'स्वीकृत'])}</button>
                            <button type="button" className="rounded bg-zinc-200 px-2 py-1 text-[10px] font-black text-zinc-700" onClick={() => act(L(['Report returned', 'रिपोर्ट लौटाई']), () => ims.internReviewReport(open.id, report.id, { status: 'returned' }))}>{L(['Return', 'लौटाएँ'])}</button>
                          </div>
                        )}
                        {report.reviewNote && <p className="text-[10px] font-bold text-zinc-500">{L(['Remark', 'टिप्पणी'])}: {report.reviewNote}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
      {verifyFor && (
        <InternVerificationModal
          record={verifyFor}
          onClose={() => setVerifyFor(null)}
          onSaved={(res) => {
            setNotice(res?.message || L(['Verification saved.', 'सत्यापन सुरक्षित हुआ।']));
            load();
            if (openId) loadWork(openId);
          }}
        />
      )}
    </ImsLayout>
  );
}
