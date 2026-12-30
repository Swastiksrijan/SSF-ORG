// A5 identity verification slip, filled by the office when an applicant joins.
//
// Same rendering strategy as the applicant copy: the sheet is laid out as HTML
// (jsPDF cannot shape Devanagari), rasterised with html2canvas and stamped on
// A5. A print window is the fallback for old phone and in-app browsers.
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import latinUrl from '../assets/fonts/PlusJakartaSans-Variable.ttf?url';
import devaRegularUrl from '../assets/fonts/NotoSansDevanagari-Regular.ttf?url';
import devaBoldUrl from '../assets/fonts/NotoSansDevanagari-Bold.ttf?url';

const ORG = {
  hi: 'स्वास्तिक सृजन फाउंडेशन समिति',
  en: 'Swastik Srijan Foundation Samiti',
  meta: 'पंजीकरण 05/22/03/11448/13 · Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh – 486446 · swastiksrijan.org',
};

export const ID_LABELS = {
  voter: 'मतदाता पहचान-पत्र',
  dl: 'ड्राइविंग लाइसेंस',
  passport: 'पासपोर्ट',
  aadhaar: 'आधार',
  other: 'अन्य',
};

export const STATUS_LABELS = {
  complete: { hi: 'पूर्ण — ID दिखाया गया, विवरण दर्ज', en: 'Complete' },
  incomplete: { hi: 'अपूर्ण — पुनः सत्यापन आवश्यक', en: 'Incomplete' },
  rejected: { hi: 'अस्वीकृत — मेल नहीं खाया', en: 'Rejected' },
};

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cb = (on, label) => `<span class="cb"><span class="sq${on ? ' on' : ''}">${on ? '✓' : ''}</span>${esc(label)}</span>`;
const yes = (v) => v === true;

function value(v) {
  return String(v ?? '').trim() ? esc(String(v).trim()) : '&nbsp;';
}

export function slipHtml(slip) {
  const s = slip || {};
  const last4 = String(s.idLast4 || '').replace(/\D/g, '').slice(-4);
  return `<div class="sheet">
  <div class="head">
    <div class="org">${esc(ORG.hi)}<small>${esc(ORG.en)} · ${esc(ORG.meta)}</small></div>
    <div class="slipno"><b>${esc(s.verificationNo || 'SSF/VER/____/____')}</b><small>सत्यापन क्रमांक</small></div>
  </div>
  <h1>पहचान सत्यापन पर्ची<span>IDENTITY VERIFICATION SLIP (JOINING)</span></h1>

  <h2>1. आवेदक एवं कार्यक्रम</h2>
  <div class="grid">
    <div class="f" style="grid-column:span 6"><span class="lbl">आवेदक का पूरा नाम</span><span class="val">${value(s.applicantName)}</span></div>
    <div class="f" style="grid-column:span 3"><span class="lbl">आवेदन क्रमांक</span><span class="val">${value(s.applicationNo)}</span></div>
    <div class="f" style="grid-column:span 3"><span class="lbl">जॉइनिंग तिथि</span><span class="val">${value(s.joiningDate)}</span></div>
    <div class="f" style="grid-column:span 7"><span class="lbl">चयनित कार्यक्रम / विभाग</span><span class="val">${value([s.programme, s.department].filter(Boolean).join(' · '))}</span></div>
  </div>

  <h2>2. सत्यापन का माध्यम एवं समय</h2>
  <div class="row">
    ${cb(s.medium === 'online', 'वीडियो कॉल (Online)')}
    ${cb(s.medium === 'inperson', 'व्यक्तिगत रूप से (कार्यालय / परियोजना स्थल)')}
  </div>
  <div class="grid">
    <div class="f" style="grid-column:span 4"><span class="lbl">दिनांक</span><span class="val">${value(s.verifiedOn)}</span></div>
    <div class="f" style="grid-column:span 3"><span class="lbl">समय</span><span class="val">${value(s.verifiedTime)}</span></div>
    <div class="f" style="grid-column:span 5"><span class="lbl">प्लेटफ़ॉर्म / स्थान</span><span class="val">${value(s.platform)}</span></div>
  </div>

  <h2>3. दिखाया गया मूल पहचान-पत्र (कोई एक)</h2>
  <div class="row">
    ${cb(s.idType === 'voter', ID_LABELS.voter)}
    ${cb(s.idType === 'dl', ID_LABELS.dl)}
    ${cb(s.idType === 'passport', ID_LABELS.passport)}
    ${cb(s.idType === 'aadhaar', ID_LABELS.aadhaar)}
    ${cb(s.idType === 'other', ID_LABELS.other + (s.idOther ? ` — ${esc(s.idOther)}` : ''))}
  </div>
  <div class="grid">
    <div class="f" style="grid-column:span 8"><span class="lbl">आधार का अंतिम 4 अंक (पूरा नंबर कभी न लिखें)</span>
      <span class="digits">${[0, 1, 2, 3].map((i) => `<span class="digit">${esc(last4[i] || '')}</span>`).join('')}</span></div>
  </div>

  <h2>4. जाँच के बिंदु</h2>
  <div class="row">
    ${cb(yes(s.nameMatch), 'नाम मिलान')}
    ${cb(yes(s.photoMatch), 'फोटो मिलान')}
    ${cb(yes(s.ageMatch), 'जन्मतिथि / आयु (18+)')}
    ${cb(yes(s.addressMatch), 'पता मिलान')}
    ${cb(yes(s.signatureMatch), 'हस्ताक्षर मिलान')}
  </div>
  <div class="grid"><div class="f" style="grid-column:span 12"><span class="lbl">असंगति / टिप्पणी (यदि कोई हो)</span><span class="val">${value(s.discrepancy)}</span></div></div>

  <h2>5. आवेदक की सहमति</h2>
  <div class="consent">
    ${cb(yes(s.consentAccepted), '')}
    मैंने ऊपर बताया गया मूल पहचान-पत्र स्वयं दिखाया है। मैं सहमत हूँ कि संस्था केवल प्रकार और अंतिम 4 अंक दर्ज करेगी तथा इस पर्ची को अभिलेख के रूप में रखेगी — दस्तावेज़ों की कॉपी, स्कैन, फोटो या पूरा नंबर नहीं रखा जाएगा। यह सत्यापन केवल कार्यक्रम/प्रमाण-पत्र से जुड़े उद्देश्य के लिए है।
  </div>

  <h2>6. सत्यापनकर्ता (संस्था द्वारा अधिकृत)</h2>
  <div class="grid">
    <div class="f" style="grid-column:span 6"><span class="lbl">नाम</span><span class="val">${value(s.verifierName)}</span></div>
    <div class="f" style="grid-column:span 6"><span class="lbl">पद</span><span class="val">${value(s.verifierDesignation)}</span></div>
    <div class="f" style="grid-column:span 6"><span class="lbl">दिनांक</span><span class="val">${value(s.verifiedOn)}</span></div>
    <div class="f" style="grid-column:span 6"><span class="lbl">मुहर / रबर स्टाम्प</span><span class="val">&nbsp;</span></div>
  </div>
  <div class="grid signs">
    <div class="f" style="grid-column:span 6"><span class="ln"></span><span class="cap">आवेदक के हस्ताक्षर</span></div>
    <div class="f" style="grid-column:span 6"><span class="ln"></span><span class="cap">सत्यापनकर्ता के हस्ताक्षर</span></div>
  </div>

  <h2>7. अभिलेख प्रविष्टि (IMS) · RECORD ENTRY</h2>
  <div class="grid">
    <div class="f" style="grid-column:span 4"><span class="lbl">प्रविष्टि दिनांक</span><span class="val">${value(s.recordedOn)}</span></div>
    <div class="f" style="grid-column:span 4"><span class="lbl">प्रविष्टि करने वाला अधिकारी</span><span class="val">${value(s.recordedBy)}</span></div>
    <div class="f" style="grid-column:span 4"><span class="lbl">सत्यापन स्थिति</span><span class="val">${esc(STATUS_LABELS[s.status]?.hi || '')}</span></div>
  </div>
  <div class="note">कार्यालय नोट: यह पर्ची IMS में अभिलेखित हो गई है (प्रकार, अंतिम 4 अंक, माध्यम, दिनांक, सत्यापनकर्ता)। कॉपी संलग्न न करें। दो प्रति — एक कार्यालय, एक आवेदक हेतु। ऑनलाइन सत्यापन में कॉल लॉग/स्क्रीनशॉट ही साक्ष्य है।${s.officeNote ? ` ${esc(s.officeNote)}` : ''}</div>

  <div class="foot"><span>${esc(ORG.hi)} · Rewa (M.P.) · कार्यक्षेत्र: सम्पूर्ण भारत</span><span>पृष्ठ 1 / 1</span></div>
</div>`;
}

const CSS = `
  *{box-sizing:border-box;} .sheet{width:559px;padding:14px 16px;background:#fff;color:#1c2b36;
    font-family:'SSFDeva','SSFLatin',Arial,sans-serif;font-size:10.5px;line-height:1.4;}
  .head{display:flex;gap:8px;align-items:flex-start;border-bottom:2px solid #12345A;padding-bottom:5px;}
  .org{font-size:12px;font-weight:800;color:#12345A;}
  .org small{display:block;font-size:7.5px;font-weight:600;color:#5a6a75;margin-top:2px;line-height:1.35;}
  .slipno{margin-left:auto;border:1px solid #B8860B;border-radius:4px;padding:3px 6px;text-align:center;}
  .slipno b{display:block;color:#B8860B;font-size:10.5px;}
  .slipno small{font-size:7px;color:#8a7440;}
  h1{margin:6px 0 2px;font-size:12px;color:#12345A;}
  h1 span{display:block;font-size:8px;letter-spacing:.12em;color:#5a6a75;font-weight:700;}
  h2{margin:7px 0 3px;font-size:8.5px;color:#176447;text-transform:uppercase;letter-spacing:.05em;border-bottom:1px solid #d3e0d9;padding-bottom:1px;}
  .grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:8px;row-gap:2px;}
  .f{display:flex;flex-direction:column;min-width:0;}
  .lbl{font-size:7.5px;color:#5a6a75;}
  .val{font-size:10px;font-weight:600;color:#12345A;border-bottom:1px dotted #9aa9b3;min-height:13px;}
  .row{display:flex;flex-wrap:wrap;gap:4px 10px;margin:2px 0 4px;}
  .cb{display:inline-flex;align-items:center;gap:4px;font-size:9px;}
  .sq{display:inline-flex;align-items:center;justify-content:center;width:10px;height:10px;border:1px solid #54636e;border-radius:2px;font-size:8px;color:#176447;font-weight:800;}
  .sq.on{background:#eaf3ee;border-color:#176447;}
  .digits{display:flex;gap:4px;margin-top:7px;}
  .digit{width:15px;height:16px;border:1px solid #7d8c96;border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#12345A;}
  .consent{display:flex;gap:5px;background:#f4f7f5;border:1px solid #cfdcd5;border-radius:4px;padding:5px 7px;font-size:8.5px;line-height:1.4;}
  .signs{margin-top:12px;}
  .ln{display:block;border-top:1px solid #26343D;margin-bottom:3px;height:1px;}
  .cap{font-size:8px;color:#5a6a75;}
  .note{margin-top:5px;background:#fdf7e8;border:1px solid #e8d9a8;border-radius:4px;padding:5px 7px;font-size:8px;line-height:1.4;color:#4a4230;}
  .foot{display:flex;justify-content:space-between;margin-top:7px;border-top:1px solid #d6dee2;padding-top:3px;font-size:7.5px;color:#8b9ba8;}
`;

let cachedFontCss = null;
async function embeddedFontCss() {
  if (cachedFontCss) return cachedFontCss;
  const toDataUrl = async (url) => {
    const buffer = new Uint8Array(await (await fetch(url)).arrayBuffer());
    let binary = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < buffer.length; i += CHUNK) binary += String.fromCharCode.apply(null, buffer.subarray(i, i + CHUNK));
    return `data:font/ttf;base64,${btoa(binary)}`;
  };
  const [latin, devaRegular, devaBold] = await Promise.all([toDataUrl(latinUrl), toDataUrl(devaRegularUrl), toDataUrl(devaBoldUrl)]);
  cachedFontCss = `
    @font-face{font-family:'SSFLatin';src:url(${latin}) format('truetype');font-weight:100 900;}
    @font-face{font-family:'SSFDeva';src:url(${devaRegular}) format('truetype');font-weight:400;}
    @font-face{font-family:'SSFDeva';src:url(${devaBold}) format('truetype');font-weight:700 900;}
  `;
  return cachedFontCss;
}

async function renderSheet(html) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:0;width:559px;background:#fff;z-index:-1;';
  host.innerHTML = `<style>${await embeddedFontCss()}${CSS}</style>${html}`;
  document.body.appendChild(host);
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([
      "700 11px 'SSFDeva'", "400 10px 'SSFDeva'", "700 11px 'SSFLatin'",
    ].map((f) => document.fonts.load(f).catch(() => {})));
    return await html2canvas(host, { scale: 2, backgroundColor: '#ffffff', logging: false, width: 559, windowWidth: 559 });
  } finally {
    host.remove();
  }
}

export async function buildVerificationSlipPdf(slip) {
  const canvas = await renderSheet(slipHtml(slip));
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const mmPerPx = pageW / canvas.width;
  const heightMm = canvas.height * mmPerPx;
  if (heightMm <= pageH * 1.06) {
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pageW, Math.min(heightMm, pageH));
    return pdf;
  }
  const slicePx = Math.floor(pageH / mmPerPx);
  for (let offset = 0, page = 0; offset < canvas.height; offset += slicePx, page += 1) {
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = Math.min(slicePx, canvas.height - offset);
    slice.getContext('2d').drawImage(canvas, 0, offset, canvas.width, slice.height, 0, 0, canvas.width, slice.height);
    if (page > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pageW, slice.height * mmPerPx);
  }
  return pdf;
}

export function verificationSlipName(no) {
  const tag = String(no || 'verification').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
  return `SSF-Identity-Verification-${tag}.pdf`;
}

/** Print fallback (also lets the browser save the slip as PDF). */
export function printVerificationSlip(slip) {
  const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"/>
    <title>${esc(slip?.verificationNo || 'SSF Verification Slip')}</title>
    <style>${CSS} body{margin:0;background:#eef2f6;} .sheet{margin:0 auto;background:#fff;}
    @media print{body{background:#fff;} .hint{display:none;}} .hint{font-family:sans-serif;font-size:12px;text-align:center;padding:10px;color:#12345A;}</style>
    </head><body><p class="hint">A5 पर प्रिंट करें — या “Save as PDF” चुनें · Print on A5, or choose “Save as PDF”</p>
    ${slipHtml(slip)}<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},400);});</script></body></html>`;
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
