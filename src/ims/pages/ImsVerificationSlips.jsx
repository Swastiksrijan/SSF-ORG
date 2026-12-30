import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../LangContext';
import { PageHeader, Badge, Button } from '../ui';
import { ims } from '../api';
import { ENDPOINTS } from '../../config/api';
import {
  ID_LABELS, STATUS_LABELS, buildVerificationSlipPdf, printVerificationSlip, verificationSlipName,
} from '../../utils/verificationSlipPdf';

const TOKEN_KEY = 'ssf_admin_token';

const emptyForm = () => ({
  applicantName: '', programme: 'internship', department: '', joiningDate: '',
  medium: 'online', verifiedOn: new Date().toISOString().slice(0, 10), verifiedTime: '',
  platform: '', idType: '', idOther: '', idLast4: '',
  nameMatch: false, photoMatch: false, ageMatch: false, addressMatch: false, signatureMatch: false,
  discrepancy: '', consentAccepted: false, verifierName: '', verifierDesignation: '',
  status: 'complete', recordedBy: '', officeNote: '',
});

const label = 'mb-1 block text-[11px] font-black uppercase tracking-wide text-slate-500';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#176447]';

function Check({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#176447]" />
      <span>{children}</span>
    </label>
  );
}

export default function ImsVerificationSlips() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [applications, setApplications] = useState([]);
  const [slips, setSlips] = useState([]);
  const [applicationId, setApplicationId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const load = async () => {
    try {
      const [apps, list] = await Promise.all([
        fetch(ENDPOINTS.ADMIN_INTERNSHIPS, { headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) || ''}` } }).then((r) => r.json()),
        ims.verifications(),
      ]);
      setApplications(Array.isArray(apps) ? apps : []);
      setSlips(Array.isArray(list?.data) ? list.data : []);
    } catch (e) {
      setError(e.message || (hi ? 'सूची लोड नहीं हो सकी' : 'Could not load the list'));
    }
  };

  useEffect(() => { load(); }, []);

  // Picking an application prefills the slip and loads a slip already issued for it.
  const pickApplication = async (id) => {
    setApplicationId(id);
    setNotice('');
    setError('');
    const app = applications.find((a) => String(a.id) === String(id));
    if (!app) { setForm(emptyForm()); setSaved(null); return; }
    setForm({
      ...emptyForm(),
      applicantName: app.fullName || '',
      programme: app.programmeType || 'internship',
      department: app.internshipType || '',
      joiningDate: app.startDate || '',
      medium: app.mode === 'onsite' || app.mode === 'local' ? 'inperson' : 'online',
      recordedBy: form.recordedBy,
    });
    setSaved(null);
    try {
      const existing = await ims.internshipVerification(app.id);
      if (existing?.data) {
        setForm((prev) => ({ ...prev, ...existing.data, idLast4: existing.data.idLast4 || '' }));
        setSaved(existing.data);
      }
    } catch { /* a first slip for this applicant */ }
  };

  const save = async () => {
    if (!applicationId) { setError(hi ? 'पहले आवेदक चुनें।' : 'Choose an applicant first.'); return; }
    if (!form.applicantName.trim()) { setError(hi ? 'आवेदक का नाम लिखें।' : 'Enter the applicant name.'); return; }
    if (form.idLast4 && form.idLast4.replace(/\D/g, '').length !== 4) { setError(hi ? 'पहचान-पत्र के केवल अंतिम 4 अंक लिखें।' : 'Enter only the last four digits.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const res = await ims.saveInternshipVerification(applicationId, form);
      setSaved(res.data);
      setNotice(`${hi ? 'पर्ची जारी हुई' : 'Slip issued'} — ${res.data?.verificationNo || ''}`);
      load();
    } catch (e) {
      setError(e.message || (hi ? 'पर्ची सुरक्षित नहीं हो सकी' : 'Could not save the slip'));
    } finally { setBusy(false); }
  };

  const download = async () => {
    const slip = saved || form;
    try {
      const pdf = await buildVerificationSlipPdf(slip);
      pdf.save(verificationSlipName(slip.verificationNo));
    } catch {
      printVerificationSlip(slip);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return slips.slice(0, 50);
    return slips.filter((s) => [s.verificationNo, s.applicantName, s.applicationNo].join(' ').toLowerCase().includes(q)).slice(0, 50);
  }, [slips, query]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={hi ? 'पहचान सत्यापन पर्ची' : 'Identity verification slip'}
        subtitle={hi
          ? 'जॉइनिंग पर पहचान सत्यापन का अभिलेख — कार्यालय भरता है, क्रमांक स्वयं बनता है (SSF/VER/YY/NNNN)। दस्तावेज़ की कॉपी नहीं रखी जाती; केवल प्रकार और अंतिम 4 अंक।'
          : 'Office record of the identity check at joining. The number is issued automatically; only the document type and the last four digits are kept — never a copy.'}
        actions={<Button onClick={() => { setForm(emptyForm()); setSaved(null); setApplicationId(''); setNotice(''); }}>{hi ? 'नई पर्ची' : 'New slip'}</Button>}
      />

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {notice && <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{notice}</p>}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-black text-[#12345A]">{hi ? 'आवेदक चुनें' : 'Pick the applicant'}</h2>
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">VERIFICATION</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className={label}>{hi ? 'इंटर्नशिप आवेदन' : 'Internship application'}</span>
            <select className={input} value={applicationId} onChange={(e) => pickApplication(e.target.value)}>
              <option value="">{hi ? '— आवेदक चुनें —' : '— choose an applicant —'}</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {[a.applicationNo || '—', a.fullName, a.department || a.internshipType, a.status].filter(Boolean).join(' · ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className={label}>{hi ? 'सत्यापन क्रमांक' : 'Verification no.'}</span>
            <p className="rounded-xl border border-dashed border-amber-300 bg-amber-50 px-3 py-2 font-mono text-sm font-bold text-amber-700">
              {saved?.verificationNo || 'SSF/VER/____/____'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">1 · {hi ? 'आवेदक एवं कार्यक्रम' : 'Applicant & programme'}</h3>
        </div>
        <div>
          <span className={label}>{hi ? 'आवेदक का नाम' : 'Applicant name'} *</span>
          <input className={input} value={form.applicantName} onChange={(e) => set('applicantName', e.target.value)} />
        </div>
        <div>
          <span className={label}>{hi ? 'कार्यक्रम' : 'Programme'}</span>
          <input className={input} value={form.programme} onChange={(e) => set('programme', e.target.value)} placeholder="internship / volunteering / fellowship / research" />
        </div>
        <div>
          <span className={label}>{hi ? 'विभाग' : 'Department'}</span>
          <input className={input} value={form.department} onChange={(e) => set('department', e.target.value)} />
        </div>
        <div>
          <span className={label}>{hi ? 'जॉइनिंग तिथि' : 'Joining date'}</span>
          <input type="date" className={input} value={form.joiningDate || ''} onChange={(e) => set('joiningDate', e.target.value)} />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">2 · {hi ? 'सत्यापन का माध्यम एवं समय' : 'Medium & time'}</h3>
        </div>
        <div className="flex items-center gap-5">
          <Check checked={form.medium === 'online'} onChange={() => set('medium', 'online')}>{hi ? 'वीडियो कॉल (Online)' : 'Video call'}</Check>
          <Check checked={form.medium === 'inperson'} onChange={() => set('medium', 'inperson')}>{hi ? 'व्यक्तिगत रूप से' : 'In person'}</Check>
        </div>
        <div>
          <span className={label}>{hi ? 'दिनांक' : 'Date'}</span>
          <input type="date" className={input} value={form.verifiedOn || ''} onChange={(e) => set('verifiedOn', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={label}>{hi ? 'समय' : 'Time'}</span>
            <input className={input} value={form.verifiedTime || ''} onChange={(e) => set('verifiedTime', e.target.value)} placeholder="11:30 AM" />
          </div>
          <div>
            <span className={label}>{hi ? 'प्लेटफ़ॉर्म / स्थान' : 'Platform / place'}</span>
            <input className={input} value={form.platform || ''} onChange={(e) => set('platform', e.target.value)} placeholder="WhatsApp / Meet / office" />
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">3 · {hi ? 'दिखाया गया मूल पहचान-पत्र (कोई एक)' : 'Original identity document shown'}</h3>
        </div>
        <div className="sm:col-span-2 flex flex-wrap gap-x-5 gap-y-2">
          {Object.entries(ID_LABELS).map(([key, text]) => (
            <Check key={key} checked={form.idType === key} onChange={() => set('idType', key)}>{text}</Check>
          ))}
          {form.idType === 'other' && (
            <input className={`${input} max-w-[220px]`} value={form.idOther || ''} onChange={(e) => set('idOther', e.target.value)} placeholder={hi ? 'कौन-सा दस्तावेज़' : 'Which document'} />
          )}
        </div>
        <div>
          <span className={label}>{hi ? 'अंतिम 4 अंक (पूरा नंबर नहीं)' : 'Last four digits only'}</span>
          <input
            className={`${input} font-mono tracking-[.4em]`}
            inputMode="numeric"
            maxLength={4}
            value={form.idLast4 || ''}
            onChange={(e) => set('idLast4', e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="1234"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">4 · {hi ? 'जाँच के बिंदु' : 'Checks made'}</h3>
        </div>
        <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-x-6 gap-y-2">
          <Check checked={!!form.nameMatch} onChange={(v) => set('nameMatch', v)}>{hi ? 'नाम मिलान' : 'Name'}</Check>
          <Check checked={!!form.photoMatch} onChange={(v) => set('photoMatch', v)}>{hi ? 'फोटो मिलान' : 'Photo'}</Check>
          <Check checked={!!form.ageMatch} onChange={(v) => set('ageMatch', v)}>{hi ? 'जन्मतिथि / आयु (18+)' : 'Date of birth / age'}</Check>
          <Check checked={!!form.addressMatch} onChange={(v) => set('addressMatch', v)}>{hi ? 'पता मिलान' : 'Address'}</Check>
          <Check checked={!!form.signatureMatch} onChange={(v) => set('signatureMatch', v)}>{hi ? 'हस्ताक्षर मिलान' : 'Signature'}</Check>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <span className={label}>{hi ? 'असंगति / टिप्पणी (यदि कोई हो)' : 'Discrepancy, if any'}</span>
          <textarea rows={2} className={input} value={form.discrepancy || ''} onChange={(e) => set('discrepancy', e.target.value)} />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <Check checked={!!form.consentAccepted} onChange={(v) => set('consentAccepted', v)}>
            {hi
              ? 'आवेदक ने मूल पहचान-पत्र स्वयं दिखाया और सहमति दी कि केवल प्रकार व अंतिम 4 अंक दर्ज होंगे।'
              : 'The applicant showed the original document and consented to storing only the type and last four digits.'}
          </Check>
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">6 · {hi ? 'सत्यापनकर्ता (संस्था द्वारा अधिकृत)' : 'Verifier (authorised by the office)'}</h3>
        </div>
        <div>
          <span className={label}>{hi ? 'नाम' : 'Name'}</span>
          <input className={input} value={form.verifierName || ''} onChange={(e) => set('verifierName', e.target.value)} />
        </div>
        <div>
          <span className={label}>{hi ? 'पद' : 'Designation'}</span>
          <input className={input} value={form.verifierDesignation || ''} onChange={(e) => set('verifierDesignation', e.target.value)} placeholder="Programme Coordinator / HR" />
        </div>
        <div>
          <span className={label}>{hi ? 'सत्यापन स्थिति' : 'Verification status'}</span>
          <select className={input} value={form.status} onChange={(e) => set('status', e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([key, v]) => <option key={key} value={key}>{v.hi}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-[#176447]">7 · {hi ? 'अभिलेख प्रविष्टि (IMS)' : 'Record entry (IMS)'}</h3>
        </div>
        <div>
          <span className={label}>{hi ? 'प्रविष्टि करने वाला अधिकारी' : 'Entered by'}</span>
          <input className={input} value={form.recordedBy || ''} onChange={(e) => set('recordedBy', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <span className={label}>{hi ? 'कार्यालय नोट' : 'Office note'}</span>
          <input className={input} value={form.officeNote || ''} onChange={(e) => set('officeNote', e.target.value)} />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 mt-2 flex flex-wrap gap-3">
          <Button onClick={save} disabled={busy}>{busy ? (hi ? 'सुरक्षित हो रहा है…' : 'Saving…') : (hi ? 'पर्ची जारी करें' : 'Issue the slip')}</Button>
          <Button variant="ghost" onClick={download}>{hi ? 'A5 PDF डाउनलोड' : 'Download A5 PDF'}</Button>
          <Button variant="ghost" onClick={() => printVerificationSlip(saved || form)}>{hi ? 'प्रिंट' : 'Print'}</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-[#12345A]">{hi ? 'जारी पर्चियाँ' : 'Issued slips'} <span className="text-slate-400">({slips.length})</span></h3>
          <input className={`${input} max-w-[280px]`} placeholder={hi ? 'क्रमांक / नाम खोजें' : 'Search number or name'} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500">{hi ? 'अभी कोई पर्ची नहीं बनी।' : 'No slip issued yet.'}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">{hi ? 'क्रमांक' : 'Number'}</th>
                  <th className="py-2 pr-3">{hi ? 'आवेदक' : 'Applicant'}</th>
                  <th className="py-2 pr-3">{hi ? 'माध्यम' : 'Medium'}</th>
                  <th className="py-2 pr-3">{hi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-2 pr-3">{hi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="py-2 pr-3 font-mono text-xs text-slate-400">{s.applicationNo || '—'}</td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[#12354A]">{s.verificationNo || '—'}</td>
                    <td className="py-2 pr-3">{s.applicantName}</td>
                    <td className="py-2 pr-3 text-xs">{s.medium === 'online' ? (hi ? 'वीडियो कॉल' : 'Video call') : (hi ? 'व्यक्तिगत' : 'In person')}</td>
                    <td className="py-2 pr-3 text-xs">{s.verifiedOn || s.recordedOn || '—'}</td>
                    <td className="py-2 pr-3"><Badge status={s.status} label={STATUS_LABELS[s.status]?.en || s.status} /></td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        className="text-xs font-bold text-[#176447] underline"
                        onClick={() => { setSaved(s); setForm((prev) => ({ ...prev, ...s })); setApplicationId(s.applicationId || ''); }}
                      >
                        {hi ? 'खोलें' : 'Open'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
