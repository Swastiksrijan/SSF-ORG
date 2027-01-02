import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { AlertCircle, CheckCircle2, Camera, Printer, ShieldCheck } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const field = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#12345A] outline-none transition focus:border-[#176447] focus:ring-2 focus:ring-[#176447]/10';
const label = 'text-[12px] font-black uppercase tracking-[.14em] text-[#176447]';
const button = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0c2948] disabled:cursor-not-allowed disabled:opacity-50';

const SCOPES = [
  ['web', 'Website, organisation profile and printed reports', 'वेबसाइट, संस्था परिचय एवं मुद्रित प्रतिवेदन'],
  ['social', 'Social media posts of the Foundation', 'संस्था के सोशल मीडिया पोस्ट'],
  ['internal', 'Internal records only — not published', 'केवल आंतरिक अभिलेख — प्रकाशित नहीं'],
];

const emptyConsent = {
  guardianName: '', relation: '', childName: '', school: '', eventName: '', eventDate: '',
  email: '', phone: '', scopes: ['web'], signature: '', declaration: false, website: '',
};

export default function PhotoConsent() {
  const [tab, setTab] = useState('consent');
  const [form, setForm] = useState(emptyConsent);
  const [removal, setRemoval] = useState({ name: '', relation: '', email: '', phone: '', photo: '', seen: '', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setR = (k) => (e) => setRemoval((f) => ({ ...f, [k]: e.target.value }));
  const toggleScope = (id) => setForm((f) => ({
    ...f,
    scopes: f.scopes.includes(id) ? f.scopes.filter((x) => x !== id) : [...f.scopes, id],
  }));

  const submitConsent = async (e) => {
    e.preventDefault();
    setError('');
    if (form.guardianName.trim().length < 2) return setError('Please enter the guardian’s name.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (form.signature.trim().length < 2) return setError('Please type the name of the person giving consent.');
    if (!form.declaration) return setError('Please confirm the declaration before submitting.');
    if (!form.scopes.length) return setError('Please choose at least one permitted use.');

    setBusy(true);
    try {
      const scopeText = SCOPES.filter(([id]) => form.scopes.includes(id)).map(([, en]) => en).join('; ');
      const description = [
        `Guardian: ${form.guardianName} (${form.relation || 'relation not stated'})`,
        `Child: ${form.childName || 'not stated'}`,
        `School / village: ${form.school || 'not stated'}`,
        `Event: ${form.eventName || 'not stated'}${form.eventDate ? ` on ${form.eventDate}` : ''}`,
        `Permitted use: ${scopeText}`,
        `Consent recorded through the website on ${new Date().toISOString().slice(0, 10)}.`,
      ].join('\n');

      const res = await fetch(`${API_BASE_URL}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.guardianName,
          email: form.email,
          phone: form.phone,
          category: 'photo_consent',
          subject: `Photo consent — ${form.childName || form.guardianName} — ${form.eventName || 'event not stated'}`,
          description,
          website: form.website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Submission failed. Please try again.');
      setDone({ kind: 'consent', ...data, scopeText, snapshot: { ...form } });
      setForm(emptyConsent);
    } catch (err) {
      setError(err.message || 'Unable to submit right now.');
    } finally {
      setBusy(false);
    }
  };

  const submitRemoval = async (e) => {
    e.preventDefault();
    setError('');
    if (!removal.photo.trim()) return setError('Please describe the photograph or paste its link.');
    if (!/^\S+@\S+\.\S+$/.test(removal.email.trim())) return setError('Please enter a valid email address.');

    setBusy(true);
    try {
      const description = [
        `Photograph: ${removal.photo}`,
        `Where it was seen: ${removal.seen || 'not stated'}`,
        `Requester: ${removal.name || 'not stated'} (${removal.relation || 'relation not stated'})`,
        removal.message ? `Note: ${removal.message}` : '',
      ].filter(Boolean).join('\n');

      const res = await fetch(`${API_BASE_URL}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: removal.name || 'Photo removal request',
          email: removal.email,
          phone: removal.phone,
          category: 'photo_removal',
          subject: `Photo removal request — ${removal.photo}`.slice(0, 180),
          description,
          website: removal.website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Submission failed. Please try again.');
      setDone({ kind: 'removal', ...data });
      setRemoval({ name: '', relation: '', email: '', phone: '', photo: '', seen: '', message: '', website: '' });
    } catch (err) {
      setError(err.message || 'Unable to submit right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F7FA] pb-16 pt-32 text-[#12345A]">
      <section className="bg-[#12345A] text-white ssf-hero-top print:hidden">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#F7A814]">Swastik Srijan Foundation Samiti</p>
          <h1 className="mt-3 text-3xl font-black sm:text-5xl ssf-hero-title">Photograph consent & removal</h1>
          <p className="mt-3 max-w-3xl text-lg text-white/85">छायाचित्र सहमति एवं हटाने का अनुरोध</p>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/75">
            A guardian can record consent for a child’s photograph here, and anyone shown in a photograph can ask for it to be
            taken down. Both actions create a numbered record and an email acknowledgement.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-9 sm:px-8 lg:grid-cols-[.95fr_1.05fr]">
        <section className="space-y-5 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-[.16em] text-[#176447]">The rule, in one paragraph</h2>
            <p className="mt-3 text-sm leading-7 text-[#53616C]">
              A child’s face is published only when a parent or guardian has agreed, in writing, to the specific use. Agreement is
              asked for at the camp or school, and recorded here. A photograph is not published merely because it was taken.
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-[#53616C]">
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-[#176447]" /> Never published: a child’s name with a face, a house number, a health condition, or an image taken without agreement.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-[#176447]" /> Agreement can be withdrawn at any time, for any reason, without giving one.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-[#176447]" /> A removal request is actioned within seven days, and the reply states what was removed and from where.</li>
              <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-[#176447]" /> Records of consent are kept for as long as the photograph stays published, and one year after.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#176447]/25 bg-[#EAF2EE] p-6">
            <h2 className="text-sm font-black uppercase tracking-[.16em] text-[#176447]">In a village, on paper</h2>
            <p className="mt-3 text-sm leading-7 text-[#33424E]">
              Where a guardian cannot use this form, the field worker writes the same details on the printed consent slip, the
              guardian signs it, and the slip goes into the programme file. The slip carries the same headings as this form, so a
              partner can compare the two.
            </p>
            <a href="/profile/documents/legal/SSF-Photo-Consent-Slip.pdf" className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[#176447] hover:underline">
              Consent slip (print) →
            </a>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-[.16em] text-[#176447]">Questions</h2>
            <p className="mt-3 text-sm leading-7 text-[#53616C]">
              Write to <strong>info@swastiksrijan.org</strong> or call <strong>+91 97183 46691</strong>. A complaint about a
              photograph can also be filed on the <Link to="/ComplaintGrievance" className="font-bold text-[#176447] hover:underline">grievance page</Link>.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:hidden">
          <div className="flex gap-2 rounded-xl bg-[#F5F7FA] p-1">
            {[['consent', 'Give consent'], ['removal', 'Ask for removal']].map(([id, text]) => (
              <button key={id} type="button" onClick={() => { setTab(id); setDone(null); setError(''); }}
                className={`flex-1 rounded-lg px-3 py-2 text-[12.5px] font-black uppercase tracking-wide transition ${tab === id ? 'bg-[#12345A] text-white' : 'text-[#12345A] hover:bg-white'}`}>
                {text}
              </button>
            ))}
          </div>

          {error && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
            </p>
          )}

          {done && (
            <div className="mt-4 rounded-xl border border-[#176447]/30 bg-[#EAF2EE] p-4">
              <p className="flex items-center gap-2 text-sm font-black text-[#176447]">
                <CheckCircle2 size={16} /> {done.kind === 'consent' ? 'Consent recorded' : 'Request recorded'}
              </p>
              <p className="mt-2 text-sm text-[#33424E]">
                Reference <strong>{done.reference || '—'}</strong>
                {done.kind === 'consent' ? ' · a copy has been emailed to you.' : ' · removal is actioned within seven days.'}
              </p>
              {done.kind === 'consent' && (
                <button type="button" onClick={() => window.print()} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#176447]/40 px-3 py-2 text-[12.5px] font-black text-[#176447]">
                  <Printer size={14} /> Print the consent slip
                </button>
              )}
            </div>
          )}

          {tab === 'consent' ? (
            <form onSubmit={submitConsent} className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><span className={label}>Guardian’s name *</span><input className={field} value={form.guardianName} onChange={set('guardianName')} placeholder="माता-पिता / संरक्षक का नाम" /></div>
                <div><span className={label}>Relation</span><input className={field} value={form.relation} onChange={set('relation')} placeholder="Mother / Father / Guardian" /></div>
                <div><span className={label}>Child’s name</span><input className={field} value={form.childName} onChange={set('childName')} placeholder="बच्चे का नाम" /></div>
                <div><span className={label}>School / village</span><input className={field} value={form.school} onChange={set('school')} placeholder="विद्यालय / गाँव" /></div>
                <div><span className={label}>Event</span><input className={field} value={form.eventName} onChange={set('eventName')} placeholder="Health camp, class, plantation…" /></div>
                <div><span className={label}>Date</span><input type="date" className={field} value={form.eventDate} onChange={set('eventDate')} /></div>
                <div><span className={label}>Email *</span><input type="email" className={field} value={form.email} onChange={set('email')} placeholder="you@example.com" /></div>
                <div><span className={label}>Phone</span><input className={field} value={form.phone} onChange={set('phone')} placeholder="+91" /></div>
              </div>

              <div>
                <span className={label}>What the photograph may be used for *</span>
                <div className="mt-2 space-y-2">
                  {SCOPES.map(([id, en, hi]) => (
                    <label key={id} className="flex items-start gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#33424E]">
                      <input type="checkbox" checked={form.scopes.includes(id)} onChange={() => toggleScope(id)} className="mt-1" />
                      <span>{en}<span className="block text-[12px] text-slate-500">{hi}</span></span>
                    </label>
                  ))}
                </div>
              </div>

              <div><span className={label}>Name of person giving consent *</span><input className={field} value={form.signature} onChange={set('signature')} placeholder="Type the full name" /></div>

              <label className="flex items-start gap-2 rounded-lg bg-[#F5F7FA] p-3 text-[13.5px] leading-6 text-[#33424E]">
                <input type="checkbox" checked={form.declaration} onChange={(e) => setForm((f) => ({ ...f, declaration: e.target.checked }))} className="mt-1" />
                <span>
                  I am the parent or guardian of this child, I have read what the photograph may be used for, and I understand that I
                  can withdraw this consent at any time.
                  <span className="mt-1 block text-[12px] text-slate-500">मैं इस बच्चे का माता-पिता/संरक्षक हूँ, मैंने उपयोग की शर्तें पढ़ी हैं और मैं कभी भी सहमति वापस ले सकता/सकती हूँ।</span>
                </span>
              </label>

              <input type="text" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <button className={button} disabled={busy}>{busy ? 'Submitting…' : 'Record consent'}</button>
            </form>
          ) : (
            <form onSubmit={submitRemoval} className="mt-5 space-y-4">
              <div><span className={label}>Which photograph *</span><input className={field} value={removal.photo} onChange={setR('photo')} placeholder="Paste the page link, or describe the photo" /></div>
              <div><span className={label}>Where you saw it</span><input className={field} value={removal.seen} onChange={setR('seen')} placeholder="Website / Facebook / printed report" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><span className={label}>Your name</span><input className={field} value={removal.name} onChange={setR('name')} /></div>
                <div><span className={label}>Relation to the person shown</span><input className={field} value={removal.relation} onChange={setR('relation')} placeholder="Self / Parent / Guardian" /></div>
                <div><span className={label}>Email *</span><input type="email" className={field} value={removal.email} onChange={setR('email')} /></div>
                <div><span className={label}>Phone</span><input className={field} value={removal.phone} onChange={setR('phone')} /></div>
              </div>
              <div><span className={label}>Anything we should know</span><textarea rows={3} className={field} value={removal.message} onChange={setR('message')} /></div>
              <input type="text" value={removal.website} onChange={setR('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <button className={button} disabled={busy}>{busy ? 'Submitting…' : 'Request removal'}</button>
              <p className="text-[13.5px] leading-6 text-slate-500">
                You do not have to give a reason. The photograph is removed within seven days and you receive a reply saying what was
                removed and from which page.
              </p>
            </form>
          )}
        </section>
      </div>

      {done && done.kind === 'consent' && (
        <section className="hidden print:block print:p-8">
          <h1 className="text-xl font-black">Swastik Srijan Foundation Samiti — Photograph consent slip</h1>
          <p className="mt-1 text-sm">Reference: {done.reference} · Registration 05/22/03/11448/13</p>
          <table className="mt-5 w-full border-collapse text-sm">
            <tbody>
              {[
                ['Guardian', `${done.snapshot.guardianName} (${done.snapshot.relation || 'relation not stated'})`],
                ['Child', done.snapshot.childName || '—'],
                ['School / village', done.snapshot.school || '—'],
                ['Event', `${done.snapshot.eventName || '—'}${done.snapshot.eventDate ? ` · ${done.snapshot.eventDate}` : ''}`],
                ['Permitted use', done.scopeText],
                ['Contact', `${done.snapshot.email}${done.snapshot.phone ? ` · ${done.snapshot.phone}` : ''}`],
              ].map(([k, v]) => (
                <tr key={k}><td className="border border-slate-300 px-3 py-2 font-bold">{k}</td><td className="border border-slate-300 px-3 py-2">{v}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-sm leading-7">
            I am the parent or guardian of the child named above. I agree that the photograph taken at the event may be used for the
            purposes ticked above. I understand that I may withdraw this consent at any time by writing to
            info@swastiksrijan.org, and that the photograph will be removed within seven days.
          </p>
          <p className="mt-8 text-sm">Signature of guardian: ___________________________   Date: ____________</p>
          <p className="mt-6 text-xs text-slate-600">A copy is kept in the programme file. Consent is recorded against the numbered reference above.</p>
        </section>
      )}
    </main>
  );
}
