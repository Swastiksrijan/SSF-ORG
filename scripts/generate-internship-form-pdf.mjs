// Renders the printable internship / volunteering application form.
// Run manually after changing the form fields: node scripts/generate-internship-form-pdf.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const out = path.join(root, 'public/forms/SSF-Internship-Application-Form.pdf');
const b64 = (file) => fs.readFileSync(path.join(root, file)).toString('base64');

const regular = b64('src/assets/fonts/NotoSansDevanagari-Regular.ttf');
const bold = b64('src/assets/fonts/NotoSansDevanagari-Bold.ttf');
const latin = b64('src/assets/fonts/PlusJakartaSans-Variable.ttf');
const logo = b64('public/brand/logo/ssf-logo-round.png');

const departments = [
  'ग्रामीण एवं सामुदायिक विकास / Rural & Community Development',
  'महिला एवं बाल विकास / Women & Child Development',
  'कृषि, पशुपालन एवं आजीविका / Agriculture & Livelihoods',
  'शिक्षा, प्रशिक्षण एवं कौशल / Education & Skill Development',
  'स्वास्थ्य, पोषण एवं जागरूकता / Health, Nutrition & Awareness',
  'पर्यावरण, वन एवं जैव विविधता / Environment & Biodiversity',
  'नवीकरणीय ऊर्जा एवं स्थिरता / Renewable Energy & Sustainability',
  'सरकारी योजनाएँ एवं नीति / Government Schemes & Policy',
  'सामाजिक न्याय एवं समावेशन / Social Justice & Inclusion',
  'उद्यमिता एवं सामाजिक उद्यम / Entrepreneurship & Enterprise',
  'शोध, अनुश्रवण एवं मूल्यांकन / Research, Monitoring & Evaluation',
  'मीडिया, संचार एवं डिजिटल / Media, Communication & Digital',
  'संस्था प्रबंधन, HR एवं प्रशासन / NGO Management & Administration',
  'संस्कृति, नैतिकता एवं राष्ट्रीय जागरूकता / Culture & National Awareness',
];

const box = (w = 100) => `<span class="line" style="width:${w}%"></span>`;
const field = (label, width = 100) => `<div class="field" style="width:${width}%"><span class="lbl">${label}</span>${box()}</div>`;
const checkbox = (text) => `<span class="cb"><span class="sq"></span>${text}</span>`;

const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/ttf;base64,${regular}) format('truetype');font-weight:400}
@font-face{font-family:D;src:url(data:font/ttf;base64,${bold}) format('truetype');font-weight:700}
@font-face{font-family:L;src:url(data:font/ttf;base64,${latin}) format('truetype');font-weight:100 900}
*{box-sizing:border-box}
body{font-family:D,L,sans-serif;color:#1c2b36;font-size:10.2pt;line-height:1.45;margin:0}
h1{font-size:15pt;margin:0;color:#12345A;letter-spacing:.2px}
h2{font-size:10.5pt;margin:12px 0 6px;color:#12345A;border-bottom:1.5px solid #176447;padding-bottom:3px;text-transform:uppercase;letter-spacing:.6px}
.head{display:flex;gap:12px;align-items:center;border-bottom:3px double #12345A;padding-bottom:8px}
.logo{width:62px;height:62px;object-fit:contain}
.org{font-size:9.5pt;color:#3c4d5a}
.title{margin:10px 0 2px;font-size:12.5pt;font-weight:700;color:#12345A}
.sub{font-size:9pt;color:#54636e;margin-bottom:6px}
.row{display:flex;gap:14px;flex-wrap:nowrap}
.field{display:flex;align-items:flex-end;gap:6px;margin:7px 0}
.lbl{font-size:9.2pt;color:#33454f;white-space:nowrap}
.line{flex:1;border-bottom:1px dotted #7d8c96;height:15px;display:block}
.cb{display:inline-flex;align-items:center;gap:5px;margin:3px 12px 3px 0;font-size:9.3pt}
.sq{width:9px;height:9px;border:1px solid #54636e;display:inline-block;border-radius:2px}
.dept{display:grid;grid-template-columns:1fr 1fr;gap:1px 12px}
.small{font-size:8.4pt;color:#54636e}
.decl{font-size:9pt;background:#f4f7f5;border:1px solid #cfdcd5;border-radius:6px;padding:7px 9px;margin-top:6px}
.photo{width:88px;height:108px;border:1px dashed #7d8c96;border-radius:4px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:8pt;color:#7d8c96}
table{width:100%;border-collapse:collapse;font-size:8.8pt}
th,td{border:1px solid #9aa9b3;padding:4px 5px;text-align:left}
th{background:#eef2f0;color:#12345A}
.office{border:1px solid #12345A;border-radius:6px;padding:7px 9px;margin-top:8px;font-size:8.8pt}
.foot{margin-top:10px;font-size:7.8pt;color:#7d8c96;border-top:1px solid #d6dee2;padding-top:3px;display:flex;justify-content:space-between}
h2{page-break-after:avoid}
table,.decl,.office{page-break-inside:avoid}
</style></head><body>
<div class="head">
  <img class="logo" src="data:image/png;base64,${logo}" alt="">
  <div>
    <h1>स्वस्तिक सृजन फाउंडेशन समिति</h1>
    <div class="org">Swastik Srijan Foundation Samiti · पंजीकरण क्रमांक 05/22/03/11448/13 · स्थापना 2013 · कार्यक्षेत्र: सम्पूर्ण भारत</div>
    <div class="org">swastiksrijan.org · info@swastiksrijan.org · +91 97183 46691</div>
  </div>
  <div class="photo">फोटो चिपकाएँ<br>(वैकल्पिक)</div>
</div>

<div class="title">इंटर्नशिप / स्वयंसेवा / फेलोशिप / शोध — आवेदन फॉर्म</div>
<div class="sub">Application Form · All India Internship, Volunteering, Fellowship &amp; Research Programme · कृपया साफ़ अक्षरों में भरें</div>

<h2>1. व्यक्तिगत जानकारी · Personal details</h2>
${field('पूरा नाम / Full name')}
${field('पिता / माता का नाम')}
<div class="row">${field('जन्म तिथि', 32)}${field('लिंग', 22)}${field('आयु', 16)}</div>
<div class="row">${field('मोबाइल / WhatsApp', 46)}${field('ईमेल', 54)}</div>
${field('पूरा पता (गाँव / मोहल्ला)')}
<div class="row">${field('जिला', 34)}${field('राज्य', 33)}${field('पिन कोड', 25)}</div>

<h2>2. शैक्षणिक जानकारी · Education</h2>
<table>
  <tr><th style="width:26%">परीक्षा / डिग्री</th><th style="width:32%">संस्थान / विश्वविद्यालय</th><th style="width:16%">वर्ष</th><th style="width:14%">प्राप्तांक</th><th>विषय</th></tr>
  <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>
  <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>
  <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>
</table>
<div class="row">${field('वर्तमान कोर्स / सेमेस्टर', 48)}${field('कॉलेज का पता', 52)}</div>

<h2>3. कार्यक्रम एवं विभाग · Programme &amp; department</h2>
<div style="margin:2px 0 4px">
  <b class="small">कार्यक्रम चुनें:</b><br>
  ${checkbox('इंटर्नशिप / Internship')}${checkbox('स्वयंसेवा / Volunteering')}${checkbox('परियोजना फेलोशिप / Fellowship')}${checkbox('शोध सहयोग / Research')}
</div>
<b class="small">इच्छित विभाग (एक या दो चुनें):</b>
<div class="dept">
  ${departments.map((d) => checkbox(d)).join('')}
</div>

<h2>4. कार्य व्यवस्था · Working arrangement</h2>
<div><b class="small">माध्यम:</b> ${checkbox('Online / Remote')}${checkbox('Field / अपने जिले में')}${checkbox('On-site / कार्यालय या परियोजना स्थल')}${checkbox('Hybrid')}</div>
<div class="row">${field('पसंदीदा अवधि (15 दिन – 6 माह)', 40)}${field('प्रारंभ तिथि', 24)}${field('साप्ताहिक उपलब्ध समय', 36)}</div>
${field('कौशल (लेखन, डिज़ाइन, कंप्यूटर, डेटा, फील्डवर्क, भाषाएँ)')}
${field('पोर्टफोलियो / कार्य लिंक (यदि हो)')}
${field('पूर्व अनुभव / स्वयंसेवा (यदि हो)')}
<div class="field" style="display:block"><span class="lbl">आप SSF के साथ क्यों जुड़ना चाहते हैं? (2–3 पंक्तियाँ)</span>
  <div style="margin-top:6px;border-bottom:1px dotted #7d8c96;height:14px"></div>
  <div style="border-bottom:1px dotted #7d8c96;height:14px"></div>
  <div style="border-bottom:1px dotted #7d8c96;height:14px"></div>
</div>

<h2>5. संलग्न दस्तावेज़ · Enclosures</h2>
<div>${checkbox('Resume / CV')}${checkbox('कॉलेज अनुशंसा / NOC (यदि आवश्यक हो)')}${checkbox('कार्य के नमूने / पोर्टफोलियो')}${checkbox('कोई नहीं (स्वयंसेवा के लिए)')}</div>
<div class="small" style="margin-top:2px">आधार, PAN या अन्य सरकारी पहचान-पत्र इस फॉर्म के साथ न भेजें।</div>

<div class="decl">
<b>घोषणा / Declaration:</b> मैं घोषणा करता/करती हूँ कि ऊपर दी गई जानकारी सत्य है। मैंने संस्था की इंटर्नशिप नीति पढ़ी है और समझता/समझती हूँ कि — (1) आवेदन, चयन, प्रशिक्षण या प्रमाण-पत्र के किसी भी चरण पर <b>कोई शुल्क नहीं</b> लिया जाता; (2) भुगतान/मानदेय तथा खर्च की स्थिति संबंधित लिखित पत्र (Offer/Joining Letter) में स्पष्ट होगी और सामान्यतः यात्रा, भोजन, आवास व इंटरनेट का खर्च मैं स्वयं वहन करूँगा/करूँगी; (3) यह नियुक्ति नहीं है और इससे सेवा-संबंध उत्पन्न नहीं होता; (4) चयन संस्था की आवश्यकता व उपलब्धता पर निर्भर है; (5) बाल एवं समुदाय सुरक्षा, गोपनीयता तथा आचरण नियमों का पालन करूँगा/करूँगी। यदि मैं 18 वर्ष से कम हूँ तो अभिभावक की लिखित सहमति संलग्न है।
<div class="row" style="margin-top:10px">${field('हस्ताक्षर', 42)}${field('दिनांक', 26)}${field('स्थान', 32)}</div>
</div>

<div class="office">
<b>कार्यालय उपयोग हेतु / For office use only:</b>
<div class="row">${field('आवेदन क्रमांक', 34)}${field('प्राप्ति दिनांक', 28)}${field('स्थिति', 38)}</div>
<div class="row">${field('आवंटित विभाग', 40)}${field('मार्गदर्शक', 30)}${field('अवधि', 30)}</div>
</div>

<div class="foot">
  <span>स्वस्तिक सृजन फाउंडेशन समिति · वार्ड नं. 1, दादर, पोस्ट ऑफिस राहत, जिला रीवा, मध्य प्रदेश – 486446</span>
  <span>swastiksrijan.org/Internship</span>
</div>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
fs.mkdirSync(path.dirname(out), { recursive: true });
await page.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '14mm', left: '12mm', right: '12mm' } });
if (process.argv.includes('--preview')) {
  await page.setViewport({ width: 794, height: 1123 });
  await page.screenshot({ path: '/tmp/internship-form-preview.png', fullPage: true });
}
await browser.close();
console.log('wrote', out);
