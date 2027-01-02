// SSF Organisation Profile → branded, bilingual institutional PDF.
//
// The document is built for EXTERNAL audiences (CSR, government, funders).
// It carries no internal software/IMS branding and no page is left with an
// orphaned heading or a mid-sentence cut.
//
// We deliberately do NOT draw Devanagari with jsPDF: jsPDF has no Indic
// shaping, so Hindi conjuncts break. Instead we lay the document out as real
// HTML (the browser shapes Devanagari perfectly), rasterise it with
// html2canvas, and slice the tall canvas into A4 pages. Slicing happens at
// safe element boundaries (never through a line of text), and the running
// header/footer (chapter name, organisation, page n / N) is stamped with
// jsPDF per page. Link blocks get jsPDF clickable-link annotations over the
// rasterised rows.
//
// The printed Contents page carries real page numbers: the body is mounted,
// measured, the numbers are written into the DOM, and only then rasterised —
// see planPages() / fillTocPages().
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import logoImg from '../assets/new-logo.webp';
import devaRegularUrl from '../assets/fonts/NotoSansDevanagari-Regular.ttf?url';
import devaBoldUrl from '../assets/fonts/NotoSansDevanagari-Bold.ttf?url';
import { PROFILE_DOC, PROFILE_RENDER } from './orgProfileData';

const NAVY = '#12345A';
const NAVY_DEEP = '#0B2643';
const GREEN = '#176447';
const GOLD = '#B0862F';
const SAND = '#F6F3EC';
const SAND_2 = '#EEF2F6';
const INK = '#26343D';
const WATERMARK = logoImg;
const MUTED = '#5A6B78';
const LINE = '#DCE3E9';

const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const MARGIN_MM = 12;
const FOOTER_MM = 12;
const BODY_MM = PAGE_H_MM - MARGIN_MM - FOOTER_MM; // usable slice height
const IMG_W_MM = PAGE_W_MM - 2 * MARGIN_MM; // rendered body image width (inset by margins)
const PAGE_W_PX = 794; // A4 @ 96dpi
const PAGE_BODY_PX = Math.round(BODY_MM * (PAGE_W_PX / PAGE_W_MM)); // usable px per page

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// Devanagari font as a data URL, embedded once. Bundling the font with the app
// (rather than a Google Fonts CDN at raster time) guarantees Hindi shapes
// correctly even offline or on a network that blocks fonts.googleapis.com.
let devaFontCss = null;
async function devaFontFaceCss() {
  if (devaFontCss != null) return devaFontCss;
  const toData = async (url) => {
    const res = await fetch(url);
    const buf = new Uint8Array(await res.arrayBuffer());
    let s = '';
    const CH = 0x8000;
    for (let i = 0; i < buf.length; i += CH) s += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
    return `data:font/ttf;base64,${btoa(s)}`;
  };
  try {
    const [reg, bold] = await Promise.all([toData(devaRegularUrl), toData(devaBoldUrl)]);
    devaFontCss = `@font-face{font-family:'SSFDevanagari';src:url(${reg}) format('truetype');font-weight:400;font-style:normal;}
      @font-face{font-family:'SSFDevanagari';src:url(${bold}) format('truetype');font-weight:700;font-style:normal;}`;
  } catch {
    devaFontCss = '';
  }
  return devaFontCss;
}

// Render a bilingual string for the chosen output language.
function pick(en, hi, lang) {
  if (lang === 'hi') return hi;
  if (lang === 'both') return `${en} <span class="hi-inline">/ ${hi}</span>`;
  return en;
}
const t = (obj, lang) => pick(esc(obj.en), esc(obj.hi), lang);
// Hindi-only variant, used where the two scripts must not run together
// (Devanagari never takes uppercase or wide tracking).
const hiOf = (obj) => esc(obj.hi);

// Interface labels (uppercase chips, KPI captions, table of contents) stay in
// one script: a Devanagari run inside wide-tracked uppercase type looks broken,
// and the Hindi reader already has the Hindi title beside it.
const ui = (en, hi, lang) => (lang === 'hi' ? hi : en);

// Inline bilingual value: "English / हिंदी", collapsed to a single string when
// both scripts carry the same text (numbers, IDs, addresses), so an ID is never
// printed twice.
function bi(obj, lang) {
  if (lang === 'hi') return esc(obj.hi);
  if (lang === 'en' || obj.en === obj.hi) return esc(obj.en);
  return `${esc(obj.en)} <span class="hi-inline">/ ${esc(obj.hi)}</span>`;
}

// Stacked bilingual: English on the line, Hindi beneath it in a lighter cut.
// Used for list items, captions and other narrow columns where an inline slash
// would wrap into an unreadable block.
function stacked(obj, lang) {
  if (lang === 'hi') return esc(obj.hi);
  if (lang === 'en' || obj.en === obj.hi) return esc(obj.en);
  return `${esc(obj.en)}<span class="hi-stack">${esc(obj.hi)}</span>`;
}

// Long prose: English paragraph, then the Hindi rendering as its own paragraph.
function prose(obj, lang) {
  const en = `<p class="para-text">${esc(obj.en)}</p>`;
  const hi = `<p class="para-text hi-para">${esc(obj.hi)}</p>`;
  if (lang === 'hi') return hi;
  if (lang === 'en' || obj.en === obj.hi) return en;
  return en + hi;
}

// ── block renderers ─────────────────────────────────────────────────────────
function renderBlock(b, lang) {
  switch (b.type) {
    case 'para':
      return `<div class="blk para" data-safe>
        ${b.label ? `<div class="para-label">${bi(b.label, lang)}</div>` : ''}
        ${prose(b.text, lang)}
      </div>`;
    case 'bullets':
      return `<div class="blk bullets" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <ul>${b.items.map((i) => `<li data-safe>${stacked(i, lang)}</li>`).join('')}</ul>
      </div>`;
    case 'checklist':
      return `<div class="blk checklist" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <div class="check-grid">${b.items.map((i) => `<div class="check-row" data-safe>
          <span class="check-mark">✓</span><span class="check-text">${stacked(i, lang)}</span>
        </div>`).join('')}</div>
      </div>`;
    case 'kv':
      return `<div class="blk kv" data-safe>${b.rows.map((r) => `<div class="kvrow">
        <div class="kv-label">${bi(r.l, lang)}</div>
        <div class="kv-value">${bi(r.v, lang)}</div>
      </div>`).join('')}</div>`;
    case 'table': {
      const cls = `t${b.cols || b.columns.length}`;
      return `<div class="blk tablewrap" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <table class="${cls}">
          <thead><tr>${b.columns.map((c) => `<th>${ui(c.en, c.hi, lang)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${bi(c, lang)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        ${b.note ? `<div class="table-note">${prose(b.note, lang)}</div>` : ''}
      </div>`;
    }
    case 'finbars': {
      const num = (v) => Number(String(v).replace(/[^0-9.]/g, '')) || 0;
      const peak = Math.max(...b.rows.flatMap((r) => [num(r.income), num(r.spend)]), 1);
      const inr = (v) => `\u20b9${String(v).replace(/\.00$/, '')}`;
      return `<div class="blk fin" data-safe>
        <div class="fin-head">
          <span class="fin-title">${bi(b.label, lang)}</span>
          <span class="fin-legend">
            <span><i class="sw inc"></i>${bi(b.legend.income, lang)}</span>
            <span><i class="sw exp"></i>${bi(b.legend.spend, lang)}</span>
          </span>
        </div>
        ${b.rows.map((r) => `<div class="fin-row">
          <span class="fin-fy">${esc(r.fy)}</span>
          <span class="fin-bars">
            <span class="fin-line"><i class="fin-fill inc" style="width:${(num(r.income) / peak) * 100}%"></i><b>${inr(r.income)}</b></span>
            <span class="fin-line"><i class="fin-fill exp" style="width:${(num(r.spend) / peak) * 100}%"></i><b>${inr(r.spend)}</b></span>
          </span>
          <span class="fin-res ${r.tone === 'up' ? 'up' : 'down'}">${lang === 'hi' ? esc(r.result.hi) : esc(r.result.en)}</span>
        </div>`).join('')}
      </div>`;
    }
    case 'press': {
      return `<div class="press-grid">${b.items.map((c) => `<figure class="press-card" data-safe>
        <div class="press-frame"><img src="${esc(c.img)}" alt="" /></div>
        <figcaption>
          <div class="press-source">${esc(c.source)}</div>
          <div class="press-headline">${esc(c.headline)}</div>
          <div class="press-cap">${bi({ en: c.en, hi: c.hi }, lang)}</div>
        </figcaption>
      </figure>`).join('')}</div>`;
    }
    case 'cards': {
      const cols = b.cols || 1;
      const head = b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : '';
      // Label and grid share one wrapper so a page break can never leave the
      // label stranded at the foot of a page without its cards.
      return `<div class="blk card-block" data-safe>${head}<div class="card-grid c${cols}">${b.items.map((c) => `<div class="blk card${c.badge ? ' has-badge' : ''}" data-safe>
        ${c.badge ? `<span class="card-badge">${bi(c.badge, lang)}</span>` : ''}
        <div class="card-name">${bi(c.name, lang)}</div>
        <div class="card-lines">${c.lines.map((ln) => `<div class="card-line">
          <span class="cl-label">${ui(ln.l.en, ln.l.hi, lang)}</span>
          <span class="cl-value">${bi(ln.v, lang)}</span>
        </div>`).join('')}</div>
      </div>`).join('')}</div></div>`;
    }
    case 'callout':
      return `<div class="blk callout${b.tone === 'accent' ? ' accent' : b.tone === 'muted' ? ' muted' : ''}" data-safe>
        ${b.label ? `<div class="callout-label">${bi(b.label, lang)}</div>` : ''}
        ${prose(b.text, lang)}
      </div>`;
    case 'signoff':
      return `<div class="blk signoff" data-safe>
        <div class="so-sign">
          <div class="so-for">${bi(b.forLabel, lang)}</div>
          <div class="so-line"></div>
          <div class="so-role">${bi(b.role, lang)}</div>
        </div>
        <div class="so-meta">
          <div>${bi(b.place, lang)}</div>
          <div>${bi(b.date, lang)}</div>
          ${b.note ? `<div class="so-note">${bi(b.note, lang)}</div>` : ''}
        </div>
      </div>`;
    case 'quote':
      return `<div class="blk quote" data-safe>
        <div class="quote-mark">“</div>
        ${prose(b.text, lang)}
      </div>`;
    case 'links':
      return `<div class="blk links" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <div class="link-grid">${b.links.map((ln, i) => `<a class="link-row" data-safe data-link="${esc(ln.url)}" data-link-i="${i}">
          <span class="link-name">${esc(ln.label)}</span>
          <span class="link-url">${esc(ln.url.replace(/^https?:\/\//, ''))}</span>
        </a>`).join('')}</div>
      </div>`;
    case 'facts':
    case 'kpi':
      return `<div class="blk ${b.type === 'kpi' ? 'kpi' : 'facts'}" data-safe>${b.items.map((f) => `<div class="fact" data-safe>
        <div class="fact-value">${ui(f.value.en, f.value.hi, lang)}</div>
        <div class="fact-label">${ui(f.label.en, f.label.hi, lang)}</div>
      </div>`).join('')}</div>`;
    case 'steps':
      return `<div class="blk steps" data-safe><div class="step-grid">${b.items.map((s, i) => `<div class="step" data-safe>
        <div class="step-num">${String(i + 1).padStart(2, '0')}</div>
        <div class="step-body">
          <div class="step-title">${bi(s.title, lang)}</div>
          <div class="step-text">${stacked(s.text, lang)}</div>
        </div>
      </div>`).join('')}</div></div>`;
    case 'timeline':
      return `<div class="blk timeline" data-safe>${b.items.map((m) => `<div class="tl-row" data-safe>
        <div class="tl-year">${esc(m.year)}</div>
        <div class="tl-dot"></div>
        <div class="tl-body">
          <div class="tl-title">${bi(m.title, lang)}</div>
          <div class="tl-text">${stacked(m.text, lang)}</div>
        </div>
      </div>`).join('')}</div>`;
    case 'contents':
      return `<div class="blk toc" data-safe>${PROFILE_RENDER.sections
        .filter((s) => s.id !== 'contents')
        .map((s, i) => `<div class="toc-row" data-safe>
          <span class="toc-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="toc-name">${esc(s.en)}<span class="toc-hi">${hiOf(s)}</span></span>
          <span class="toc-dots"></span>
          <span class="toc-page" data-toc-page="${s.id}">—</span>
        </div>`).join('')}</div>`;
    case 'gallery': {
      const cols = b.cols || 3;
      return `<div class="blk gallery" data-safe${b.breakBefore ? ' data-break-before="1"' : ''}>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <div class="gal-grid g${cols}">${b.items.map((g) => `<figure class="gal-item" data-safe>
          <div class="gal-img" style="background-image:url('${esc(g.src)}')"></div>
          <figcaption>${stacked(g.caption, lang)}</figcaption>
        </figure>`).join('')}</div>
      </div>`;
    }
    case 'years':
      return `<div class="blk years" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <div class="yr-grid">${b.items.map((y) => `<a class="yr-chip" data-safe data-link="${esc(y.url)}">
          <div class="yr-year">${esc(y.year)}</div>
          <div class="yr-open">${lang === 'hi' ? 'देखें' : 'View'} →</div>
        </a>`).join('')}</div>
      </div>`;
    case 'docCards':
      return `<div class="blk docs" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        <div class="doc-grid">${b.items.map((d) => `<a class="doc-card" data-safe data-link="${esc(d.url)}">
          <div class="doc-card-top"><span class="doc-icon">▤</span><span class="doc-tag">${ui(d.tag.en, d.tag.hi, lang)}</span></div>
          <div class="doc-name">${bi(d.name, lang)}</div>
          <div class="doc-open">${lang === 'hi' ? 'दस्तावेज़ देखें' : 'View document'} →</div>
        </a>`).join('')}</div>
      </div>`;
    case 'docRegister':
      return `<div class="blk tablewrap" data-safe>
        ${b.label ? `<div class="block-label">${bi(b.label, lang)}</div>` : ''}
        ${b.intro ? `<div class="table-note">${prose(b.intro, lang)}</div>` : ''}
        <table class="t4">
          <thead><tr>
            <th>${ui('Document', 'दस्तावेज़', lang)}</th>
            <th>${ui('Issued by', 'जारीकर्ता', lang)}</th>
            <th>${ui('Validity', 'वैधता', lang)}</th>
            <th>SHA-256</th>
          </tr></thead>
          <tbody>${b.items.map((d) => `<tr>
            <td><a class="doc-link" data-link="${esc(d.url)}">${bi(d.title, lang)}</a><span class="doc-ref">${esc(d.reference)}${d.access ? ` · ${esc(d.access[lang] || d.access.en)}` : ''}</span></td>
            <td>${bi(d.authority, lang)}</td>
            <td>${bi(d.validity, lang)}</td>
            <td><span class="hash">${esc(d.sha256.slice(0, 16))}</span></td>
          </tr>`).join('')}</tbody>
        </table>
      </div>`;
    case 'signature':
      // Intentionally not used: this is a professional institutional profile,
      // not a signed certificate — no Authorised Signatory / seal block.
      return '';
    default:
      return '';
  }
}

// ── cover ───────────────────────────────────────────────────────────────────
const T2 = (en, hi) => ({ en, hi });

function renderCover(lang) {
  const c = PROFILE_RENDER.cover;
  const heroes = c.heroes || [];
  const kpis = c.kpis || [];
  const chips = ['CSR-1 Registered', '12AB', '80G (Provisional)', 'NGO Darpan', 'PAN AAKAS7123H'];
  return `<div class="cover" data-safe>
    <div class="cover-band">
      <div class="cover-band-left">
        <img class="cover-logo" src="${logoImg}" alt="SSF" />
        <div class="cover-orgwrap">
          <div class="cover-org-en">${esc(PROFILE_DOC.org.en)}</div>
          <div class="cover-org-hi">${esc(PROFILE_DOC.org.hi)}</div>
          <div class="cover-tagline">${ui(c.tagline.en, c.tagline.hi, lang)}</div>
        </div>
      </div>
      <div class="cover-edition">
        <div class="cover-edition-top">${ui(c.edition.en, c.edition.hi, lang)}</div>
        <div class="cover-edition-rule"></div>
        <div class="cover-edition-org">Estd. 2013 &nbsp;·&nbsp; Rewa, MP &nbsp;·&nbsp; Delivery: Rewa district &amp; Delhi-NCR</div>
      </div>
    </div>

    <div class="cover-titlewrap">
      <div class="cover-kicker">${ui(c.kicker.en, c.kicker.hi, lang)}</div>
      <h1 class="cover-title">${lang === 'hi' ? esc(c.title.hi) : esc(c.title.en)}</h1>
      <div class="cover-title-hi">${lang === 'hi' ? esc(PROFILE_DOC.org.en) : `${esc(c.title.hi)} · ${esc(c.edition.hi)}`}</div>
      <div class="cover-sub">${bi(PROFILE_DOC.subtitle, lang)}</div>
    </div>

    <div class="cover-heroes">
      <figure class="cover-hero big" style="background-image:url('${esc(heroes[0] ? heroes[0].src : '')}')">
        <figcaption>${heroes[0] ? ui(heroes[0].caption.en, heroes[0].caption.hi, lang) : ''}</figcaption>
      </figure>
      <div class="cover-hero-side">
        ${heroes.slice(1, 3).map((h) => `<figure class="cover-hero small" style="background-image:url('${esc(h.src)}')">
          <figcaption>${ui(h.caption.en, h.caption.hi, lang)}</figcaption>
        </figure>`).join('')}
      </div>
    </div>

    <div class="cover-kpis">
      ${kpis.map((k) => `<div class="cover-kpi">
        <div class="cover-kpi-value">${ui(k.value.en, k.value.hi, lang)}</div>
        <div class="cover-kpi-label">${ui(k.label.en, k.label.hi, lang)}</div>
      </div>`).join('')}
    </div>

    <div class="cover-chips">
      ${chips.map((x) => `<span class="cover-chip">${esc(x)}</span>`).join('')}
    </div>

    <div class="cover-aud">
      ${[
        [T2('For CSR teams', 'सीएसआर टीमों हेतु'), T2('Compliance status, project design, budget and reporting trail', 'अनुपालन स्थिति, परियोजना रूपरेखा, बजट एवं रिपोर्टिंग श्रृंखला')],
        [T2('For government departments', 'शासकीय विभागों हेतु'), T2('Registered society, 12AB, NGO Darpan and district-level presence', 'पंजीकृत सोसाइटी, 12AB, एनजीओ दर्पण एवं जिला-स्तरीय उपस्थिति')],
        [T2('For donors & grant-makers', 'दानदाताओं एवं अनुदानकर्ताओं हेतु'), T2('Audited statements, 13 annual reports and 80G status', 'लेखा-परीक्षित विवरण, 13 वार्षिक प्रतिवेदन एवं 80G स्थिति')],
      ].map(([tt, dd]) => `<div class="cover-aud-item">
        <div class="ca-t">${ui(tt.en, tt.hi, lang)}</div>
        <div class="ca-d">${bi(dd, lang)}</div>
      </div>`).join('')}
    </div>

    <div class="cover-foot">
      <div class="cover-foot-main">
        <div class="cover-reg">Registered under the Madhya Pradesh Societies Registration Act, 1973 &nbsp;·&nbsp; Regn. No. 05/22/03/11448/13</div>
        <div class="cover-reg-hi">मध्य प्रदेश सोसाइटी पंजीकरण अधिनियम, 1973 के अंतर्गत पंजीकृत · पंजीकरण सं. 05/22/03/11448/13</div>
      </div>
      <div class="cover-ver">
        <span><span class="ver-lbl">${ui(c.docIdLabel.en, c.docIdLabel.hi, lang)}</span> <span class="ver-code">${esc(c.code)}</span></span>
        <span class="ver-sep">·</span>
        <span><span class="ver-lbl">${ui(c.issuedLabel.en, c.issuedLabel.hi, lang)}</span> <span class="ver-code">${esc(c.issued)}</span></span>
        <span class="ver-sep">·</span>
        <span class="ver-lbl">www.swastiksrijan.org</span>
      </div>
    </div>
  </div>`;
}

function renderSection(s, lang, num) {
  const title = lang === 'hi'
    ? `<h2 class="sec-title">${esc(s.hi)}</h2>`
    : lang === 'both'
      ? `<h2 class="sec-title">${esc(s.en)}</h2><div class="sec-title-hi">${esc(s.hi)}</div>`
      : `<h2 class="sec-title">${esc(s.en)}</h2>`;
  return `<section class="sec" data-sec="${s.id}"${s.breakBefore ? ' data-break-before="1"' : ''}>
    <div class="sec-head" data-safe>
      ${num ? `<div class="sec-num">${num}</div>` : `<div class="sec-num plain">§</div>`}
      <div class="sec-titles">${title}</div>
    </div>
    ${s.intro ? `<div class="sec-intro" data-safe>${prose(s.intro, lang)}</div>` : ''}
    ${s.blocks.map((b) => renderBlock(b, lang)).join('')}
    <span class="sec-wm" style="background-image:url('${WATERMARK}')" aria-hidden="true"></span>
  </section>`;
}

function renderClosing(lang) {
  const c = PROFILE_RENDER.closing;
  const lbl = (en, hi) => ui(en, hi, lang);
  return `<section class="sec closing" data-sec="closing" data-safe data-break-before>
    <img class="cl-logo" src="${logoImg}" alt="SSF" />
    <div class="cl-org-en">${esc(PROFILE_DOC.org.en)}</div>
    <div class="cl-org-hi">${esc(PROFILE_DOC.org.hi)}</div>
    <div class="cl-rule"></div>
    <div class="cl-statement">${prose(c.statement, lang)}</div>
    <div class="cl-band">${lbl(c.audience.en, c.audience.hi)}</div>

    ${(c.photos || []).length ? `<div class="cl-photos">
      ${c.photos.map((ph) => `<figure class="cl-photo" style="background-image:url('${esc(ph.src)}')">
        <figcaption>${ui(ph.caption.en, ph.caption.hi, lang)}</figcaption>
      </figure>`).join('')}
    </div>` : ''}

    <div class="cl-grid">
      <div class="cl-cell">
        <div class="cl-contact-lbl">${lbl('Registered Office', 'पंजीकृत कार्यालय')}</div>
        <div class="cl-cell-body">${esc(CONTACT_BLOCK.address)}</div>
      </div>
      <div class="cl-cell">
        <div class="cl-contact-lbl">${lbl('Write to us', 'हमें लिखें')}</div>
        <div class="cl-cell-body">${esc(CONTACT_BLOCK.email)}<br/>${esc(CONTACT_BLOCK.phone)}</div>
      </div>
      <div class="cl-cell">
        <div class="cl-contact-lbl">${lbl('Operational scope', 'कार्यक्षेत्र')}</div>
        <div class="cl-cell-body">${lbl('Rewa district (MP) · Delhi-NCR', 'रीवा जिला (म.प्र.) · दिल्ली-एनसीआर')}<br/>${esc(CONTACT_BLOCK.website)}</div>
      </div>
    </div>

    <div class="cl-note">${bi(T2(
      'Every registration, approval, audit report and progress report is published openly at swastiksrijan.org/organisation-profile — no login, no password, no request. Only the registered Niyamavali, the governing-body resolutions and bank particulars are sent by the Secretary, on request.',
      'प्रत्येक पंजीकरण, स्वीकृति, लेखा-परीक्षण प्रतिवेदन एवं प्रगति प्रतिवेदन swastiksrijan.org/organisation-profile पर खुले रूप में प्रकाशित है — बिना लॉगिन, बिना पासवर्ड, बिना अनुरोध। केवल पंजीकृत नियमावली, कार्यकारी मंडल के संकल्प एवं बैंक विवरण सचिव द्वारा अनुरोध पर भेजे जाते हैं।'), lang)}</div>

    <div class="cl-bottom">
      <div class="cl-strip">
        <span>${esc(PROFILE_DOC.org.en)}</span>
        <span>${esc(PROFILE_DOC.code)}</span>
        <span>${esc(c.issued)}</span>
      </div>
      <div class="cl-meta">
        ${lbl('Organisation Profile', 'संस्था परिचय')} ·
        ${lbl('Document ID', 'दस्तावेज़ आईडी')}: ${esc(PROFILE_DOC.code)} ·
        ${lbl('Issued / Updated', 'जारी / अद्यतन')}: ${esc(c.issued)}
      </div>
    </div>
  </section>`;
}

// Contact block used only by the closing page.
let CONTACT_BLOCK = { email: '', phone: '', website: '', address: '' };
function setContactBlock() {
  const id = PROFILE_RENDER.sections.find((s) => s.id === 'identity');
  const rows = id.blocks.find((b) => b.type === 'kv').rows;
  const get = (labelEn) => {
    const r = rows.find((x) => x.l.en === labelEn);
    return r ? r.v.en : '';
  };
  CONTACT_BLOCK = {
    email: get('Official Email'),
    phone: get('Official Contact'),
    website: get('Website'),
    address: get('Registered Office'),
  };
}

function buildCoverHtml(lang) {
  return `<div class="doc cover-doc${lang === 'hi' ? ' lang-hi' : ''}">${renderCover(lang)}</div>`;
}

function buildBodyHtml(lang) {
  setContactBlock();
  let n = 0;
  const secs = PROFILE_RENDER.sections.map((s) => {
    if (s.id === 'contents') return renderSection(s, lang, null);
    n += 1;
    return renderSection(s, lang, String(n).padStart(2, '0'));
  }).join('');
  return `<div class="doc${lang === 'hi' ? ' lang-hi' : ''}"><div class="content">${secs}${renderClosing(lang)}</div></div>`;
}

// ── styles ──────────────────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Mukta:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .doc {
    width: ${PAGE_W_PX}px; background: #ffffff; color: ${INK};
    font-family: 'Plus Jakarta Sans', 'SSFDevanagari', 'Mukta', system-ui, sans-serif;
    font-size: 12px; line-height: 1.55; -webkit-font-smoothing: antialiased;
  }
  .serif { font-family: 'Libre Baskerville', Georgia, 'Times New Roman', serif; }
  /* Hindi edition: every serif/display slot must use the Devanagari face,
     because the Latin serif has no Devanagari glyphs and renders as boxes. */
  .doc.lang-hi, .doc.lang-hi .cover-title, .doc.lang-hi .cover-org-en, .doc.lang-hi .sec-title,
  .doc.lang-hi .sec-num, .doc.lang-hi .fact-value, .doc.lang-hi .cover-kpi-value,
  .doc.lang-hi .card-name, .doc.lang-hi .tl-year, .doc.lang-hi .step-num, .doc.lang-hi .toc-num,
  .doc.lang-hi .cl-org-en, .doc.lang-hi .cl-statement .para-text, .doc.lang-hi .quote .para-text,
  .doc.lang-hi .yr-year, .doc.lang-hi .cl-strip span:first-child {
    font-family: 'SSFDevanagari', 'Mukta', sans-serif; font-style: normal;
  }
  .hi-inline { color: ${MUTED}; font-family: 'SSFDevanagari','Mukta',sans-serif; font-weight: 400; }
  .hi-stack { display: block; font-family: 'SSFDevanagari','Mukta',sans-serif; font-weight: 400;
    color: ${MUTED}; font-size: .93em; line-height: 1.5; margin-top: 1px; }
  .hi-para { font-family: 'SSFDevanagari','Mukta',sans-serif; color: #3D4C57; font-size: 10.6px;
    margin-top: 4px; padding-left: 9px; border-left: 2px solid ${SAND_2}; text-align: justify; }

  /* ── Cover ─────────────────────────────────────────────── */
  .cover { height: 1156px; display: flex; flex-direction: column; }
  .cover-band { background: linear-gradient(135deg, ${NAVY_DEEP} 0%, ${NAVY} 55%, #1B4A72 100%);
    padding: 30px 44px 26px; display: flex; align-items: flex-start; justify-content: space-between; }
  .cover-band-left { display: flex; align-items: center; gap: 16px; }
  .cover-logo { width: 74px; height: 74px; object-fit: contain; background: #fff; border-radius: 50%; padding: 6px; }
  .cover-org-en { font-family: 'Libre Baskerville', Georgia, serif; font-size: 21px; font-weight: 700; color: #fff; line-height: 1.25; }
  .cover-org-hi { font-size: 14px; font-weight: 600; color: #E8D9B8; font-family: 'SSFDevanagari','Mukta',sans-serif; margin-top: 3px; }
  .cover-tagline { margin-top: 7px; font-size: 9px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #9FB6CC; }
  .cover-edition { text-align: right; color: #fff; padding-top: 4px; }
  .cover-edition-top { font-size: 10px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: ${GOLD}; }
  .cover-edition-rule { width: 84px; height: 1px; background: rgba(255,255,255,.35); margin: 8px 0 6px auto; }
  .cover-edition-org { font-size: 9px; font-weight: 600; color: #B9CBDC; letter-spacing: .06em; }

  .cover-titlewrap { padding: 30px 44px 0; }
  .cover-kicker { font-size: 9.5px; font-weight: 800; letter-spacing: .24em; text-transform: uppercase; color: ${GOLD}; }
  .cover-title { font-family: 'Libre Baskerville', Georgia, serif; font-size: 40px; line-height: 1.12; color: ${NAVY}; margin-top: 10px; }
  .cover-title-hi { font-size: 14px; font-weight: 700; color: #6C7C89; font-family: 'SSFDevanagari','Mukta',sans-serif; margin-top: 8px; }
  .cover-sub { margin-top: 12px; font-size: 11.5px; font-weight: 600; color: ${GREEN}; max-width: 520px; line-height: 1.6; }

  .cover-heroes { padding: 26px 44px 0; display: grid; grid-template-columns: 1.55fr 1fr; gap: 10px; height: 452px; }
  .cover-hero { position: relative; border-radius: 10px; background-size: cover; background-position: center; overflow: hidden;
    border: 1px solid ${LINE}; }
  .cover-hero-side { display: grid; grid-template-rows: 1fr 1fr; gap: 10px; }
  .cover-hero figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 7px 10px 6px;
    font-size: 8.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #fff;
    background: linear-gradient(to top, rgba(11,38,67,.88), rgba(11,38,67,0)); }

  .cover-kpis { margin: 18px 44px 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 1px;
    background: ${LINE}; border: 1px solid ${LINE}; border-radius: 10px; overflow: hidden; }
  .cover-kpi { background: ${SAND}; padding: 12px 10px 11px; text-align: center; }
  .cover-kpi-value { font-family: 'Libre Baskerville', Georgia, serif; font-size: 15px; font-weight: 700; color: ${NAVY}; line-height: 1.2; }
  .cover-kpi-label { font-size: 8px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: ${MUTED}; margin-top: 4px; }

  .cover-chips { margin: 12px 44px 0; display: flex; gap: 6px; flex-wrap: wrap; }
  .cover-chip { font-size: 8px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
    color: ${GREEN}; background: #F1F6F3; border: 1px solid #DCE9E1; border-radius: 999px; padding: 3px 9px; }
  .cover-aud { margin: 16px 44px 0; padding-top: 12px; border-top: 1px solid ${LINE};
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .ca-t { font-size: 8.4px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: ${NAVY}; }
  .ca-d { font-size: 8.8px; color: ${MUTED}; line-height: 1.45; margin-top: 3px; }
  .cover-foot { margin-top: auto; padding: 16px 44px 22px; border-top: 3px double ${NAVY}; display: flex;
    align-items: flex-end; justify-content: space-between; gap: 20px; }
  .cover-reg { font-size: 9.5px; font-weight: 700; color: ${NAVY}; }
  .cover-reg-hi { font-size: 9px; color: ${MUTED}; margin-top: 3px; font-family: 'SSFDevanagari','Mukta',sans-serif; }
  .cover-ver { text-align: right; font-size: 8.5px; color: ${MUTED}; font-family: ui-monospace, 'SFMono-Regular', monospace; line-height: 1.9; }
  .cover-ver > span { display: block; }
  .cover-ver .ver-sep { display: none; }
  .ver-lbl { color: ${MUTED}; letter-spacing: .04em; }
  .ver-code { color: ${NAVY}; font-weight: 700; }

  /* ── Content ───────────────────────────────────────────── */
  .content { padding: 2px 44px 20px; }
  .sec { margin-top: 28px; position: relative; }
  .sec:first-child { margin-top: 4px; }
  /* faint identity mark so a printed page is recognisably ours even photocopied */
  .sec-wm { position: absolute; right: 0; bottom: 6px; width: 120px; height: 120px;
    background-image: url('${WATERMARK}'); background-repeat: no-repeat;
    background-position: center; background-size: contain; opacity: .05; pointer-events: none; }
  .sec-head { display: flex; align-items: flex-end; gap: 12px; border-bottom: 2px solid ${NAVY_DEEP};
    padding-bottom: 9px; margin-bottom: 13px; break-after: avoid; position: relative; z-index: 1; }
  .sec-head::after { content: ''; position: absolute; left: 0; bottom: -2px; width: 74px; height: 2px; background: ${GOLD}; }
  .sec-num { font-family: 'Libre Baskerville', Georgia, serif; font-size: 25px; font-weight: 700; color: ${GOLD};
    line-height: 1; padding-bottom: 0; }
  .sec-num.plain { color: ${LINE}; }
  .sec-titles { flex: 1; }
  .sec-title { font-family: 'Libre Baskerville', Georgia, serif; font-size: 19px; font-weight: 700; color: ${NAVY_DEEP};
    line-height: 1.24; letter-spacing: -.01em; }
  .sec-title-hi { font-size: 12.2px; font-weight: 700; color: #5A6B78; margin-top: 3px; font-family: 'SSFDevanagari','Mukta',sans-serif; }
  .sec-intro { font-size: 11.2px; color: #45565F; margin-bottom: 12px; line-height: 1.65; }
  .sec-intro .para-text { font-size: 10.6px; color: ${MUTED}; text-align: left; }
  .sec-intro .hi-para { font-size: 10px; color: #6B7A86; }
  .blk { margin-bottom: 12px; }

  .para-label, .block-label { font-size: 11px; font-weight: 800; color: ${GREEN}; letter-spacing: .1em;
    text-transform: uppercase; margin-bottom: 5px; }
  .block-label .hi-inline { letter-spacing: 0; text-transform: none; }
  .para-text { font-size: 12.2px; color: ${INK}; text-align: justify; line-height: 1.66; }
  .para-label + .para-text { font-size: 11.4px; }

  .bullets ul { columns: 2; column-gap: 24px; list-style: none; }
  .bullets li { position: relative; padding-left: 14px; margin-bottom: 5px; color: ${INK}; font-size: 11.4px;
    line-height: 1.55; break-inside: avoid; }
  .bullets li::before { content: ''; position: absolute; left: 1px; top: 6px; width: 4px; height: 4px;
    border-radius: 50%; background: ${GOLD}; }

  .check-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 20px; }
  .check-row { display: flex; gap: 7px; align-items: flex-start; font-size: 11.2px; line-height: 1.52; break-inside: avoid; }
  .check-mark { flex: 0 0 auto; width: 12px; height: 12px; border-radius: 50%; background: ${GREEN};
    color: #fff; font-size: 8px; font-weight: 800; text-align: center; line-height: 12px; margin-top: 2px; }
  .check-text { flex: 1; }

  .kv { border: 1px solid ${LINE}; border-radius: 8px; overflow: hidden; }
  .kvrow { display: flex; gap: 12px; padding: 6.5px 12px; border-bottom: 1px solid ${LINE}; }
  .kvrow:last-child { border-bottom: 0; }
  .kvrow:nth-child(odd) { background: #FBFBFC; }
  .kv-label { flex: 0 0 168px; font-weight: 700; color: ${NAVY}; font-size: 10.6px; }
  .kv-value { flex: 1; color: ${INK}; font-size: 11.2px; word-break: break-word; }

  .tablewrap { border: 1px solid ${LINE}; border-radius: 8px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; }
  th { background: ${NAVY}; color: #fff; text-align: left; font-size: 10px; font-weight: 700;
    letter-spacing: .04em; padding: 7px 10px; vertical-align: bottom; }
  th .hi-inline { color: #C7D6E4; }
  td { padding: 7px 10px; font-size: 10.4px; color: ${INK}; border-bottom: 1px solid ${LINE}; vertical-align: top; line-height: 1.45; }
  tbody tr:nth-child(even) td { background: #FBFBFC; }
  tbody tr:last-child td { border-bottom: 0; }
  table.t3 th:nth-child(1), table.t3 td:nth-child(1) { width: 27%; }
  table.t3 th:nth-child(2), table.t3 td:nth-child(2) { width: 30%; }
  table.t2 th:nth-child(1), table.t2 td:nth-child(1) { width: 30%; }
  table.t5 th, table.t5 td { font-size: 10px; }
  table.t5 th:nth-child(1), table.t5 td:nth-child(1) { width: 13%; }
  .tablewrap > .block-label { padding: 8px 11px 0; }
  .table-note { font-size: 8.8px; color: ${MUTED}; padding: 7px 10px; background: ${SAND}; border-top: 1px solid ${LINE}; line-height: 1.5; }
  .table-note .para-text { font-size: 8.8px; color: ${MUTED}; text-align: left; }
  .table-note .hi-para { font-size: 8.4px; color: #6B7A86; padding-left: 0; border-left: 0; margin-top: 3px; }
  table.t5 td:nth-child(n+2), table.t5 th:nth-child(n+2) { text-align: right; }
  table.t5 td:nth-child(2), table.t5 th:nth-child(2) { width: 12%; }
  table.t5 td:nth-child(3), table.t5 th:nth-child(3) { width: 14%; }
  table.t5 td:nth-child(4), table.t5 th:nth-child(4) { width: 18%; }

  .card-grid { display: grid; gap: 9px; }
  .card-grid.c2 { grid-template-columns: 1fr 1fr; }
  .card-grid.c2 > .card:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .card-grid.c3 { grid-template-columns: 1fr 1fr 1fr; }
  .card.has-badge { border-left-color: ${GOLD}; background: #FFFDF8; }
  .card-badge { display: inline-block; font-size: 7.2px; font-weight: 800; letter-spacing: .1em;
    text-transform: uppercase; color: #7A5A14; background: #F6EBD2; border: 1px solid #E7D3A8;
    border-radius: 999px; padding: 2px 8px; margin-bottom: 5px; }

  /* sign-off: a real signature block, no invented name */
  .signoff { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 18px;
    border-top: 1px solid ${LINE}; padding-top: 14px; }
  .so-for { font-size: 10.4px; font-weight: 800; color: ${NAVY}; }
  .so-line { height: 34px; border-bottom: 1px solid #9FB0BC; margin: 6px 0 5px; max-width: 240px; }
  .so-role { font-size: 9.6px; font-weight: 700; color: ${MUTED}; text-transform: uppercase; letter-spacing: .08em; }
  .so-meta { font-size: 10.2px; color: ${INK}; line-height: 1.7; text-align: right; }
  .so-note { font-size: 8.8px; color: ${MUTED}; margin-top: 8px; line-height: 1.55; }

  /* press clippings — shown whole, on a paper mat, never cropped */
  .press-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .press-card { background: #fff; border: 1px solid ${LINE}; border-radius: 9px; padding: 8px;
    break-inside: avoid; box-shadow: 0 2px 6px rgba(18,52,90,.06); }
  .press-frame { background: #F7F5EF; border: 1px solid #E5DFD2; border-radius: 6px; padding: 6px;
    height: 208px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .press-frame img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .press-source { font-size: 7.4px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase;
    color: ${GREEN}; margin-top: 7px; }
  .press-headline { font-family: 'SSFDevanagari','Mukta',sans-serif; font-size: 10.2px; font-weight: 700;
    color: ${NAVY}; line-height: 1.45; margin-top: 3px; }
  .press-cap { font-size: 8.3px; color: ${MUTED}; line-height: 1.52; margin-top: 4px; }

  .card { border: 1px solid ${LINE}; border-left: 3px solid ${GREEN}; border-radius: 8px;
    padding: 9px 11px 8px; background: #fff; break-inside: avoid; }
  .card-name { font-size: 11px; font-weight: 800; color: ${NAVY}; margin-bottom: 5px; line-height: 1.35; }
  .card-line { display: flex; gap: 8px; font-size: 10.2px; padding: 1.8px 0; line-height: 1.48; }
  .cl-label { flex: 0 0 74px; font-weight: 700; color: ${MUTED}; font-size: 9px; text-transform: uppercase;
    letter-spacing: .04em; padding-top: 1px; }
  .cl-value { flex: 1; color: ${INK}; }

  .callout { border-radius: 8px; padding: 10px 14px; background: ${SAND_2}; border-left: 3px solid ${NAVY}; }
  .callout.accent { background: ${SAND}; border-left-color: ${GOLD}; }
  .callout.muted { background: #FBFBFC; border-left-color: ${LINE}; }
  .callout-label { font-size: 9.4px; font-weight: 800; color: ${NAVY}; letter-spacing: .1em;
    text-transform: uppercase; margin-bottom: 3px; }
  .callout-label .hi-inline { letter-spacing: 0; text-transform: none; }
  .callout .para-text { font-size: 10.4px; color: ${INK}; line-height: 1.6; }
  .callout .hi-para { font-size: 10px; }

  .quote { border-left: 3px solid ${GOLD}; padding: 4px 0 4px 16px; position: relative; }
  .quote-mark { position: absolute; left: 6px; top: -10px; font-family: 'Libre Baskerville', Georgia, serif;
    font-size: 34px; color: ${SAND_2}; line-height: 1; }
  .quote .para-text { font-family: 'Libre Baskerville', Georgia, serif; font-style: italic; font-size: 11.5px;
    color: ${NAVY}; line-height: 1.65; text-align: left; }
  .quote .hi-para { font-family: 'SSFDevanagari','Mukta',sans-serif; font-style: normal; font-size: 10.5px;
    border-left: 0; padding-left: 0; color: #3D4C57; }

  .link-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; }
  .link-row { display: flex; justify-content: space-between; gap: 10px; text-decoration: none;
    padding: 6px 11px; border: 1px solid ${LINE}; border-radius: 6px; background: #FBFBFC; break-inside: avoid; }
  .link-name { font-size: 9.8px; font-weight: 700; color: ${NAVY}; }
  .link-url { font-size: 8.6px; color: ${GREEN}; max-width: 62%; overflow: hidden;
    text-overflow: ellipsis; white-space: nowrap; }

  /* stat strips */
  .facts, .kpi { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .kpi { grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .fact { border: 1px solid ${LINE}; border-top: 2px solid ${GOLD}; border-radius: 8px;
    padding: 10px 8px; text-align: center; background: ${SAND}; break-inside: avoid; }
  .fact-value { font-family: 'Libre Baskerville', Georgia, serif; font-size: 15px; font-weight: 700;
    color: ${NAVY}; line-height: 1.15; }
  .fact-label { font-size: 8px; color: ${MUTED}; margin-top: 4px; font-weight: 700;
    letter-spacing: .06em; text-transform: uppercase; }
  .kpi .fact-label { font-size: 7.4px; letter-spacing: .04em; }

  /* delivery steps */
  .step-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 9px; }
  .step { border: 1px solid ${LINE}; border-radius: 8px; padding: 9px 11px; background: #fff; break-inside: avoid; }
  .step-num { font-family: 'Libre Baskerville', Georgia, serif; font-size: 15px; font-weight: 700; color: ${GOLD}; line-height: 1; }
  .step-title { font-size: 10.4px; font-weight: 800; color: ${NAVY}; margin: 5px 0 3px; }
  .step-text { font-size: 10px; color: ${INK}; line-height: 1.52; }

  /* timeline */
  .timeline { position: relative; padding-left: 4px; }
  .tl-row { display: flex; gap: 10px; padding: 6px 0; break-inside: avoid; position: relative; }
  .tl-row + .tl-row { border-top: 1px dashed ${LINE}; }
  .tl-year { flex: 0 0 62px; font-family: 'Libre Baskerville', Georgia, serif; font-size: 10.5px;
    font-weight: 700; color: ${NAVY}; padding-top: 1px; }
  .tl-dot { flex: 0 0 7px; height: 7px; border-radius: 50%; background: ${GREEN}; margin-top: 6px; }
  .tl-body { flex: 1; }
  .tl-title { font-size: 10.6px; font-weight: 800; color: ${NAVY}; }
  .tl-text { font-size: 9.8px; color: ${INK}; line-height: 1.5; margin-top: 2px; }

  /* contents */
  .toc { border-top: 1px solid ${LINE}; }
  .toc-row { display: flex; align-items: baseline; gap: 9px; padding: 6.5px 2px; border-bottom: 1px solid ${LINE}; }
  .toc-num { flex: 0 0 24px; font-family: 'Libre Baskerville', Georgia, serif; font-size: 10px;
    font-weight: 700; color: ${GOLD}; }
  .toc-name { font-size: 10.8px; font-weight: 700; color: ${NAVY}; }
  .toc-hi { font-size: 9.6px; font-weight: 600; color: ${MUTED}; font-family: 'SSFDevanagari','Mukta',sans-serif; margin-left: 7px; }
  .toc-dots { flex: 1; border-bottom: 1px dotted #C3CDD6; margin: 0 4px; transform: translateY(-3px); }
  .toc-page { flex: 0 0 26px; text-align: right; font-size: 10px; font-weight: 700; color: ${NAVY};
    font-variant-numeric: tabular-nums; }

  /* photo gallery */
  .gal-grid { display: grid; gap: 8px; }
  .gal-grid.g3 { grid-template-columns: repeat(3, 1fr); }
  .gal-grid.g4 { grid-template-columns: repeat(4, 1fr); }
  .gal-item { border: 1px solid ${LINE}; border-radius: 8px; overflow: hidden; background: #fff; break-inside: avoid; }
  .gal-img { width: 100%; background-size: cover; background-position: center; background-repeat: no-repeat; }
  .g3 .gal-img { height: 152px; }
  .g4 .gal-img { height: 92px; }
  .gal-item figcaption { font-size: 8.4px; font-weight: 600; color: ${NAVY}; padding: 5px 7px; line-height: 1.4; }

  /* public document cards */
  .doc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
  .doc-grid > .doc-card:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .doc-card { display: block; text-decoration: none; border: 1px solid ${LINE}; border-left: 3px solid ${GREEN};
    border-radius: 8px; padding: 8px 11px; background: #FBFBFC; break-inside: avoid; }
  .doc-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .doc-icon { color: ${GOLD}; font-weight: 800; font-size: 11px; }
  .doc-tag { font-size: 7.4px; font-weight: 800; text-transform: uppercase; letter-spacing: .03em;
    color: ${GREEN}; background: ${SAND}; border-radius: 999px; padding: 2px 7px; text-align: right; }
  .doc-link { color: inherit; text-decoration: none; }
  .doc-name { font-size: 10.2px; font-weight: 800; color: ${NAVY}; margin-top: 4px; }
  .doc-hi { font-size: 9px; color: ${MUTED}; font-family: 'SSFDevanagari','Mukta',sans-serif; }
  .doc-ref { display:block; font-size:5.5pt; color:#6b7a86; margin-top:1pt; }
.hash { font-family: ui-monospace, Menlo, monospace; font-size:6pt; letter-spacing:0.2pt; }
.doc-open { font-size: 8.4px; font-weight: 700; color: ${GREEN}; margin-top: 4px; }

  /* income vs expenditure bars */
  .fin { border: 1px solid ${LINE}; border-radius: 10px; background: #FDFCF9; padding: 9px 12px 7px; }
  .fin-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
  .fin-title { font-size: 8.2px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: ${NAVY}; }
  .fin-legend { display: flex; gap: 12px; font-size: 7.6px; font-weight: 700; color: ${MUTED}; white-space: nowrap; }
  .fin-legend .sw { display: inline-block; width: 7px; height: 7px; border-radius: 2px; margin-right: 4px; vertical-align: 1px; }
  .fin-legend .sw.inc { background: ${GREEN}; }
  .fin-legend .sw.exp { background: ${GOLD}; }
  .fin-row { display: grid; grid-template-columns: 44px 1fr 96px; gap: 10px; align-items: center;
    padding: 5px 0; border-top: 1px dashed ${LINE}; }
  .fin-row:first-of-type { border-top: 0; }
  .fin-fy { font-size: 8.4px; font-weight: 800; color: ${NAVY}; }
  .fin-bars { display: grid; gap: 3px; }
  .fin-line { display: flex; align-items: center; gap: 6px; }
  .fin-fill { display: block; height: 7px; border-radius: 99px; min-width: 2px; }
  .fin-fill.inc { background: ${GREEN}; }
  .fin-fill.exp { background: ${GOLD}; }
  .fin-line b { font-size: 7.4px; font-weight: 700; color: ${INK}; white-space: nowrap; }
  .fin-res { font-size: 7.4px; font-weight: 800; text-align: right; padding: 2px 6px; border-radius: 99px; }
  .fin-res.up { color: #14603F; background: #E4F2EA; }
  .fin-res.down { color: #9A3B2B; background: #FBEAE5; }

  /* year-wise annual reports */
  .yr-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
  .yr-chip { display: block; text-decoration: none; text-align: center; border: 1px solid ${LINE};
    border-radius: 7px; padding: 8px 5px; background: #fff; break-inside: avoid; }
  .yr-year { font-family: 'Libre Baskerville', Georgia, serif; font-size: 11px; font-weight: 700; color: ${NAVY}; }
  .yr-open { font-size: 7.6px; font-weight: 700; color: ${GREEN}; margin-top: 2px; }

  /* ── Closing page (back cover) ─────────────────────────── */
  .closing { text-align: center; padding: 26px 0 0; min-height: 980px; display: flex; flex-direction: column; align-items: center; }
  .cl-logo { width: 76px; height: 76px; object-fit: contain; }
  .cl-org-en { font-family: 'Libre Baskerville', Georgia, serif; font-size: 21px; font-weight: 700; color: ${NAVY}; margin-top: 12px; }
  .cl-org-hi { font-size: 14.5px; font-weight: 700; color: #6C7C89; font-family: 'SSFDevanagari','Mukta',sans-serif; margin-top: 5px; }
  .cl-rule { width: 54px; height: 2px; background: ${GOLD}; margin: 18px auto 0; }
  .cl-statement { margin: 20px auto 0; max-width: 480px; }
  .cl-statement .para-text { font-family: 'Libre Baskerville', Georgia, serif; font-style: italic;
    font-size: 13px; color: ${INK}; line-height: 1.75; text-align: center; }
  .cl-statement .hi-para { font-family: 'SSFDevanagari','Mukta',sans-serif; font-style: normal;
    font-size: 11.5px; border-left: 0; padding-left: 0; text-align: center; color: #4A5A66; }
  .cl-band { margin: 22px auto 0; display: inline-block; background: ${NAVY}; color: #fff; font-weight: 700;
    font-size: 10px; padding: 9px 20px; border-radius: 999px; letter-spacing: .04em; max-width: 92%; }
  .cl-photos { margin: 26px auto 0; width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .cl-photo { position: relative; height: 212px; border-radius: 10px; background-size: cover;
    background-position: center; overflow: hidden; border: 1px solid ${LINE}; }
  .cl-photo figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 6px 9px 5px;
    font-size: 7.6px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #fff;
    background: linear-gradient(to top, rgba(11,38,67,.86), rgba(11,38,67,0)); }
  .cl-grid { margin: 26px auto 0; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1px;
    background: ${LINE}; border: 1px solid ${LINE}; border-radius: 10px; overflow: hidden; width: 100%; }
  .cl-cell { background: #fff; padding: 14px 12px; text-align: center; }
  .cl-contact-lbl { font-size: 8.2px; font-weight: 800; text-transform: uppercase; letter-spacing: .1em; color: ${GREEN}; }
  .cl-cell-body { font-size: 9.6px; color: ${INK}; line-height: 1.55; margin-top: 5px; }
  .cl-note { margin: 18px auto 0; max-width: 520px; font-size: 9.2px; color: ${MUTED}; line-height: 1.55; }
  .cl-bottom { margin-top: auto; width: 100%; padding-top: 26px; }
  .cl-strip { background: ${NAVY}; color: #fff; border-radius: 8px; padding: 12px 16px;
    display: flex; justify-content: space-between; font-size: 9px; font-weight: 700; letter-spacing: .05em; }
  .cl-strip span:first-child { font-family: 'Libre Baskerville', Georgia, serif; }
  .cl-meta { margin-top: 10px; font-size: 8.4px; color: ${MUTED}; font-family: ui-monospace, monospace; }
`;

async function ensureFonts() {
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const faces = [
      "800 20px 'Plus Jakarta Sans'", "400 13px 'Plus Jakarta Sans'",
      "700 20px 'Libre Baskerville'", "400 13px 'Libre Baskerville'",
      "400 13px 'SSFDevanagari'", "700 14px 'SSFDevanagari'",
    ];
    await Promise.all(faces.map((f) => document.fonts.load(f).catch(() => {})));
  } catch { /* fonts optional */ }
}

function preloadImages(root) {
  const imgs = Array.from(root.querySelectorAll('img'));
  const bgEls = Array.from(root.querySelectorAll('[style*="background-image"]'));
  const jobs = [];
  imgs.forEach((img) => jobs.push(img.complete && img.naturalWidth
    ? Promise.resolve()
    : new Promise((res) => { img.onload = img.onerror = () => res(); })));
  bgEls.forEach((el) => {
    const m = /url\(['"]?([^'")]+)['"]?\)/.exec(el.getAttribute('style') || '');
    if (m) jobs.push(new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => res(); i.src = m[1]; }));
  });
  return Promise.all(jobs);
}

// Collect safe pixel boundaries from the DOM: the top of each top-level safe
// block inside `.content`. Slicing happens only at these y positions so a page
// never cuts through a line of text; a block taller than one page is allowed to
// split (rare) at content-line boundaries.
function safeBoundaries(host, scale) {
  const content = host.querySelector('.content');
  if (!content) return [];
  const hostTop = host.getBoundingClientRect().top;
  const pts = new Set();
  const add = (el) => { const r = el.getBoundingClientRect(); pts.add(Math.round((r.top - hostTop) * scale)); };
  const del = (el) => { const r = el.getBoundingClientRect(); pts.delete(Math.round((r.top - hostTop) * scale)); };
  content.querySelectorAll(':scope > section').forEach(add);
  content.querySelectorAll('[data-safe]').forEach(add);
  // Line-level boundaries, so an oversized block can still split cleanly.
  content.querySelectorAll('li, .para-text, .gal-item, .doc-card, .yr-chip, .fact, .toc-row, .tl-row, .step, .check-row')
    .forEach(add);
  // A link grid is a set of peers, not a flow: cutting it leaves a stray row
  // (a lone social link) alone on a page. Keep each grid on one page.
  content.querySelectorAll('.link-row').forEach(del);
  // A short table stays whole: splitting a five-row table across pages strands
  // a row and repeats nothing, because the header lives only on page one. Only
  // long tables may break, and never immediately after their header row.
  // The closing page is one composition (logo, statement, photo strip, contact
  // grid, document strip): it may start a page but must never be cut.
  content.querySelectorAll('section.closing').forEach((sec) => {
    sec.querySelectorAll('.para-text, .hi-para, .cl-photo, .cl-cell').forEach(del);
  });
  content.querySelectorAll('table').forEach((tbl) => {
    const rows = tbl.querySelectorAll('tbody tr');
    if (rows.length > 8) rows.forEach(add);
    if (rows[0]) del(rows[0]);
  });
  // A split table is already cut into page-sized pieces that each repeat the
  // header row. Cutting a piece again would separate its rows from that header,
  // which is exactly what the split exists to prevent.
  content.querySelectorAll('table.tbl-piece').forEach((tbl) => {
    tbl.querySelectorAll('tbody tr').forEach(del);
  });
  // A table and its source note are one unit. The note's inner paragraph is a
  // valid line boundary, and breaking there strands the note alone at the top
  // of the next page, separated from the figures it explains.
  content.querySelectorAll('.table-note').forEach((note) => {
    note.querySelectorAll('.para-text, .hi-para').forEach(del);
  });
  // A short callout or quote is one thought: never split it across a page, even
  // though its inner paragraphs are otherwise valid line boundaries.
  content.querySelectorAll('.callout, .quote').forEach((box) => {
    if (box.getBoundingClientRect().height > 420) return;
    box.querySelectorAll('.para-text, .hi-para').forEach(del);
  });
  // A block label must never be the last thing on a page: the thing it labels
  // has to start on the same page.
  content.querySelectorAll('.para-label, .callout-label').forEach((h) => {
    let nxt = h.nextElementSibling;
    while (nxt) {
      const r = nxt.getBoundingClientRect();
      if (r.height > 0) { del(nxt); break; }
      nxt = nxt.nextElementSibling;
    }
  });
  content.querySelectorAll('.kv').forEach((box) => {
    const rows = box.querySelectorAll('.kvrow');
    if (rows.length > 8) rows.forEach(add);
  });
  // Keep-with-next: a section head must never be the last thing on a page, so
  // the top of the element immediately following a head is not a valid break.
  content.querySelectorAll('.sec-head').forEach((h) => {
    let nxt = h.nextElementSibling;
    while (nxt) {
      const r = nxt.getBoundingClientRect();
      if (r.height > 0) { del(nxt); break; }
      nxt = nxt.nextElementSibling;
    }
  });
  return [...pts].sort((a, b) => a - b);
}

// A table taller than a page is cut by the slicer, so the reader turns the page
// and finds rows whose column names stayed behind. Split long tables into
// page-sized pieces that each carry the header row and their own frame, and
// start every piece after the first on a fresh page.
function splitLongTables(host) {
  const content = host.querySelector('.content');
  if (!content) return;
  content.querySelectorAll('table').forEach((table) => {
    const block = table.closest('.tablewrap');
    const box = block || table.parentElement;
    if (!box) return;
    const thead = table.querySelector('thead');
    const rows = [...table.querySelectorAll('tbody > tr')];
    if (rows.length < 2) return;
    const boxH = box.getBoundingClientRect().height;
    const overhead = boxH - table.getBoundingClientRect().height;
    const pageCap = PAGE_BODY_PX * 0.97;
    const headH = thead ? thead.getBoundingClientRect().height : 0;
    const heights = rows.map((tr) => tr.getBoundingClientRect().height);
    const total = heights.reduce((a, b) => a + b, 0);
    const firstCap = Math.max(240, pageCap - headH - overhead);
    const otherCap = Math.max(240, pageCap - headH);
    if (total <= firstCap) return;
    // Pages needed, then spread the rows evenly over them: filling each page to
    // the brim leaves a four-row tail on a page of its own.
    let pagesNeeded = 1;
    let leftH = total - firstCap;
    while (leftH > 0) { leftH -= otherCap; pagesNeeded += 1; }
    const chunks = [];
    let i = 0;
    let restH = total;
    for (let p = 0; p < pagesNeeded && i < rows.length; p += 1) {
      const cap = p === 0 ? firstCap : otherCap;
      const aim = Math.min(cap, restH / (pagesNeeded - p));
      const chunk = [];
      let used = 0;
      while (i < rows.length) {
        const h = heights[i];
        if (chunk.length && used + h > aim) break;
        chunk.push(rows[i]);
        used += h;
        restH -= h;
        i += 1;
      }
      chunks.push(chunk);
    }
    while (i < rows.length) { chunks[chunks.length - 1].push(rows[i]); i += 1; }
    if (chunks.length < 2) return;
    const pieces = chunks.map((chunk) => {
      const t = table.cloneNode(false);
      t.classList.add('tbl-piece');
      if (thead) t.appendChild(thead.cloneNode(true));
      const tb = document.createElement('tbody');
      chunk.forEach((tr) => tb.appendChild(tr.cloneNode(true)));
      t.appendChild(tb);
      return t;
    });
    table.replaceWith(pieces[0]);
    let prev = box;
    pieces.slice(1).forEach((piece) => {
      const next = box.cloneNode(false);
      next.setAttribute('data-break-before', '1');
      next.appendChild(piece);
      prev.after(next);
      prev = next;
    });
  });
}

// A table that fits a page but not the rest of the page it starts on would be
// cut, and its continuation would arrive without a header. Move such a table
// (with its frame and note) to the next page instead. The plan shifts as blocks
// move, so iterate until nothing more needs moving.
function snapTablesToPages(host) {
  const content = host.querySelector('.content');
  if (!content) return;
  const hostTop = host.getBoundingClientRect().top;
  for (let pass = 0; pass < 6; pass += 1) {
    const plan = planPages(host, 1);
    let moved = false;
    content.querySelectorAll('table').forEach((table) => {
      const box = table.closest('.tablewrap') || table;
      if (box.hasAttribute('data-break-before')) return;
      const rect = box.getBoundingClientRect();
      const top = Math.round(rect.top - hostTop);
      const page = plan.pages.find(([a, b]) => top >= a && top < b);
      if (!page) return;
      const [a, b] = page;
      if (top > a && b - top < rect.height + 24) { box.setAttribute('data-break-before', '1'); moved = true; }
    });
    if (!moved) return;
  }
}

// Slice plan for the body: page ranges plus which section starts on which page.
// Shared by the rasteriser and by the Contents page (which needs the numbers
// before the canvas exists), so the printed numbers cannot drift from reality.
function planPages(host, scale) {
  const content = host.querySelector('.content');
  const hostTop = host.getBoundingClientRect().top;
  const total = Math.round(host.getBoundingClientRect().height * scale);
  const bounds = safeBoundaries(host, scale);
  const secOrder = [];
  const secStarts = [];
  if (content) {
    content.querySelectorAll(':scope > section').forEach((el) => {
      secOrder.push(el.getAttribute('data-sec'));
      secStarts.push(Math.round((el.getBoundingClientRect().top - hostTop) * scale));
    });
  }
  const forced = content
    ? [...content.querySelectorAll('[data-break-before]')].map((el) => Math.round((el.getBoundingClientRect().top - hostTop) * scale))
    : [];
  const pageH = Math.round(PAGE_BODY_PX * scale);
  const minTail = Math.round(300 * scale); // a head + intro + first block must fit
  // Where one page ends if it is filled as far as its boundaries allow.
  const pageEnd = (from) => {
    let end = Math.min(from + pageH, total);
    if (end < total) {
      const f = forced.find((b) => b > from && b < end);
      const s = f == null ? secStarts.find((b) => b > from && b < end && end - b < minTail) : null;
      if (f != null) end = f;
      else if (s != null) end = s;
      else {
        let best = -1;
        for (const b of bounds) { if (b > from && b <= end) best = b; else if (b > end) break; }
        if (best > from) end = best;
      }
    }
    return end <= from ? Math.min(from + pageH, total) : end;
  };
  const pages = [];
  let y = 0;
  while (y < total) {
    let end = pageEnd(y);
    // A page that leaves only a sliver for the next one (a lone callout, a
    // single link grid) reads as a mistake. End this page a block earlier and
    // let both blocks travel together.
    if (end < total) {
      const peek = pageEnd(end);
      if (peek - end < pageH * 0.4) {
        // Give the next page a useful share of this one: pick the boundary
        // nearest to a fifth of a page before the greedy end.
        const want = end - pageH * 0.22;
        let prev = -1;
        for (const b of bounds) {
          if (b <= y + pageH * 0.45) continue;
          if (b >= end) break;
          if (prev < 0 || Math.abs(b - want) < Math.abs(prev - want)) prev = b;
        }
        if (prev > y + pageH * 0.45) end = prev;
      }
    }
    pages.push([y, end]);
    y = end;
  }
  const secPage = {};
  secOrder.forEach((id, i) => {
    if (!id) return;
    let idx = pages.findIndex(([a, b]) => secStarts[i] >= a && secStarts[i] < b);
    if (idx < 0) idx = pages.length - 1;
    secPage[id] = idx;
  });
  return { pages, secPage, order: secOrder.filter(Boolean), total };
}

// Write the measured page numbers into the Contents rows. Text-only change, so
// the layout (and therefore every measured boundary) stays identical.
function fillTocPages(host, map) {
  const toc = host.querySelector('.toc');
  if (!toc) return;
  toc.querySelectorAll('[data-toc-page]').forEach((cell) => {
    const idx = map.secPage[cell.getAttribute('data-toc-page')];
    cell.textContent = idx == null ? '—' : String(idx + 2); // +1 cover page, +1 1-based
  });
}

function sliceToPdf(canvas, pdf, scale, host, { newPageFirst = false, quality = 0.94 } = {}) {
  const plan = planPages(host, scale);
  const pages = plan.pages.map(([a, b]) => [a, Math.min(b, canvas.height)]);
  pages.forEach(([start, end], i) => {
    const h = end - start;
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = h;
    const ctx = slice.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, start, canvas.width, h, 0, 0, canvas.width, h);
    const img = slice.toDataURL('image/jpeg', quality);
    if (i > 0 || newPageFirst) pdf.addPage();
    pdf.addImage(img, 'JPEG', MARGIN_MM, MARGIN_MM, PAGE_W_MM - 2 * MARGIN_MM, (h / scale) * (PAGE_W_MM / PAGE_W_PX), undefined, 'FAST');
  });
  return { count: pages.length, pages };
}

function addCoverPage(pdf, canvas, quality = 0.94) {
  const wMm = PAGE_W_MM - 2 * MARGIN_MM;
  let hMm = wMm * (canvas.height / canvas.width);
  if (hMm > BODY_MM) hMm = BODY_MM;
  pdf.addImage(canvas.toDataURL('image/jpeg', quality), 'JPEG', MARGIN_MM, MARGIN_MM, wMm, hMm, undefined, 'FAST');
}

// Running header (chapter name) and footer (document id, page n / N).
// English only: jsPDF cannot shape Devanagari.
function drawChrome(pdf, map) {
  const total = pdf.internal.getNumberOfPages();
  const titleFor = (pdfPage) => {
    const bodyIdx = pdfPage - 2; // page 1 is the cover
    if (bodyIdx < 0) return '';
    const starting = map.order.filter((id) => map.secPage[id] === bodyIdx);
    const id = starting.length
      ? starting[0]
      : map.order.filter((x) => map.secPage[x] < bodyIdx).pop();
    const s = id && PROFILE_RENDER.sections.find((x) => x.id === id);
    return s ? s.en : '';
  };
  for (let p = 1; p <= total; p++) {
    pdf.setPage(p);
    if (p > 1) {
      pdf.setFontSize(7);
      pdf.setTextColor(120, 133, 145);
      pdf.text(PROFILE_DOC.org.en, MARGIN_MM, 8);
      const sec = titleFor(p);
      if (sec) pdf.text(sec.toUpperCase(), PAGE_W_MM - MARGIN_MM, 8, { align: 'right' });
      pdf.setDrawColor(200, 210, 220);
      pdf.setLineWidth(0.2);
      pdf.line(MARGIN_MM, 10.5, PAGE_W_MM - MARGIN_MM, 10.5);
    }
    pdf.setDrawColor(216, 224, 231);
    pdf.setLineWidth(0.2);
    pdf.line(MARGIN_MM, PAGE_H_MM - FOOTER_MM + 2, PAGE_W_MM - MARGIN_MM, PAGE_H_MM - FOOTER_MM + 2);
    pdf.setTextColor(120, 133, 145);
    pdf.setFontSize(7);
    pdf.text('Organisation Profile  |  Swastik Srijan Foundation Samiti', MARGIN_MM, PAGE_H_MM - 6);
    pdf.text(`${p} / ${total}`, PAGE_W_MM - MARGIN_MM, PAGE_H_MM - 6, { align: 'right' });
    pdf.setTextColor(160, 172, 183);
    pdf.setFontSize(6.4);
    pdf.text(`Document ID: ${PROFILE_DOC.code}`, PAGE_W_MM / 2, PAGE_H_MM - 6, { align: 'center' });
  }
}

// Map each rendered link row to its PDF page + position and add jsPDF link
// annotations, so social links are clickable in the exported PDF.
function addLinkAnnotations(pdf, host, scale, pages, pageOffset) {
  const hostRect = host.getBoundingClientRect();
  const hostTop = hostRect.top;
  const hostLeft = hostRect.left;
  const links = host.querySelectorAll('a[data-link]');
  links.forEach((a) => {
    const r = a.getBoundingClientRect();
    const yPx = (r.top - hostTop) * scale;
    const hPx = r.height * scale;
    const wPx = r.width * scale;
    let page = 0, acc = 0;
    for (let i = 0; i < pages.length; i++) {
      const [s, e] = pages[i];
      if (yPx >= s && yPx < e) { page = i + 1; acc = s; break; }
      acc = e;
    }
    if (!page) return;
    // jsPDF writes a relative target as a /Launch file action, which no PDF
    // viewer can follow (Acrobat and Chrome ask the reader to "allow" it and
    // then open nothing). Resolve every target to an absolute https URL so the
    // annotation is a /URI action.
    const target = String(a.getAttribute('data-link') || '').trim();
    if (!target) return;
    const url = /^https?:\/\//i.test(target) ? target : `https://swastiksrijan.org${target.startsWith('/') ? '' : '/'}${target}`;
    // Horizontal position must follow the element's column, not a fixed margin:
    // multi-column link grids otherwise stack every annotation on the left edge,
    // so clicking one card opens another card's document.
    //
    // The body image is placed inset by MARGIN_MM, so it is IMG_W_MM wide, not
    // PAGE_W_MM. Using the full page width here overshoots every column by the
    // margin ratio (~13%), shifting the right-hand column's box past its card so
    // a click lands on the neighbouring (left) card's annotation. Height is
    // placed with the PAGE_W_MM ratio, so the vertical factor stays as-is.
    const mmX = IMG_W_MM / PAGE_W_PX;
    const localLeftMm = (r.left - hostLeft) * mmX + MARGIN_MM;
    const localTopMm = ((yPx - acc) / scale) * (PAGE_W_MM / PAGE_W_PX) + MARGIN_MM;
    const hMm = (hPx / scale) * (PAGE_W_MM / PAGE_W_PX);
    const wMm = (wPx / scale) * mmX;
    pdf.setPage(page + pageOffset);
    pdf.link(localLeftMm, localTopMm, wMm, hMm, { url });
  });
}

async function mountHost(html) {
  const host = document.createElement('div');
  host.setAttribute('data-ssf-profile', 'pdf');
  host.style.cssText = `position:fixed;left:-99999px;top:0;width:${PAGE_W_PX}px;background:#fff;z-index:-1;`;
  const fontCss = await devaFontFaceCss();
  host.innerHTML = `<style>${fontCss}${STYLE}</style>${html}`;
  document.body.appendChild(host);
  return { host };
}

async function rasterize(host, scale = 2) {
  return html2canvas(host, {
    scale, backgroundColor: '#ffffff', useCORS: true, logging: false,
    width: PAGE_W_PX, windowWidth: PAGE_W_PX,
  });
}

/** Render the full profile (cover + body) to a tall canvas. Kept for reuse. */
export async function renderProfileCanvas({ lang = 'both' } = {}) {
  setContactBlock();
  let n = 0;
  const secs = PROFILE_RENDER.sections.map((s) => {
    if (s.id === 'contents') return renderSection(s, lang, null);
    n += 1;
    return renderSection(s, lang, String(n).padStart(2, '0'));
  }).join('');
  const inner = `${renderCover(lang)}<div class="content">${secs}${renderClosing(lang)}</div>`;
  const { host } = await mountHost(`<div class="doc${lang === 'hi' ? ' lang-hi' : ''}">${inner}</div>`);
  try {
    await ensureFonts();
    await preloadImages(host);
    return { canvas: await rasterize(host), host };
  } catch (e) {
    host.remove();
    throw e;
  }
}

// A downloaded profile is filed, forwarded and read in a PDF viewer, so it
// carries its own identity instead of showing up as an untitled file.
function setDocumentProperties(pdf, lang) {
  const hi = lang === 'hi';
  pdf.setProperties({
    title: hi
      ? `${PROFILE_DOC.org.hi} — संस्था परिचय 2027`
      : `${PROFILE_DOC.org.en} — Organisation Profile 2027`,
    subject: hi
      ? 'सीएसआर, शासकीय, अनुदान एवं दानदाता ड्यू-डिलिजेंस हेतु संस्थागत परिचय'
      : 'Institutional profile for CSR, government, grant-maker and donor due diligence',
    author: hi ? PROFILE_DOC.org.hi : PROFILE_DOC.org.en,
    keywords: [
      hi ? PROFILE_DOC.org.hi : PROFILE_DOC.org.en,
      'NGO profile', 'CSR due diligence', '12AB', 'CSR-1', '80G', 'FCRA',
      'audited statements', 'annual reports', 'Rewa', 'Madhya Pradesh',
    ].join(', '),
    creator: 'swastiksrijan.org',
  });
  pdf.setLanguage(hi ? 'hi-IN' : 'en-IN');
}

// Section bookmarks, so a reader can jump from the sidebar instead of scrolling.
function addSectionBookmarks(pdf, map, lang) {
  const hi = lang === 'hi';
  let number = 0;
  map.order.forEach((id) => {
    const sec = PROFILE_RENDER.sections.find((x) => x.id === id);
    const page = map.secPage[id];
    if (!sec || page == null) return;
    // The Contents page is a section but not a numbered one: keep the bookmark
    // numbers equal to the numbers printed in the contents list.
    const isContents = id === 'contents';
    if (!isContents) number += 1;
    const label = isContents
      ? (hi ? 'विषय-सूची' : 'Contents')
      : `${String(number).padStart(2, '0')}  ${hi ? sec.hi : sec.en}`;
    pdf.outline.add(null, label, { pageNumber: page + 2 }); // +1 cover, +1 1-based
  });
}

/** Render the profile to a jsPDF document (not yet saved). */
// `raster`/`quality` exist for the print-ready static copy: the on-screen
// preview uses 2x/0.94, the published file 1.5x/0.86 at roughly half the size.
export async function buildProfilePdf({ lang = 'both', raster = 1.75, quality = 0.92 } = {}) {
  setContactBlock();
  const cover = await mountHost(buildCoverHtml(lang));
  let body;
  try {
    body = await mountHost(buildBodyHtml(lang));
    await ensureFonts();
    await preloadImages(body.host);
    splitLongTables(body.host);
    snapTablesToPages(body.host);
    const map = planPages(body.host, 1);
    fillTocPages(body.host, map);
    const coverCanvas = await rasterize(cover.host, raster);
    const canvas = await rasterize(body.host, raster);
    const scale = canvas.width / PAGE_W_PX;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    setDocumentProperties(pdf, lang);
    addCoverPage(pdf, coverCanvas, quality);        // page 1 = cover
    const { pages } = sliceToPdf(canvas, pdf, scale, body.host, { newPageFirst: true, quality });
    drawChrome(pdf, map);
    addLinkAnnotations(pdf, body.host, scale, pages, 1);
    addSectionBookmarks(pdf, map, lang);
    return pdf;
  } finally {
    cover.host.remove();
    if (body) body.host.remove();
  }
}

/** Build the profile PDF and return a Blob (for preview / upload). */
export async function profilePdfBlob({ lang = 'both' } = {}) {
  const pdf = await buildProfilePdf({ lang });
  return pdf.output('blob');
}

/** True when running on Apple Safari (no native PDF <iframe> rendering). */
function isSafari() {
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
}

/**
 * Show the built profile PDF and return a Blob + preview URL.
 * Apple Safari cannot render PDFs in an <iframe>; there we open a new tab so the
 * admin still sees the document.
 */
export async function previewProfilePdf({ lang = 'both' } = {}) {
  const blob = await profilePdfBlob({ lang });
  const url = URL.createObjectURL(blob);
  if (isSafari()) {
    window.open(url, '_blank', 'noopener');
    return { blob, url, opened: true };
  }
  return { blob, url, opened: false };
}

/** Build and trigger a browser download. */
export async function downloadProfilePdf({ lang = 'both', filename } = {}) {
  const pdf = await buildProfilePdf({ lang });
  pdf.save(filename || `ssf-organisation-profile-${lang}-${new Date().toISOString().slice(0, 10)}.pdf`);
  return true;
}
