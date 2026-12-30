// Renders the identity verification slip used at joining (online or in person).
// node scripts/generate-identity-verification-slip.mjs [--preview]
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const out = path.join(root, 'public/forms/SSF-Identity-Verification-Slip.pdf');
const b64 = (file) => fs.readFileSync(path.join(root, file)).toString('base64');

const regular = b64('src/assets/fonts/NotoSansDevanagari-Regular.ttf');
const bold = b64('src/assets/fonts/NotoSansDevanagari-Bold.ttf');
const latin = b64('src/assets/fonts/PlusJakartaSans-Variable.ttf');
const logo = b64('public/brand/logo/ssf-logo-round.png');

const cb = (t) => `<span class="cb"><span class="sq"></span>${t}</span>`;
const field = (label, span = 12) => `<div class="f" style="grid-column:span ${span}"><span class="lbl">${label}</span><span class="ln"></span></div>`;
const boxes = (n) => `<span class="digit-row">${'<span class="digit"></span>'.repeat(n)}</span>`;

const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/ttf;base64,${regular}) format('truetype');font-weight:400}
@font-face{font-family:D;src:url(data:font/ttf;base64,${bold}) format('truetype');font-weight:700}
@font-face{font-family:L;src:url(data:font/ttf;base64,${latin}) format('truetype');font-weight:100 900}
@page{size:A5 portrait;margin:9mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:D,L,sans-serif;font-size:9.6pt;line-height:1.4;color:#1c2b36;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{height:192mm;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;border-bottom:2px double #12345A;padding-bottom:5px}
.logo{width:38px;height:38px;object-fit:contain}
.org{font-size:10.4pt;font-weight:700;color:#12345A;line-height:1.2}
.org small{display:block;font-size:7pt;color:#5a6a75;font-weight:400;margin-top:1px;letter-spacing:.2px}
.slipno{margin-left:auto;border:1.2px solid #B8860B;border-radius:4px;padding:3px 7px;text-align:center}
.slipno b{display:block;color:#B8860B;font-size:10pt;letter-spacing:.5px}
.slipno small{font-size:6.6pt;color:#8a7440;letter-spacing:.4px}
h1{font-size:11pt;color:#12345A;margin:5px 0 1px}
h1 span{font-size:8pt;color:#5a6a75;font-weight:400;letter-spacing:.3px}
h2{font-size:8.2pt;color:#176447;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #d3e0d9;padding-bottom:1px;margin:6px 0 3px}
.grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:9px;row-gap:1px}
.f{display:flex;flex-direction:column}
.lbl{font-size:7.4pt;color:#3b4c56;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln{border-bottom:1px dotted #7d8c96;height:12px}
.cb{display:inline-flex;align-items:center;gap:3px;font-size:8pt;margin:1px 8px 1px 0;white-space:nowrap}
.sq{width:7.5px;height:7.5px;border:1px solid #54636e;border-radius:2px;flex:none}
.digit-row{display:inline-flex;gap:4px;margin-left:4px;vertical-align:middle}
.digit{width:10px;height:12px;border:1px solid #7d8c96;border-radius:2px;display:block}
.small-note{font-size:7pt;color:#6a7a84;margin-top:6px;line-height:1.35}
.note{background:#fdf7e8;border:1px solid #e8d9a8;border-radius:4px;padding:4px 6px;font-size:7.2pt;line-height:1.32;color:#4a4230;margin-top:5px}
.consent{background:#f4f7f5;border:1px solid #cfdcd5;border-radius:4px;padding:4px 6px;font-size:7.5pt;line-height:1.36;margin-top:4px}
.consent b{color:#12345A}
.sign{display:grid;grid-template-columns:repeat(12,1fr);column-gap:9px;margin-top:6px}
.foot{margin-top:auto;border-top:1px solid #d6dee2;padding-top:3px;font-size:6.8pt;color:#8b9ba8;display:flex;justify-content:space-between}
</style></head><body>
<div class="sheet">
  <div class="head">
    <img class="logo" src="data:image/png;base64,${logo}" alt="">
    <div class="org">स्वास्तिक सृजन फाउंडेशन समिति
      <small>Swastik Srijan Foundation Samiti · पंजीकरण 05/22/03/11448/13 · swastiksrijan.org</small>
    </div>
    <div class="slipno"><b>SSF/VER/____/____</b><small>सत्यापन क्रमांक</small></div>
  </div>

  <h1>पहचान सत्यापन पर्ची <span>· Identity Verification Slip (joining)</span></h1>

  <h2>1. आवेदक एवं कार्यक्रम</h2>
  <div class="grid">
    ${field('आवेदक का पूरा नाम', 7)}${field('आवेदन क्रमांक', 5)}
    ${field('चयनित कार्यक्रम / विभाग', 7)}${field('जॉइनिंग तिथि', 5)}
  </div>

  <h2>2. सत्यापन का माध्यम एवं समय</h2>
  <div>${cb('वीडियो कॉल (Online)')}${cb('व्यक्तिगत रूप से (कार्यालय / परियोजना स्थल)')}</div>
  <div class="grid" style="margin-top:2px">
    ${field('दिनांक', 4)}${field('समय', 3)}${field('प्लेटफ़ॉर्म / स्थान (WhatsApp, Meet, कार्यालय…)', 5)}
  </div>

  <h2>3. दिखाया गया मूल पहचान-पत्र (कोई एक)</h2>
  <div style="margin-top:1px">
    ${cb('मतदाता पहचान-पत्र')}${cb('ड्राइविंग लाइसेंस')}${cb('पासपोर्ट')}${cb('आधार')}${cb('अन्य')}
  </div>
  <div class="grid" style="margin-top:2px">
    <div class="f" style="grid-column:span 9"><span class="lbl">दस्तावेज़ / आधार का अंतिम 4 अंक (पूरा नंबर कभी न लिखें)</span><span class="ln"></span></div>
    <div class="f" style="grid-column:span 3;align-items:flex-end"><span class="lbl">&nbsp;</span>${boxes(4)}</div>
  </div>

  <h2>4. जाँच के बिंदु</h2>
  <div class="grid">
    <div class="f" style="grid-column:span 12;flex-direction:row;gap:10px;flex-wrap:wrap">
      ${cb('नाम मिलान')}${cb('फोटो मिलान')}${cb('जन्मतिथि / आयु (18+)')}${cb('पता मिलान')}${cb('हस्ताक्षर मिलान')}
    </div>
    ${field('असंगति / टिप्पणी (यदि कोई हो)', 12)}
  </div>

  <h2>5. आवेदक की सहमति</h2>
  <div class="consent">
    मैंने ऊपर बताया गया <b>मूल पहचान-पत्र स्वयं दिखाया</b> है। मैं सहमत हूँ कि संस्था केवल <b>प्रकार और अंतिम 4 अंक</b> दर्ज करेगी तथा इस पर्ची को अभिलेख के रूप में रखेगी — <b>दस्तावेज़ की कॉपी, स्कैन, फोटो या पूरा नंबर नहीं रखा जाएगा</b>। यह सत्यापन केवल कार्यक्रम/प्रमाण-पत्र से जुड़े उद्देश्य के लिए है।
  </div>

  <h2>6. सत्यापनकर्ता (संस्था द्वारा अधिकृत)</h2>
  <div class="grid">
    ${field('नाम', 6)}${field('पद', 6)}
    ${field('दिनांक', 4)}${field('मुहर / रबर स्टाम्प', 8)}
  </div>
  <div class="sign">
    ${field('आवेदक के हस्ताक्षर', 6)}${field('सत्यापनकर्ता के हस्ताक्षर', 6)}
  </div>

  <h2>7. अभिलेख प्रविष्टि (IMS) · Record entry</h2>
  <div class="grid">
    ${field('प्रविष्टि दिनांक', 4)}${field('प्रविष्टि करने वाला अधिकारी', 5)}${field('सत्यापन स्थिति', 3)}
  </div>
  <div style="margin-top:2px">${cb('पूर्ण — ID दिखाया गया, विवरण दर्ज')}${cb('अपूर्ण — पुनः सत्यापन आवश्यक')}${cb('अस्वीकृत — मेल नहीं खाया')}</div>

  <div class="note"><b>कार्यालय नोट:</b> यह पर्ची IMS में अभिलेखित होगी (प्रकार, अंतिम 4 अंक, माध्यम, दिनांक, सत्यापनकर्ता)। कॉपी संलग्न न करें। दो प्रति — एक कार्यालय, एक आवेदक हेतु। ऑनलाइन सत्यापन में कॉल लॉग/स्क्रीनशॉट ही साक्ष्य है।</div>


  <div class="foot"><span>स्वास्तिक सृजन फाउंडेशन समिति · रीवा (म.प्र.) · कार्यक्षेत्र: सम्पूर्ण भारत</span><span>पृष्ठ 1 / 1</span></div>
</div>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
fs.mkdirSync(path.dirname(out), { recursive: true });
await page.pdf({ path: out, format: 'A5', printBackground: true, margin: { top: '9mm', bottom: '9mm', left: '9mm', right: '9mm' } });
if (process.argv.includes('--preview')) {
  await page.setViewport({ width: 559, height: 794 });
  await page.screenshot({ path: '/tmp/verification-slip.png', fullPage: true });
}
await browser.close();
console.log('wrote', out);
