// Public web edition of the Organisation Profile.
//
// Renders the same content model as the printed PDF (src/ims/orgProfileData.js),
// so a CSR team, department or donor can read the profile in the browser instead
// of downloading it, and the website can never drift from the document.
import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  Download, Eye, Languages, ShieldCheck, Building2, FileText, ArrowRight, CheckCircle2,
} from 'lucide-react';
import { PROFILE_DOC, PROFILE_RENDER } from '../ims/orgProfileData';
import logoImg from '../assets/new-logo.webp';

const PDF = {
  both: '/profile/ssf-organisation-profile-2027.pdf',
  en: '/profile/ssf-organisation-profile-2027.pdf',
  hi: '/profile/ssf-organisation-profile-2027-hindi.pdf',
};

const LANGS = [
  { id: 'both', label: 'English + हिंदी', short: 'Both' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'hi', label: 'हिंदी', short: 'हिं' },
];

/** Pick the right script for prose-like strings. */
function prose(value, lang) {
  if (lang === 'hi') return <span className="font-hindi">{value.hi}</span>;
  if (lang === 'en' || value.en === value.hi) return value.en;
  return (
    <>
      {value.en}
      <span className="mt-2.5 block font-hindi text-[.97em] leading-[1.85] text-[#4A5762]">{value.hi}</span>
    </>
  );
}

/** Inline bilingual value, collapsed when both scripts are identical. */
function bi(value, lang) {
  if (lang === 'hi') return <span className="font-hindi">{value.hi}</span>;
  if (lang === 'en' || value.en === value.hi) return value.en;
  return (
    <>
      {value.en}
      <span className="ml-2 font-hindi text-[.92em] text-[#54626E]">/ {value.hi}</span>
    </>
  );
}

const ui = (value, lang) => (lang === 'hi' ? <span className="font-hindi">{value.hi}</span> : value.en);

function Block({ b, lang }) {
  switch (b.type) {
    case 'para':
      return (
        <div className="mt-5">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <p className="mt-2.5 max-w-[74ch] text-[17px] leading-[1.85] text-[#1F2C36]">{prose(b.text, lang)}</p>
        </div>
      );
    case 'bullets':
      return (
        <div className="mt-5">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {b.items.map((i, n) => (
              <li key={n} className="relative pl-5 text-[15.5px] leading-7 text-[#22303A]">
                <span className="absolute left-0 top-3 h-1.5 w-1.5 rounded-full bg-[#B0862F]" />
                {prose(i, lang)}
              </li>
            ))}
          </ul>
        </div>
      );
    case 'checklist':
      return (
        <div className="mt-5">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className="mt-3 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {b.items.map((i, n) => (
              <div key={n} className="flex gap-2.5 text-[15.5px] leading-7 text-[#22303A]">
                <CheckCircle2 size={16} className="mt-1.5 shrink-0 text-[#176447]" />
                <span>{prose(i, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'kv':
      return (
        <div className="mt-5">
        {b.label && <p className="mb-2 text-[12px] font-black uppercase tracking-[.14em] text-[#176447]">{bi(b.label, lang)}</p>}
        <dl className="overflow-hidden rounded-xl border border-slate-200">
          {b.rows.map((r, n) => (
            <div key={n} className={`grid gap-1 px-5 py-3.5 sm:grid-cols-[minmax(160px,230px)_1fr] sm:gap-5 ${n % 2 ? '' : 'bg-[#F7FAFD]'}`}>
              <dt className="text-[14.5px] font-bold text-[#12345A]">{bi(r.l, lang)}</dt>
              <dd className="text-[15px] leading-6 text-[#22303A]">{bi(r.v, lang)}</dd>
            </div>
          ))}
        </dl>
        </div>
      );
    case 'finbars': {
      const num = (v) => Number(String(v).replace(/[^0-9.]/g, '')) || 0;
      const peak = Math.max(...b.rows.flatMap((r) => [num(r.income), num(r.spend)]), 1);
      const inr = (v) => `\u20b9${String(v).replace(/\.00$/, '')}`;
      return (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#FDFCF9] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-[12px] font-black uppercase tracking-[.16em] text-[#12345A]">{bi(b.label, lang)}</p>
            <p className="flex items-center gap-4 text-[12px] font-bold text-[#54626E]">
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#176447]" />{bi(b.legend.income, lang)}</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#B0862F]" />{bi(b.legend.spend, lang)}</span>
            </p>
          </div>
          <div className="mt-3 space-y-3">
            {b.rows.map((r) => (
              <div key={r.fy} className="grid items-center gap-2 sm:grid-cols-[64px_1fr_auto] sm:gap-3">
                <span className="text-[14.5px] font-black text-[#12345A]">{r.fy}</span>
                <span className="space-y-1.5">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 rounded-full bg-[#176447]" style={{ width: `${(num(r.income) / peak) * 100}%` }} />
                    <span className="whitespace-nowrap text-[13px] font-bold tabular-nums text-[#3D4B56]">{inr(r.income)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 rounded-full bg-[#B0862F]" style={{ width: `${(num(r.spend) / peak) * 100}%` }} />
                    <span className="whitespace-nowrap text-[13px] font-bold tabular-nums text-[#3D4B56]">{inr(r.spend)}</span>
                  </span>
                </span>
                <span className={`whitespace-nowrap justify-self-start rounded-full px-3 py-1 text-[13px] font-black sm:justify-self-end ${r.tone === 'up' ? 'bg-[#E4F2EA] text-[#14603F]' : 'bg-[#FBEAE5] text-[#9A3B2B]'}`}>{lang === 'hi' ? r.result.hi : r.result.en}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case 'table':
      return (
        <div className="mt-5">
          {b.label && <p className="mb-2 text-[12px] font-black uppercase tracking-[.14em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-[#12345A] text-white">
                <tr>{b.columns.map((c, n) => <th key={n} className="px-4 py-3 text-[13.5px] font-bold uppercase tracking-wider">{ui(c, lang)}</th>)}</tr>
              </thead>
              <tbody>
                {b.rows.map((r, n) => (
                  <tr key={n} className={n % 2 ? '' : 'bg-slate-50/60'}>
                    {r.map((c, k) => (
                      <td key={k} className={`px-4 py-3 align-top text-[14.5px] leading-6 text-[#22303A] ${k > 0 && /^[₹\d]/.test(c.en) ? 'whitespace-nowrap text-right tabular-nums' : ''}`}>
                        {bi(c, lang)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.note && <p className="mt-2 rounded-lg bg-[#F6F3EC] px-4 py-2.5 text-[13.5px] leading-6 text-[#3D4B56]">{prose(b.note, lang)}</p>}
        </div>
      );
    case 'press':
      return (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {b.items.map((c) => (
            <figure key={c.img} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex h-56 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#F7F5EF] p-2">
                <img src={c.img} alt={c.headline} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <figcaption>
                <p className="mt-2.5 text-[11px] font-black uppercase tracking-[.12em] text-[#176447]">{c.source}</p>
                <p className="mt-1 text-[14.5px] font-bold leading-6 text-[#12345A]">{c.headline}</p>
                <p className="mt-1 text-[13.5px] leading-6 text-[#3D4B56]">{bi({ en: c.en, hi: c.hi }, lang)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case 'cards':
      return (
        <div className="mt-5">
          {b.label && <p className="mb-2 text-[12px] font-black uppercase tracking-[.14em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className={`grid gap-3 ${b.cols === 1 ? '' : 'sm:grid-cols-2'}`}>
          {b.items.map((c, n) => (
            <div key={n} className={`rounded-xl border border-slate-200 border-l-[3px] p-4 ${c.badge ? 'border-l-[#B0862F]' : 'border-l-[#176447]'}`}>
              {c.badge && <span className="mb-1.5 inline-block rounded border border-[#E7D3A8] bg-[#F6EBD2] px-2 py-0.5 text-[9px] font-black uppercase tracking-[.1em] text-[#7A5A14]">{bi(c.badge, lang)}</span>}
              <p className="text-[15.5px] font-black text-[#12345A]">{bi(c.name, lang)}</p>
              <dl className="mt-2 space-y-1.5">
                {c.lines.map((ln, k) => (
                  <div key={k} className="grid grid-cols-[96px_1fr] gap-2.5 text-[14px] leading-7">
                    <dt className="font-bold uppercase tracking-wide text-[#64727E]">{ui(ln.l, lang)}</dt>
                    <dd className="text-[#22303A]">{bi(ln.v, lang)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          </div>
        </div>
      );
    case 'callout':
      return (
        <div className={`mt-5 rounded-xl px-5 py-4 ${b.tone === 'accent' ? 'bg-[#F6F3EC] border-l-[3px] border-l-[#B0862F]' : 'bg-[#EEF2F6] border-l-[3px] border-l-[#12345A]'}`}>
          {b.label && <p className="text-[12px] font-black uppercase tracking-[.18em] text-[#12345A]">{bi(b.label, lang)}</p>}
          <p className="mt-1 text-[15px] leading-7 text-[#22303A]">{prose(b.text, lang)}</p>
        </div>
      );
    case 'signoff':
      return (
        <div className="mt-6 grid gap-6 border-t border-slate-200 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-[14px] font-black text-[#12345A]">{bi(b.forLabel, lang)}</p>
            <div className="mt-2 h-9 max-w-[240px] border-b border-slate-400" />
            <p className="mt-2 text-[12px] font-bold uppercase tracking-[.08em] text-[#54626E]">{bi(b.role, lang)}</p>
          </div>
          <div className="text-[14px] leading-7 text-[#22303A] sm:text-right">
            <p>{bi(b.place, lang)}</p>
            <p>{bi(b.date, lang)}</p>
            {b.note && <p className="mt-2 text-[12px] leading-5 text-[#54626E]">{bi(b.note, lang)}</p>}
          </div>
        </div>
      );
    case 'quote':
      return (
        <blockquote className="mt-6 border-l-[3px] border-l-[#B0862F] pl-5 font-serif text-[16px] italic leading-8 text-[#12345A]">
          {prose(b.text, lang)}
        </blockquote>
      );
    case 'kpi':
    case 'facts':
      return (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {b.items.map((f, n) => (
            <div key={n} className="rounded-xl border border-slate-200 border-t-2 border-t-[#B0862F] bg-[#F6F3EC] px-2 py-3 text-center">
              <p className="font-serif text-[17px] font-bold text-[#12345A]">{ui(f.value, lang)}</p>
              <p className="mt-1 text-[10.5px] font-bold uppercase tracking-wider text-[#54626E]">{ui(f.label, lang)}</p>
            </div>
          ))}
        </div>
      );
    case 'steps':
      return (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {b.items.map((s, n) => (
            <div key={n} className="rounded-xl border border-slate-200 p-4">
              <p className="font-serif text-lg font-bold text-[#B0862F]">{String(n + 1).padStart(2, '0')}</p>
              <p className="mt-1 text-[15px] font-black text-[#12345A]">{bi(s.title, lang)}</p>
              <p className="mt-1 text-[14px] leading-6 text-[#3D4B56]">{prose(s.text, lang)}</p>
            </div>
          ))}
        </div>
      );
    case 'timeline':
      return (
        <ol className="mt-5 space-y-0">
          {b.items.map((m, n) => (
            <li key={n} className="grid gap-2 border-t border-dashed border-slate-200 py-3 first:border-t-0 sm:grid-cols-[84px_1fr]">
              <span className="font-serif text-[14.5px] font-bold text-[#12345A]">{m.year}</span>
              <div>
                <p className="text-[15px] font-black text-[#12345A]">{bi(m.title, lang)}</p>
                <p className="mt-0.5 text-[14px] leading-6 text-[#3D4B56]">{prose(m.text, lang)}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'links':
      return (
        <div className="mt-5">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {b.links.map((l, n) => (
              <a key={n} href={l.url} target="_blank" rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-2.5 text-[14.5px] hover:bg-slate-50">
                <span className="font-bold text-[#12345A]">{l.label}</span>
                <span className="truncate text-[13px] text-[#176447]">{l.url.replace(/^https?:\/\//, '')}</span>
              </a>
            ))}
          </div>
        </div>
      );
    case 'gallery':
      return (
        <div className="mt-6">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {b.items.map((g, n) => (
              <figure key={n} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img src={g.src} alt={g.caption.en} loading="lazy" className="h-44 w-full object-cover" />
                <figcaption className="px-3 py-2 text-[13px] font-semibold text-[#12345A]">{prose(g.caption, lang)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      );
    case 'years':
      return (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {b.items.map((y, n) => (
            <a key={n} href={y.url} target="_blank" rel="noreferrer"
              className="rounded-lg border border-slate-200 px-3 py-3 text-center hover:bg-slate-50">
              <span className="block font-serif text-[14.5px] font-bold text-[#12345A]">{y.year}</span>
              <span className="mt-0.5 block text-[11.5px] font-bold text-[#176447]">{lang === 'hi' ? 'देखें' : 'View'} →</span>
            </a>
          ))}
        </div>
      );
    case 'docCards':
      return (
        <div className="mt-5">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {b.items.map((d, n) => (
              <a key={n} href={d.url} target="_blank" rel="noreferrer"
                className="rounded-xl border border-slate-200 border-l-[3px] border-l-[#176447] px-4 py-3 hover:bg-slate-50">
                <div className="flex items-center justify-between gap-3">
                  <FileText size={15} className="text-[#B0862F]" />
                  <span className="rounded-full bg-[#F6F3EC] px-2.5 py-0.5 text-[10.5px] font-black uppercase tracking-wide text-[#176447]">{ui(d.tag, lang)}</span>
                </div>
                <p className="mt-1.5 text-[14.5px] font-black text-[#12345A]">{bi(d.name, lang)}</p>
                <p className="mt-1 text-[12px] font-bold text-[#176447]">{lang === 'hi' ? 'दस्तावेज़ देखें' : 'View document'} →</p>
              </a>
            ))}
          </div>
        </div>
      );
    case 'docRegister':
      return (
        <div className="mt-6">
          {b.label && <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447]">{bi(b.label, lang)}</p>}
          {b.intro && <p className="mt-2 max-w-3xl text-[14.5px] leading-7 text-[#53616C]">{bi(b.intro, lang)}</p>}
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-[#F6F3EC] text-[11px] font-black uppercase tracking-[.14em] text-[#176447]">
                  <th className="px-3 py-2">{lang === 'hi' ? 'दस्तावेज़' : 'Document'}</th>
                  <th className="px-3 py-2">{lang === 'hi' ? 'जारीकर्ता' : 'Issued by'}</th>
                  <th className="px-3 py-2">{lang === 'hi' ? 'वैधता' : 'Validity'}</th>
                  <th className="px-3 py-2">SHA-256</th>
                </tr>
              </thead>
              <tbody>
                {b.items.map((d, n) => (
                  <tr key={n} className="border-t border-slate-200 align-top">
                    <td className="px-3 py-2.5">
                      <a href={d.url} target="_blank" rel="noreferrer" className="text-[14px] font-black text-[#12345A] hover:text-[#176447]">
                        {bi(d.title, lang)}
                      </a>
                      <p className="mt-0.5 text-[11.5px] font-semibold text-[#54626E]">{d.reference} · {(d.bytes / 1024 / 1024).toFixed(2)} MB</p>
                      {d.access && (
                        <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-black uppercase tracking-[.08em] ${d.access.level === 'masked' ? 'bg-[#FBF0DC] text-[#7A5A14]' : 'bg-[#E8F2EC] text-[#14603F]'}`}>
                          {d.access.level === 'masked' ? 'masked copy' : 'open · no password'}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[13px] text-[#53616C]">{bi(d.authority, lang)}</td>
                    <td className="px-3 py-2.5 text-[13px] text-[#53616C]">{bi(d.validity, lang)}</td>
                    <td className="px-3 py-2.5">
                      <code title={d.sha256} className="whitespace-nowrap font-mono text-[11.5px] text-[#176447]">{d.sha256.slice(0, 12)}…</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'contents':
      return null; // the web edition has a sticky section index instead
    default:
      return null;
  }
}

export default function OrganisationProfilePage() {
  const [lang, setLang] = useState('en');
  const sections = PROFILE_RENDER.sections.filter((s) => s.id !== 'contents');
  const [active, setActive] = useState(sections[0]?.id);
  const sectionIds = sections.map((s) => s.id).join('|');

  useEffect(() => {
    const nodes = sectionIds.split('|').map((id) => document.getElementById(id)).filter(Boolean);
    if (!nodes.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const shown = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (shown[0]) setActive(shown[0].target.id);
      },
      { rootMargin: '-32% 0px -58% 0px', threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sectionIds]);
  const cover = PROFILE_RENDER.cover;
  const heroes = cover.heroes || [];
  // The web hero carries its own field photograph. The printed profile's cover
  // still uses heroes[0], so changing this one does not alter the PDF.
  const WEB_HERO = { src: "/images/real/education-outdoor-class.webp" };
  const heroPhoto = { ...WEB_HERO, caption: heroes.find((h) => h.src.includes("education-outdoor-class"))?.caption };

  return (
    <main className="relative min-h-screen bg-[#F1F5F9] text-[#1F2C36]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(900px_520px_at_12%_-8%,#E6EFF7,transparent),radial-gradient(760px_480px_at_88%_-4%,#E9F3ED,transparent),linear-gradient(180deg,#F7FAFC_0%,#EFF4F8_55%,#EDF2F7_100%)]" />
      {/* hero — the photograph is the Foundation's own field image, shown at a
          readable weight on the right; the text sits on a solid navy panel so
          neither has to fight the other. */}
      <section className="relative overflow-hidden bg-[#0B2643] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${heroPhoto?.src || ''}')` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2643] via-[#0B2643]/85 to-[#0B2643]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2643]/65 via-transparent to-[#0B2643]/25" />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 md:px-8 md:pb-20" style={{ paddingTop: 'calc(var(--ssf-header-h, 120px) + 28px)' }}>
          <div className="flex flex-wrap items-center gap-3">
            <img src={logoImg} alt="Swastik Srijan Foundation Samiti" className="h-14 w-14 rounded-xl bg-white/95 p-1 object-contain shadow-lg" />
            <div>
              <p className="font-serif text-[17px] font-bold leading-tight">Swastik Srijan Foundation Samiti</p>
              <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-white/60">
                Registered society · 05/22/03/11448/13 · Rewa, MP
              </p>
            </div>
            <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-[12px] font-black uppercase tracking-[.18em] text-[#E4C889]">
              {ui(cover.kicker, lang)}
            </span>
            <span className="font-mono text-[12px] text-white/60">{PROFILE_DOC.code}</span>
          </div>
          <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight md:text-5xl">
            {lang === 'hi' ? PROFILE_DOC.title.hi : PROFILE_DOC.title.en}
          </h1>
          <p className="mt-2 font-hindi text-lg font-semibold text-[#E4C889]">{PROFILE_DOC.org.hi}</p>
          <p className="mt-4 max-w-2xl text-[17.5px] leading-[1.75] text-white/85">{prose(PROFILE_DOC.subtitle, lang)}</p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <a href={PDF[lang]} download={PDF[lang].split('/').pop()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B0862F] px-5 py-3 text-sm font-bold text-white hover:bg-[#96701f]">
              <Download size={16} /> {lang === 'hi' ? 'PDF डाउनलोड करें' : 'Download the PDF'}
            </a>
            <a href={PDF[lang]} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-sm font-bold text-white hover:bg-white/10">
              <Eye size={16} /> {lang === 'hi' ? 'खोलें' : 'View'}
            </a>
            <Link to="/CSRPartnership"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20">
              {lang === 'hi' ? 'सीएसआर साझेदारी' : 'CSR partnership'} <ArrowRight size={16} />
            </Link>
            <div className="ml-auto flex items-center gap-1.5 rounded-xl bg-white/10 p-1">
              <Languages size={15} className="ml-2 text-white/70" />
              {LANGS.map((l) => (
                <button key={l.id} type="button" onClick={() => setLang(l.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[13px] font-bold ${lang === l.id ? 'bg-white text-[#12345A]' : 'text-white/80 hover:bg-white/10'}`}>
                  {l.short}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {cover.kpis.map((k, n) => (
              <div key={n} className="flex min-h-[78px] flex-col justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-3 backdrop-blur-sm">
                <p className="font-serif text-[19px] font-bold leading-tight text-white">{ui(k.value, lang)}</p>
                <p className="mt-1 text-[11.5px] font-bold uppercase tracking-[.12em] text-white/65">{ui(k.label, lang)}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-white/60">
            {heroPhoto?.caption && (
              <span>
                {lang === 'hi' ? 'छायाचित्र: ' : 'Photograph: '}
                {prose(heroPhoto.caption, lang)}
              </span>
            )}
            <span>
              {lang === 'hi' ? 'अद्यतन: 2 जनवरी 2027' : 'Last updated: 2 January 2027'}
            </span>
          </div>
        </div>
      </section>

      {/* body */}
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:px-8 lg:grid-cols-[240px_1fr]">
        {/* section index */}
        <aside className="hidden lg:block">
          <div className="sticky rounded-3xl bg-white/75 p-5 shadow-[0_20px_44px_-34px_rgba(11,38,67,.55)] ring-1 ring-[#E3EAF2] backdrop-blur-xl" style={{ top: 'calc(var(--ssf-header-h, 120px) + 12px)' }}>
            <p className="text-[12px] font-black uppercase tracking-[.18em] text-[#176447]">
              {lang === 'hi' ? 'विषय-सूची' : 'Contents'}
            </p>
            <nav className="mt-3 space-y-0.5">
              {sections.map((s, n) => (
                <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}
                  className={`flex gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] leading-5 transition ${active === s.id ? 'bg-white text-[#0B2643] shadow-[0_2px_10px_-6px_rgba(11,38,67,.5)] ring-1 ring-[#E3EAF2]' : 'text-[#3D4B56] hover:bg-white/70 hover:text-[#0B2643]'}`}>
                  <span className={`font-serif text-[11.5px] font-bold ${active === s.id ? 'text-[#96701F]' : 'text-[#B0862F]'}`}>{String(n + 1).padStart(2, '0')}</span>
                  <span className="font-semibold">{lang === 'hi' ? s.hi : s.en}</span>
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {sections.map((s, n) => (
              <a key={s.id} href={`#${s.id}`}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#0B2643] shadow-[0_2px_10px_-6px_rgba(11,38,67,.45)] ring-1 ring-[#E3EAF2]">
                <span className="font-serif text-[10.5px] font-bold text-[#B0862F]">{String(n + 1).padStart(2, '0')}</span>
                {lang === 'hi' ? s.hi : s.en}
              </a>
            ))}
          </div>
          {sections.map((s, n) => (
            <section key={s.id} id={s.id} className="rounded-[26px] bg-white p-6 shadow-[0_1px_0_rgba(255,255,255,.9)_inset,0_2px_3px_rgba(11,38,67,.04),0_28px_60px_-44px_rgba(11,38,67,.5)] ring-1 ring-[#E3EAF2] md:p-9 [&+&]:mt-6">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#F8EFDC] to-[#F0E0BC] font-serif text-[15px] font-bold text-[#7A5A14] ring-1 ring-[#E5D1A5]">
                  {String(n + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif text-[26px] font-bold leading-tight tracking-[-.01em] text-[#0B2643] md:text-[28px]">
                    {lang === 'hi' ? s.hi : s.en}
                  </h2>
                  {lang !== 'hi' && <p className="mt-1 font-hindi text-[15px] font-semibold leading-7 text-[#6B7A87]">{s.hi}</p>}
                  <div className="mt-4 h-px w-full bg-gradient-to-r from-[#D9C08A] via-[#E3EAF2] to-transparent" />
                </div>
              </div>
              {s.intro && <p className="mt-4 max-w-[74ch] text-[16px] leading-[1.8] text-[#46545F]">{prose(s.intro, lang)}</p>}
              {s.blocks.map((b, k) => <Block key={k} b={b} lang={lang} />)}
            </section>
          ))}

          {/* closing */}
          <section className="mt-5 overflow-hidden rounded-2xl bg-[#0B2643] p-7 text-center text-white">
            <Building2 size={26} className="mx-auto text-[#E4C889]" />
            <p className="mt-3 font-serif text-xl font-bold">{PROFILE_DOC.org.en}</p>
            <p className="mt-1 font-hindi text-sm text-white/70">{PROFILE_DOC.org.hi}</p>
            <p className="mx-auto mt-4 max-w-xl font-serif text-[17px] italic leading-8 text-white/85">{prose(PROFILE_RENDER.closing.statement, lang)}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <a href={PDF[lang]} download={PDF[lang].split('/').pop()} className="inline-flex items-center gap-2 rounded-xl bg-[#B0862F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#96701f]">
                <Download size={15} /> {lang === 'hi' ? 'PDF डाउनलोड' : 'Download PDF'}
              </a>
              <Link to="/CSRPartnership" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20">
                <ShieldCheck size={15} /> {lang === 'hi' ? 'सीएसआर साझेदारी' : 'Partnership desk'}
              </Link>
            </div>
            <p className="mt-5 font-mono text-[11.5px] text-white/45">
              {PROFILE_DOC.code} · {PROFILE_RENDER.closing.issued}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
