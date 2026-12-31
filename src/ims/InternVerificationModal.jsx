// The paper verification slip, opened from the intern's own record: the person who
// actually did the video call fills it in and the record is verified at the same time.
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ims } from './api';
import { buildVerificationSlipPdf, printVerificationSlip, verificationSlipName } from '../utils/verificationSlipPdf';

const ID_TYPES = [
  ['aadhaar', 'आधार / Aadhaar'],
  ['voter', 'मतदाता पत्र / Voter ID'],
  ['dl', 'ड्राइविंग लाइसेंस / Driving licence'],
  ['passport', 'पासपोर्ट / Passport'],
  ['other', 'अन्य / Other'],
];

const PLATFORMS = [
  ['Google Meet', 'Google Meet'],
  ['WhatsApp video call', 'WhatsApp वीडियो कॉल'],
  ['Jitsi Meet', 'Jitsi Meet'],
  ['In person', 'कार्यालय में'],
];

const CHECKS = [
  ['nameMatch', 'नाम मिलता है / Name matches'],
  ['photoMatch', 'फोटो मिलती है / Photo matches'],
  ['ageMatch', 'जन्मतिथि मिलती है / Date of birth matches'],
  ['addressMatch', 'पता मिलता है / Address matches'],
  ['signatureMatch', 'हस्ताक्षर मिलते हैं / Signature matches'],
];

const field = 'w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-bold text-[#12345A] outline-none focus:border-[#176447]';
const caption = 'block text-[10px] font-black uppercase tracking-wider text-zinc-500';

const today = () => new Date().toISOString().slice(0, 10);

export default function InternVerificationModal({ record, onClose, onSaved }) {
    const [form, setForm] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(null);

    useEffect(() => {
        if (!record) return;
        const base = {
            applicantName: record.fullName || '',
            programme: record.programmeType || 'internship',
            department: record.internshipType || '',
            joiningDate: (record.startDate || '').slice(0, 10),
            medium: 'online',
            verifiedOn: today(),
            verifiedTime: '',
            platform: 'Google Meet',
            idType: 'aadhaar',
            idOther: '',
            idLast4: '',
            nameMatch: true,
            photoMatch: true,
            ageMatch: true,
            addressMatch: true,
            signatureMatch: false,
            discrepancy: '',
            consentAccepted: true,
            verifierName: '',
            verifierDesignation: '',
            status: 'complete',
            officeNote: '',
        };
        setForm(base);
        setSaved(null);
        ims.internshipVerification(record.id)
            .then((res) => {
                const slip = res?.data;
                if (slip) setForm((state) => ({ ...state, ...slip, idLast4: slip.idLast4 || '' }));
                if (slip) setSaved(slip);
            })
            .catch(() => { /* first slip for this applicant */ });
    }, [record]);

    if (!record || !form) return null;

    const set = (key, value) => setForm((state) => ({ ...state, [key]: value }));

    const save = async () => {
        setBusy(true); setError('');
        try {
            const res = await ims.saveInternshipVerification(record.id, form);
            setSaved(res.data);
            onSaved?.(res);
            onClose?.();
        } catch (err) {
            setError(err.message || 'सत्यापन पर्ची सुरक्षित नहीं हो सकी।');
        } finally { setBusy(false); }
    };

    const download = async () => {
        const slip = saved || { ...form, applicationNo: record.applicationNo, verificationNo: '' };
        try {
            const pdf = await buildVerificationSlipPdf(slip);
            pdf.save(verificationSlipName(slip.verificationNo));
        } catch {
            printVerificationSlip(slip);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/40 p-3 sm:p-6" role="dialog" aria-modal="true">
            <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
                <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#B8860B]">सत्यापन पर्ची · Verification slip</p>
                        <h2 className="font-serif text-lg font-bold text-[#12345A]">{record.fullName}</h2>
                        <p className="text-[11px] font-bold text-zinc-500">{record.applicationNo} · {record.email} · {record.phone}</p>
                    </div>
                    <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700" aria-label="Close"><X className="h-4 w-4" /></button>
                </div>

                <div className="space-y-4 px-5 py-4">
                    <div className="grid gap-2 rounded-xl bg-[#F7F9FC] p-3 text-[11px] font-semibold text-zinc-600 sm:grid-cols-3">
                        <p>विभाग / Dept: <span className="text-[#12345A]">{record.internshipType || '—'}</span></p>
                        <p>अवधि / Duration: <span className="text-[#12345A]">{record.duration || '—'}</span></p>
                        <p>मोड / Mode: <span className="text-[#12345A]">{record.mode || '—'}</span></p>
                        <p>कॉलेज / College: <span className="text-[#12345A]">{record.college || '—'}</span></p>
                        <p>कोर्स / Course: <span className="text-[#12345A]">{record.course || '—'}</span></p>
                        <p>प्रारंभ / Start: <span className="text-[#12345A]">{(record.startDate || '—').slice(0, 10)}</span></p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                        <label className={caption}>सत्यापन कैसे हुआ
                            <select value={form.medium} onChange={(e) => set('medium', e.target.value)} className={`${field} mt-1`}>
                                <option value="online">वीडियो कॉल / Video call</option>
                                <option value="inperson">कार्यालय में / In person</option>
                            </select>
                        </label>
                        <label className={caption}>प्लेटफ़ॉर्म
                            <select value={form.platform || ''} onChange={(e) => set('platform', e.target.value)} className={`${field} mt-1`}>
                                {PLATFORMS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </label>
                        <label className={caption}>दिनांक
                            <input type="date" value={form.verifiedOn || ''} onChange={(e) => set('verifiedOn', e.target.value)} className={`${field} mt-1`} />
                        </label>
                        <label className={caption}>समय
                            <input value={form.verifiedTime || ''} onChange={(e) => set('verifiedTime', e.target.value)} placeholder="जैसे 4:00 pm" className={`${field} mt-1`} />
                        </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <label className={caption}>पहचान-पत्र
                            <select value={form.idType || ''} onChange={(e) => set('idType', e.target.value)} className={`${field} mt-1`}>
                                <option value="">—</option>
                                {ID_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </label>
                        <label className={caption}>अंतिम 4 अंक
                            <input value={form.idLast4 || ''} onChange={(e) => set('idLast4', e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="1234" className={`${field} mt-1`} />
                        </label>
                        <label className={caption}>जुड़ने की तिथि
                            <input type="date" value={form.joiningDate || ''} onChange={(e) => set('joiningDate', e.target.value)} className={`${field} mt-1`} />
                        </label>
                    </div>

                    <div className="rounded-xl border border-zinc-200 p-3">
                        <p className={caption}>जाँच जो सत्यापनकर्ता ने की</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {CHECKS.map(([key, label]) => (
                                <label key={key} className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-700">
                                    <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => set(key, e.target.checked)} className="h-4 w-4 accent-[#176447]" />
                                    {label}
                                </label>
                            ))}
                        </div>
                        <label className={`${caption} mt-3`}>कोई अंतर मिला हो तो
                            <input value={form.discrepancy || ''} onChange={(e) => set('discrepancy', e.target.value)} placeholder="जैसे पते में अंतर, दस्तावेज़ पुराना" className={`${field} mt-1`} />
                        </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <label className={caption}>सत्यापित करने वाला
                            <input value={form.verifierName || ''} onChange={(e) => set('verifierName', e.target.value)} placeholder="नाम" className={`${field} mt-1`} />
                        </label>
                        <label className={caption}>पद
                            <input value={form.verifierDesignation || ''} onChange={(e) => set('verifierDesignation', e.target.value)} placeholder="जैसे कार्यक्रम अधिकारी" className={`${field} mt-1`} />
                        </label>
                        <label className={caption}>नतीजा
                            <select value={form.status} onChange={(e) => set('status', e.target.value)} className={`${field} mt-1`}>
                                <option value="complete">पूर्ण — सत्यापित करें</option>
                                <option value="incomplete">अपूर्ण — दस्तावेज़ बाकी</option>
                                <option value="rejected">अस्वीकृत</option>
                            </select>
                        </label>
                    </div>

                    <label className={caption}>कार्यालय टिप्पणी
                        <input value={form.officeNote || ''} onChange={(e) => set('officeNote', e.target.value)} placeholder="वैकल्पिक" className={`${field} mt-1`} />
                    </label>

                    <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-[#F4FAF6] p-3 text-[11px] font-semibold text-[#176447]">
                        <input type="checkbox" checked={Boolean(form.consentAccepted)} onChange={(e) => set('consentAccepted', e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#176447]" />
                        आवेदक ने सहमति दी कि पहचान-पत्र की कॉपी संस्था नहीं रखेगी; केवल प्रकार और अंतिम 4 अंक दर्ज होंगे।
                    </label>

                    {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-[11px] font-bold text-red-700">{error}</p>}
                    {saved?.verificationNo && (
                        <p className="rounded-lg bg-[#FFF8E7] px-3 py-2 text-[11px] font-bold text-[#8a6a10]">पर्ची क्रमांक: {saved.verificationNo}</p>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 px-5 py-3">
                    {saved?.verificationNo && (
                        <button type="button" onClick={download} className="rounded-lg border border-zinc-200 px-3 py-2 text-[11px] font-black text-[#12345A]">पर्ची डाउनलोड (PDF)</button>
                    )}
                    <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-[11px] font-black text-zinc-500">बंद करें</button>
                    <button type="button" disabled={busy} onClick={save} className="rounded-lg bg-[#176447] px-4 py-2 text-[11px] font-black text-white disabled:opacity-40">
                        {busy ? 'सुरक्षित हो रहा है…' : 'सत्यापन सहेजें'}
                    </button>
                </div>
            </div>
        </div>
    );
}
