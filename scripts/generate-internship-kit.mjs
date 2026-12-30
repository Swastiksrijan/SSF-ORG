// Renders the four documents every selected intern receives:
// identity card, selection letter, work assignment and completion certificate.
// Templates are printable blanks — the office fills them from the IMS record.
// node scripts/generate-internship-kit.mjs [--preview]
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const outDir = path.join(root, 'public/forms');
const b64 = (file) => fs.readFileSync(path.join(root, file)).toString('base64');

const regular = b64('src/assets/fonts/NotoSansDevanagari-Regular.ttf');
const bold = b64('src/assets/fonts/NotoSansDevanagari-Bold.ttf');
const latin = b64('src/assets/fonts/PlusJakartaSans-Variable.ttf');
const logo = b64('public/brand/logo/ssf-logo-round.png');

const FONTS = `
@font-face{font-family:D;src:url(data:font/ttf;base64,${regular}) format('truetype');font-weight:400}
@font-face{font-family:D;src:url(data:font/ttf;base64,${bold}) format('truetype');font-weight:700}
@font-face{font-family:L;src:url(data:font/ttf;base64,${latin}) format('truetype');font-weight:100 900}`;

const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:D,L,sans-serif;color:#1c2b36;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:10pt;line-height:1.5}
`;

const cb = (t) => `<span class="cb"><span class="sq"></span>${t}</span>`;
const field = (label, span = 12, h = 13) =>
  `<div class="f" style="grid-column:span ${span}"><span class="lbl">${label}</span><span class="ln" style="height:${h}px"></span></div>`;
const GRID = `.grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:10px;row-gap:2px}
.f{display:flex;flex-direction:column}
.lbl{font-size:7.8pt;color:#3b4c56}
.ln{border-bottom:1px dotted #7d8c96}
.cb{display:inline-flex;align-items:center;gap:4px;font-size:8.6pt;margin:2px 10px 2px 0;white-space:nowrap}
.sq{width:8px;height:8px;border:1px solid #54636e;border-radius:2px;flex:none}`;

const LETTERHEAD = (sub) => `
<header class="lh">
  <img src="data:image/png;base64,${logo}" alt="">
  <div class="lht">
    <div class="org">स्वास्तिक सृजन फाउंडेशन समिति</div>
    <div class="org2">Swastik Srijan Foundation Samiti</div>
    <div class="reg">पंजीकरण 05/22/03/11448/13 · रीवा (म.प्र.) · कार्यक्षेत्र: सम्पूर्ण भारत</div>
  </div>
  <div class="lhr">${sub}</div>
</header>
<div class="rule"></div>`;

const HEAD_CSS = `
.lh{display:flex;align-items:center;gap:10px}
.lh img{width:46px;height:46px;object-fit:contain}
.lht{flex:1}
.org{font-size:12.6pt;font-weight:700;color:#12345A;line-height:1.15}
.org2{font-size:8.4pt;color:#176447;letter-spacing:.4px}
.reg{font-size:7.2pt;color:#6a7a84;margin-top:1px}
.lhr{font-size:7.4pt;color:#8b9ba8;text-align:right;max-width:95px}
.rule{height:2px;background:linear-gradient(90deg,#12345A,#176447 60%,#B8860B);margin:6px 0 12px;border-radius:2px}
h1{font-size:15pt;color:#12345A;margin:2px 0 2px}
h2{font-size:11pt;color:#176447;margin:12px 0 5px;border-bottom:1px solid #d3e0d9;padding-bottom:2px}
p{margin:5px 0}
.small{font-size:8.2pt;color:#5a6a75;line-height:1.45}
.note{background:#fdf7e8;border:1px solid #e8d9a8;border-radius:5px;padding:6px 9px;font-size:8.4pt;line-height:1.45;color:#4a4230;margin-top:8px}
table{width:100%;border-collapse:collapse;font-size:8.8pt}
th{background:#f2f6f4;color:#12345A;text-align:left;padding:5px 6px;border:1px solid #d3e0d9;font-size:8pt;text-transform:uppercase;letter-spacing:.3px}
td{padding:5px 6px;border:1px solid #e2e8ea;height:22px}
.sign{margin-top:16px;display:grid;grid-template-columns:repeat(12,1fr);column-gap:14px}
.foot{margin-top:16px;border-top:1px solid #d6dee2;padding-top:5px;font-size:7.4pt;color:#8b9ba8;display:flex;justify-content:space-between}`;

// ---------------------------------------------------------------- ID card
const idCard = (side) => {
  if (side === 'front') {
    return `<div class="card front">
  <div class="card-top">
    <img src="data:image/png;base64,${logo}" alt="">
    <div class="ct">
      <b>स्वास्तिक सृजन फाउंडेशन समिति</b>
      <span>Swastik Srijan Foundation Samiti</span>
    </div>
    <div class="tag">INTERN<br>प्रशिक्षु</div>
  </div>
  <div class="card-body">
    <div class="photo"><span>फोटो</span><small>Photo</small></div>
    <div class="who">
      <div class="nm">आवेदक का नाम / Name</div>
      <div class="role">Internship Trainee</div>
      <div class="idrow"><span class="idlab">ID</span><span class="idval">SSF-INT-2027-0001</span><span class="pill">Active</span></div>
      <div class="pr">Internship Programme — January 2027</div>
    </div>
  </div>
  <div class="card-foot">
    <div><span>जारी / Issued</span><b>01 January 2027</b></div>
    <div><span>मान्य / Valid till</span><b>31 January 2027</b></div>
    <div><span>माध्यम / Mode</span><b>Online · Remote</b></div>
  </div>
</div>`;
  }
  return `<div class="card back">
  <div class="bk-top">पहचान-पत्र के नियम · Card conditions</div>
  <ul>
    <li>यह पहचान-पत्र केवल प्रशिक्षु (Intern) के रूप में पहचान के लिए है।</li>
    <li>यह किसी प्रकार की नौकरी, वेतन या संस्था की ओर से हस्ताक्षर/प्रतिनिधित्व का अधिकार नहीं देता।</li>
    <li>कार्यकाल समाप्त होने पर यह कार्ड स्वतः अमान्य हो जाता है।</li>
    <li>खो जाने पर तुरंत कार्यालय को सूचित करें; दुरुपयोग दंडनीय है।</li>
    <li>यह कार्ड किसी व्यक्ति से धन, दस्तावेज़ या सहयोग माँगने के लिए नहीं है।</li>
  </ul>
  <div class="bk-foot">
    <div class="qr">सत्यापन<br>QR</div>
    <div class="bkinfo">
      <div><b>सत्यापन:</b> swastiksrijan.org/Internship · IMS अभिलेख से मिलान</div>
      <div><b>संपर्क:</b> info@swastiksrijan.org · +91 97183 46691</div>
      <div class="auth">अधिकृत हस्ताक्षर · Authorised signatory</div>
    </div>
  </div>
</div>`;
};

const idPair = (copyLabel, footNote) => `<div class="pair-wrap">
  <div class="pair-label">${copyLabel}</div>
  <div class="pair">${idCard('front')}<div class="cut"></div>${idCard('back')}</div>
  <div class="pair-note">${footNote}</div>
</div>`;

const idSheet = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
${FONTS}@page{size:A4 portrait;margin:10mm}
${BASE}${GRID}
body{font-size:9pt}
.sheet{height:277mm;display:flex;flex-direction:column}
.head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #12345A;padding-bottom:4px}
.head b{font-size:11.4pt;color:#12345A}
.head span{font-size:8pt;color:#8b9ba8}
.pair-wrap{margin-top:7mm}
.pair-label{font-size:7.6pt;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#176447;margin-bottom:1.6mm}
.pair{display:flex}
.cut{align-self:stretch;border-left:1px dashed #b9c4cb;margin:0 1mm}
.pair-note{font-size:7.2pt;color:#6a7a84;margin-top:1.6mm}
.card{width:85.6mm;height:54mm;border-radius:3mm;overflow:hidden;position:relative;color:#fff;
  background:linear-gradient(135deg,#12345A 0%,#134a63 55%,#176447 100%);box-shadow:0 0.6mm 1.6mm rgba(0,0,0,.16)}
.front .card-top{display:flex;align-items:center;gap:2.2mm;padding:2.6mm 3mm 1.6mm;background:rgba(255,255,255,.08)}
.front .card-top img{width:9mm;height:9mm;object-fit:contain;background:#fff;border-radius:50%;padding:.6mm}
.ct b{display:block;font-size:7.6pt;line-height:1.15}
.ct span{font-size:5.4pt;letter-spacing:.4px;opacity:.82}
.tag{margin-left:auto;background:#B8860B;color:#fff;font-size:5.2pt;font-weight:700;text-align:center;padding:1mm 1.6mm;border-radius:1.2mm;letter-spacing:.3px;line-height:1.2}
.card-body{display:flex;gap:3mm;padding:2.4mm 3mm 0}
.photo{width:20mm;height:25mm;border:1.2px solid rgba(255,255,255,.7);border-radius:1.6mm;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:5.6pt;opacity:.85;background:rgba(255,255,255,.07)}
.photo small{font-size:4.8pt;opacity:.7}
.who{flex:1;min-width:0}
.nm{font-size:9.4pt;font-weight:700;line-height:1.2;border-bottom:1px dotted rgba(255,255,255,.45);padding-bottom:.6mm}
.role{font-size:6.4pt;color:#d9e6df;margin-top:.8mm}
.idrow{display:flex;align-items:center;gap:1.4mm;margin-top:1.4mm}
.idlab{font-size:5pt;background:rgba(255,255,255,.18);padding:.4mm 1mm;border-radius:.8mm;letter-spacing:.4px}
.idval{font-family:L;font-size:7pt;font-weight:700;letter-spacing:.3px}
.pill{margin-left:auto;background:#2f9e6b;font-size:4.8pt;padding:.4mm 1.4mm;border-radius:3mm;letter-spacing:.3px}
.pr{font-size:5.6pt;opacity:.85;margin-top:1mm}
.card-foot{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);gap:1mm;padding:1.8mm 3mm 2.2mm;background:rgba(0,0,0,.22)}
.card-foot span{display:block;font-size:4.6pt;opacity:.72;letter-spacing:.3px;text-transform:uppercase}
.card-foot b{font-size:5.6pt;font-weight:700}
.back{background:linear-gradient(160deg,#0f2b45,#173f36);padding:2.6mm 3mm}
.bk-top{font-size:6.6pt;font-weight:700;letter-spacing:.4px;border-bottom:1px solid rgba(255,255,255,.25);padding-bottom:1mm}
.back ul{list-style:none;margin:1.6mm 0 0}
.back li{font-size:5.2pt;line-height:1.42;opacity:.9;padding-left:2.2mm;position:relative;margin-bottom:.5mm}
.back li:before{content:'•';position:absolute;left:.4mm}
.bk-foot{position:absolute;left:3mm;right:3mm;bottom:2.4mm;display:flex;gap:2.4mm;align-items:flex-end}
.qr{width:13mm;height:13mm;border:1px solid rgba(255,255,255,.55);border-radius:1.2mm;font-size:4.6pt;display:flex;align-items:center;justify-content:center;text-align:center;opacity:.8}
.bkinfo{flex:1;font-size:4.9pt;line-height:1.5;opacity:.92}
.auth{margin-top:1mm;border-top:1px dotted rgba(255,255,255,.45);padding-top:.8mm;font-size:4.6pt;opacity:.75}
.note{background:#fdf7e8;border:1px solid #e8d9a8;border-radius:5px;padding:6px 9px;font-size:8.4pt;line-height:1.45;color:#4a4230;margin-top:6mm}
.small{font-size:8.2pt;color:#5a6a75;line-height:1.5}
.steps{margin-top:5mm;display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}
.step{border:1px solid #d3e0d9;border-radius:6px;padding:3mm;background:#f7faf8}
.step b{display:block;font-size:8.4pt;color:#12345A}
.step span{font-size:7.4pt;color:#5a6a75;line-height:1.4}
.foot{margin-top:auto;border-top:1px solid #d6dee2;padding-top:3px;font-size:7pt;color:#8b9ba8;display:flex;justify-content:space-between}
</style></head><body><div class="sheet">
  <div class="head"><div><b>इंटर्न पहचान-पत्र · Internship Identity Card</b><br><span>मुद्रण हेतु शीट — काटकर कार्ड बनाएँ (CR80 · 85.6 × 54 mm)</span></div><div><span>SSF-INT-2027-0001</span></div></div>

  ${idPair('प्रति 1 — इंटर्न हेतु · Copy 1 for the intern', 'सामने का भाग (Front) एक ओर, पीछे का भाग (Back) दूसरी ओर — लेमिनेशन के बाद।')}
  ${idPair('प्रति 2 — कार्यालय अभिलेख हेतु · Copy 2 for the office file', 'कार्यालय प्रति पर मुहर लगाकर IMS अभिलेख के साथ रखें।')}

  <div class="note"><b>जरूरी:</b> कार्ड पर स्पष्ट है कि व्यक्ति <b>Intern (प्रशिक्षु)</b> है — कर्मचारी या संस्था का अधिकृत प्रतिनिधि नहीं; कार्ड पर हस्ताक्षर का अधिकार नहीं। इससे संस्था और इंटर्न दोनों सुरक्षित रहते हैं।</div>

  <div class="small" style="margin-top:4mm"><b>मुद्रण:</b> 100% scale (Fit to page नहीं), 250–300 GSM कार्ड पेपर।</div>

  <div class="steps">
    <div class="step"><b>1. चयन</b><span>चयन पत्र जारी + स्वीकृति प्राप्त</span></div>
    <div class="step"><b>2. ID क्रमांक</b><span>IMS में रिकॉर्ड बनते ही SSF-INT-… जारी</span></div>
    <div class="step"><b>3. कार्ड</b><span>फोटो सहित डिजिटल कार्ड इंटर्न पोर्टल पर</span></div>
    <div class="step"><b>4. कार्यकाल</b><span>समाप्ति पर कार्ड स्वतः अमान्य</span></div>
  </div>

  <div class="small" style="margin-top:5mm"><b>जारी रिकॉर्ड · Issue record (कार्यालय प्रयोग हेतु)</b></div>
  <table style="margin-top:1.5mm">
    <tr><td style="width:26%;color:#3b4c56;font-size:8pt">इंटर्न का नाम</td><td></td><td style="width:26%;color:#3b4c56;font-size:8pt">इंटर्न आईडी</td><td style="width:20%"></td></tr>
    <tr><td style="color:#3b4c56;font-size:8pt">कार्यक्रम / विभाग</td><td></td><td style="color:#3b4c56;font-size:8pt">माध्यम</td><td></td></tr>
    <tr><td style="color:#3b4c56;font-size:8pt">वैधता (से – तक)</td><td></td><td style="color:#3b4c56;font-size:8pt">फोटो प्राप्त</td><td></td></tr>
    <tr><td style="color:#3b4c56;font-size:8pt">जारीकर्ता का नाम एवं हस्ताक्षर</td><td></td><td style="color:#3b4c56;font-size:8pt">जारी दिनांक</td><td></td></tr>
  </table>

  <div class="foot"><span>स्वास्तिक सृजन फाउंडेशन समिति · रीवा (म.प्र.) · swastiksrijan.org</span><span>पृष्ठ 1 / 1</span></div>
</div></body></html>`;

// ------------------------------------------------------------- selection letter
const selectionLetter = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
${FONTS}@page{size:A4 portrait;margin:14mm 15mm}
${BASE}${GRID}${HEAD_CSS}
.sheet{height:265mm;display:flex;flex-direction:column}
.ref{display:flex;justify-content:space-between;font-size:8.6pt;color:#3b4c56;margin-bottom:6px}
.subject{font-size:9.6pt;font-weight:700;color:#12345A;margin:8px 0 6px}
.terms td:first-child{width:38%;color:#3b4c56;font-size:8.4pt}
.terms td:last-child{font-weight:700;color:#12345A;font-size:9pt}
ol{margin:4px 0 0 18px;font-size:9pt}
ol li{margin-bottom:3px}
.sig{display:grid;grid-template-columns:repeat(12,1fr);column-gap:14px;margin-top:auto}
</style></head><body><div class="sheet">
  ${LETTERHEAD('चयन पत्र<br>Selection Letter')}
  <div class="ref"><span>संदर्भ / Ref: <b>SSF-ILTR-2027-0001</b></span><span>दिनांक / Date: ____________</span></div>
  <p style="font-size:9pt">प्रति / To,<br><b style="font-size:10.4pt">आवेदक का नाम / Applicant name</b><br>
  <span class="small">पता / Address · मोबाइल · ईमेल</span></p>
  <div class="subject">विषय: इंटर्नशिप हेतु चयन — Selected for Internship Programme</div>
  <p>आदरणीय / Dear <b>____________</b>,</p>
  <p>हमें यह सूचित करते हुए प्रसन्नता है कि <b>स्वास्तिक सृजन फाउंडेशन समिति</b> ने आपके आवेदन
  (<b>SSF/APP/27/____</b>) की समीक्षा के बाद आपका चयन <b>इंटर्नशिप कार्यक्रम</b> हेतु किया है।
  यह पत्र आपके कार्यकाल की शर्तें दर्शाता है और जॉइनिंग की तिथि से प्रभावी होगा।</p>
  <table class="terms" style="margin-top:8px">
    <tr><td>इंटर्न आईडी / Intern ID</td><td>SSF-INT-2027-0001</td></tr>
    <tr><td>कार्यक्षेत्र / Internship area</td><td>________________</td></tr>
    <tr><td>कार्यक्रम / Programme</td><td>Internship / Volunteering / Fellowship / Research</td></tr>
    <tr><td>माध्यम / Mode</td><td>Online · Remote / Field / On-site / Hybrid</td></tr>
    <tr><td>अवधि / Duration</td><td>____ दिन / माह — प्रारंभ ________ से ________ तक</td></tr>
    <tr><td>नामित मार्गदर्शक / Supervisor</td><td>________________</td></tr>
    <tr><td>साप्ताहिक समय / Weekly commitment</td><td>________________</td></tr>
    <tr><td>शुल्क / Stipend</td><td>निःशुल्क एवं अवैतनिक (Unpaid) · कोई प्रतिपूर्ति नहीं</td></tr>
    <tr><td>प्रमाण-पत्र / Certificate</td><td>पूर्णता एवं मूल्यांकन के आधार पर</td></tr>
  </table>
  <h2>शर्तें · Terms of the internship</h2>
  <ol>
    <li>यह इंटर्नशिप <b>स्वैच्छिक शैक्षणिक अनुभव</b> है — यह नौकरी नहीं है और न ही भविष्य में नौकरी का दावा बनती है।</li>
    <li>मार्गदर्शक द्वारा दिए गए कार्य, समय-सीमा और रिपोर्टिंग प्रारूप का पालन करना आवश्यक होगा।</li>
    <li>यात्रा, भोजन, आवास, इंटरनेट/डेटा और अन्य सभी खर्च इंटर्न स्वयं वहन करेगा।</li>
    <li>संस्था की गोपनीयता, आचरण और सुरक्षा नीति का पालन सभी परिस्थितियों में आवश्यक है।</li>
    <li>फोटो, डेटा, दस्तावेज़ या केस-स्टडी का उपयोग संस्था की लिखित अनुमति के बिना नहीं किया जाएगा।</li>
    <li>जॉइनिंग के समय पहचान-पत्र (मतदाता पहचान-पत्र / DL / पासपोर्ट / आधार) केवल दिखाना होगा — कॉपी नहीं ली जाती।</li>
    <li>संस्था किसी भी चरण पर कोई शुल्क नहीं लेती। यदि कोई पैसे माँगे तो तुरंत सूचित करें।</li>
    <li>नियमों के उल्लंघन या कार्य में लापरवाही पर संस्था इंटर्नशिप बिना पूर्व सूचना समाप्त कर सकती है।</li>
  </ol>
  <div class="note"><b>आवश्यक:</b> कृपया इस पत्र की एक प्रति पर हस्ताक्षर करके <b>________</b> तक ईमेल/WhatsApp से भेजें, तभी जॉइनिंग दर्ज होगी। साथ में किसी भी सरकारी दस्तावेज़ की कॉपी न भेजें।</div>
  <div class="sig">
    ${field('आपका हस्ताक्षर (स्वीकृति हेतु)', 6, 16)}${field('संस्था की ओर से अधिकृत हस्ताक्षर', 6, 16)}
    ${field('नाम एवं दिनांक', 6, 14)}${field('नाम, पद एवं मुहर', 6, 14)}
  </div>
  <div class="foot"><span>info@swastiksrijan.org · +91 97183 46691</span><span>स्वास्तिक सृजन फाउंडेशन समिति</span></div>
</div></body></html>`;

// ------------------------------------------------------------- work assignment
const assignment = Array.from({ length: 8 })
  .map((_, i) => `<tr><td style="width:8%">${i + 1}</td><td></td><td></td><td style="width:20%"></td></tr>`)
  .join('');

const workAssignment = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
${FONTS}@page{size:A4 portrait;margin:14mm 15mm}
${BASE}${GRID}${HEAD_CSS}
.sheet{height:265mm;display:flex;flex-direction:column}
</style></head><body><div class="sheet">
  ${LETTERHEAD('कार्य आवंटन<br>Work Assignment')}
  <h1>कार्य आवंटन पत्र <span style="font-size:9pt;color:#5a6a75;font-weight:400">· Work Assignment</span></h1>
  <div class="grid" style="margin-top:6px">
    ${field('इंटर्न का नाम', 6)}${field('इंटर्न आईडी', 6)}
    ${field('कार्यक्रम / विभाग', 6)}${field('अवधि', 3)}${field('माध्यम', 3)}
    ${field('मार्गदर्शक / Supervisor', 6)}${field('संपर्क (ईमेल / फोन)', 6)}
    ${field('प्रारंभ तिथि', 4)}${field('समीक्षा तिथि (मध्य)', 4)}${field('अंतिम प्रस्तुति तिथि', 4)}
  </div>

  <h2>1. कार्य-भाग · Assigned tasks</h2>
  <table><thead><tr><th>क्र.</th><th>कार्य / Task</th><th>अपेक्षित परिणाम / Output</th><th>समय-सीमा</th></tr></thead>
  <tbody>${assignment}</tbody></table>

  <h2>2. अपेक्षित परिणाम · Deliverables</h2>
  <div class="grid">
    ${field('प्रतिवेदन / Report', 12)}${field('डेटा / अभिलेख (फोटो, सूची, साक्षात्कार नोट्स)', 12)}
    ${field('अंतिम प्रस्तुति (PPT / सारांश)', 12)}
  </div>

  <h2>3. रिपोर्टिंग एवं समीक्षा · Reporting & review</h2>
  <div class="row" style="display:flex;gap:18px;margin:4px 0 2px">
    ${cb('साप्ताहिक लिखित प्रगति')}${cb('साप्ताहिक बैठक/कॉल')}${cb('मासिक समीक्षा')}${cb('उपस्थिति रजिस्टर')}
  </div>
  <div class="grid">${field('रिपोर्ट भेजने का माध्यम / समय', 12)}</div>

  <h2>4. अनुपालन · Compliance</h2>
  <div class="small">
    सभी कार्य संस्था की नीतियों, गोपनीयता और सुरक्षा मानकों के अनुसार होंगे। किसी भी दस्तावेज़, तस्वीर या व्यक्तिगत डेटा का उपयोग केवल आवंटित कार्य के लिए होगा।
    इंटर्न किसी भी व्यक्ति/संस्था से धन, दस्तावेज़ या सहयोग नहीं माँगेगा; ऐसा कोई अनुरोध मिलने पर तुरंत कार्यालय को सूचित करेगा।
  </div>

  <h2>5. स्वीकृति · Acknowledgement</h2>
  <div class="small">मैंने उपरोक्त कार्य, समय-सीमा और शर्तें पढ़कर स्वीकार की हैं। मैं निर्धारित समय पर प्रगति एवं अंतिम प्रस्तुति दूँगा/दूँगी।</div>
  <div class="sign">
    ${field('इंटर्न का हस्ताक्षर एवं दिनांक', 6, 16)}${field('मार्गदर्शक का हस्ताक्षर एवं दिनांक', 6, 16)}
  </div>
  <div class="foot"><span>इंटर्न आईडी से जुड़ा अभिलेख IMS में रखा जाता है</span><span>स्वास्तिक सृजन फाउंडेशन समिति</span></div>
</div></body></html>`;

// ---------------------------------------------------------- completion certificate
const certificate = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
${FONTS}@page{size:A4 landscape;margin:0}
${BASE}
body{font-size:10.5pt}
.sheet{width:297mm;height:210mm;padding:10mm;background:#fdfcf8}
.frame{height:100%;border:2.5px solid #12345A;border-radius:4px;padding:2.2mm;position:relative}
.inner{height:100%;border:1px solid #B8860B;border-radius:3px;padding:9mm 14mm;display:flex;flex-direction:column;align-items:center;text-align:center;position:relative}
.corner{position:absolute;width:16mm;height:16mm;border:2px solid #B8860B}
.c1{top:5mm;left:5mm;border-right:0;border-bottom:0}
.c2{top:5mm;right:5mm;border-left:0;border-bottom:0}
.c3{bottom:5mm;left:5mm;border-right:0;border-top:0}
.c4{bottom:5mm;right:5mm;border-left:0;border-top:0}
.lh{display:flex;align-items:center;gap:4mm}
.lh img{width:16mm;height:16mm;object-fit:contain}
.org{font-size:15pt;font-weight:700;color:#12345A;line-height:1.2}
.org2{font-size:9pt;color:#176447;letter-spacing:.6px;margin-top:.5mm}
.reg{font-size:7.6pt;color:#6a7a84;margin-top:.6mm}
.title{margin-top:6mm;font-size:26pt;font-weight:700;color:#12345A;letter-spacing:1px}
.title small{display:block;font-size:11pt;color:#8b9ba8;letter-spacing:1.4px;font-weight:400;margin-top:1mm}
.lead{margin-top:5mm;font-size:10.5pt;color:#3b4c56}
.name{margin:3mm 0 1mm;font-size:24pt;font-weight:700;color:#0f2b45;border-bottom:1.5px solid #B8860B;padding:0 8mm 1.5mm;min-width:110mm}
.body{margin-top:4mm;font-size:10.6pt;line-height:1.65;max-width:200mm;color:#26343d}
.meta{display:flex;gap:6mm;margin-top:6mm;font-size:9pt;color:#3b4c56;justify-content:center;flex-wrap:wrap}
.meta b{color:#12345A}
.sign{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;padding:0 6mm}
.sig{text-align:center;font-size:8.6pt;color:#3b4c56}
.sig .line{width:55mm;border-top:1px dotted #54636e;margin-bottom:1.5mm}
.seal{width:26mm;height:26mm;border:1.6px dashed #B8860B;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:6.6pt;color:#B8860B;text-align:center;line-height:1.2}
.foot{margin-top:4mm;font-size:7.4pt;color:#8b9ba8}
.wm{position:absolute;top:50%;left:50%;width:92mm;height:92mm;transform:translate(-50%,-58%);opacity:.055;pointer-events:none}
.assess{display:flex;gap:8mm;justify-content:center;font-size:8.6pt;color:#3b4c56;margin-top:5mm}
.assess span{border-bottom:1px dotted #54636e;min-width:34mm;display:inline-block}
</style></head><body><div class="sheet"><div class="frame"><div class="inner">
  <img class="wm" src="data:image/png;base64,${logo}" alt="">
  <span class="corner c1"></span><span class="corner c2"></span><span class="corner c3"></span><span class="corner c4"></span>
  <div class="lh">
    <img src="data:image/png;base64,${logo}" alt="">
    <div style="text-align:left">
      <div class="org">स्वास्तिक सृजन फाउंडेशन समिति</div>
      <div class="org2">SWASTIK SRIJAN FOUNDATION SAMITI</div>
      <div class="reg">पंजीकरण 05/22/03/11448/13 · रीवा (म.प्र.) · कार्यक्षेत्र: सम्पूर्ण भारत</div>
    </div>
  </div>

  <div class="title">प्रमाण-पत्र<small>CERTIFICATE OF INTERNSHIP COMPLETION</small></div>
  <div class="lead">यह प्रमाणित किया जाता है कि</div>
  <div class="name">आवेदक का नाम</div>
  <div class="body">
    ने <b>स्वास्तिक सृजन फाउंडेशन समिति</b> के <b>इंटर्नशिप कार्यक्रम</b> में
    <b>________</b> विभाग में <b>________</b> से <b>________</b> तक सफलतापूर्वक कार्य किया।
  </div>
  <div class="meta">
    <span>इंटर्न आईडी: <b>SSF-INT-2027-0001</b></span>
    <span>अवधि: <b>____ माह</b></span>
    <span>माध्यम: <b>Online / Field</b></span>
    <span>प्रमाण-पत्र क्रमांक: <b>SSF-ICERT-2027-0001</b></span>
  </div>
  <div class="assess"><span>कार्य-मूल्यांकन: उत्कृष्ट / संतोषजनक</span><span>उपस्थिति: ______ %</span></div>
  <div class="sign">
    <div class="sig"><div class="line"></div>मार्गदर्शक / Supervisor</div>
    <div class="seal">संस्था<br>मुहर</div>
    <div class="sig"><div class="line"></div>अधिकृत हस्ताक्षर · Authorised Signatory</div>
  </div>
  <div class="foot">यह प्रमाण-पत्र IMS अभिलेख के आधार पर जारी होता है · सत्यापन: swastiksrijan.org/Internship · info@swastiksrijan.org</div>
</div></div></div></body></html>`;

const DOCS = [
  { file: 'SSF-Internship-ID-Card.pdf', html: idSheet, format: 'A4', landscape: false, margin: '10mm' },
  { file: 'SSF-Internship-Selection-Letter.pdf', html: selectionLetter, format: 'A4', landscape: false },
  { file: 'SSF-Internship-Work-Assignment.pdf', html: workAssignment, format: 'A4', landscape: false },
  { file: 'SSF-Internship-Completion-Certificate.pdf', html: certificate, format: 'A4', landscape: true, margin: '0' },
];

fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const preview = process.argv.includes('--preview');

for (const doc of DOCS) {
  await page.setContent(doc.html, { waitUntil: 'load' });
  await page.pdf({
    path: path.join(outDir, doc.file),
    format: doc.format,
    landscape: Boolean(doc.landscape),
    printBackground: true,
    margin: doc.margin ? { top: doc.margin, bottom: doc.margin, left: doc.margin, right: doc.margin } : undefined,
  });
  if (preview) {
    const w = doc.landscape ? 1123 : 794;
    const h = doc.landscape ? 794 : 1123;
    await page.setViewport({ width: w, height: h });
    await page.setContent(doc.html, { waitUntil: 'load' });
    await page.screenshot({ path: `/tmp/${doc.file.replace('.pdf', '.png')}`, fullPage: true });
  }
  console.log('wrote', doc.file);
}

await browser.close();
