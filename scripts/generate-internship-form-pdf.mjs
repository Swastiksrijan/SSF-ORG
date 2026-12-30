// Renders the printable internship / volunteering application form.
// Run after changing the form fields: node scripts/generate-internship-form-pdf.mjs [--preview]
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

const cb = (text) => `<span class="cb"><span class="sq"></span>${text}</span>`;
const field = (label, span = 12) => `<div class="f" style="grid-column:span ${span}"><span class="lbl">${label}</span><span class="ln"></span></div>`;
const ruled = (n) => `<div class="ruled">${'<span></span>'.repeat(n)}</div>`;

const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/ttf;base64,${regular}) format('truetype');font-weight:400}
@font-face{font-family:D;src:url(data:font/ttf;base64,${bold}) format('truetype');font-weight:700}
@font-face{font-family:L;src:url(data:font/ttf;base64,${latin}) format('truetype');font-weight:100 900}
@page{size:A4;margin:11mm 11mm 12mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:D,L,sans-serif;color:#1c2b36;font-size:10pt;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{height:261mm;display:flex;flex-direction:column;page-break-after:always;position:relative}
.sheet:last-child{page-break-after:auto}
.grow{flex:1}

.head{display:flex;align-items:center;gap:10px;padding-bottom:7px;border-bottom:2.5px double #12345A}
.logo{width:56px;height:56px;object-fit:contain}
.org-name{font-size:15pt;font-weight:700;color:#12345A;letter-spacing:.2px}
.org-line{font-size:8.6pt;color:#4a5a66;margin-top:1px}
.org-addr{font-size:7.8pt;color:#12345A;margin-top:2px;line-height:1.3}
.org-addr b{letter-spacing:.2px}
.org-addr-en{font-size:7.4pt;color:#4a5a66;line-height:1.25}
.photo{width:74px;height:92px;margin-left:auto;border:1px dashed #8b9ba8;border-radius:3px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:7.4pt;color:#8b9ba8;line-height:1.3}
.head-compact{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cfd8dd;padding-bottom:4px}
.head-compact b{color:#12345A;font-size:10.5pt}

.title{margin-top:9px;font-size:12.4pt;font-weight:700;color:#12345A}
.sub{font-size:8.6pt;color:#5a6a75;margin-top:2px}
.tips{display:flex;gap:6px;margin-top:7px}
.tip{flex:1;background:#f2f6f4;border:1px solid #d3e0d9;border-radius:5px;padding:4px 7px;font-size:7.7pt;color:#24463a;line-height:1.32}
.tip b{color:#176447}

h2{margin:7px 0 4px;font-size:9.6pt;color:#12345A;text-transform:uppercase;letter-spacing:.5px;border-bottom:1.4px solid #176447;padding-bottom:2px;page-break-after:avoid}
.grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:11px;row-gap:2px}
.f{display:flex;flex-direction:column;gap:1px;min-width:0}
.lbl{font-size:8.4pt;color:#3b4c56;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln{border-bottom:1px dotted #7d8c96;height:13px}
.cb{display:inline-flex;align-items:center;gap:4px;font-size:8.6pt;margin:2px 10px 2px 0;white-space:nowrap}
.sq{width:8px;height:8px;border:1px solid #54636e;border-radius:2px;flex:none}
.dept{display:grid;grid-template-columns:1fr 1fr;column-gap:14px;row-gap:1px;margin-top:2px}
.dept .cb{font-size:8.1pt;margin:1px 0;white-space:normal}
.small{font-size:7.8pt;color:#5f6f79;line-height:1.35}

table{width:100%;border-collapse:collapse;font-size:8.4pt}
th,td{border:1px solid #9aa9b3;padding:3px 5px;text-align:left;height:17px}
th{background:#eef2f0;color:#12345A;font-weight:700}

.ruled{display:flex;flex-direction:column;gap:12px;margin-top:6px}
.ruled span{border-bottom:1px dotted #7d8c96;height:1px;display:block}

.note{background:#fdf7e8;border:1px solid #e8d9a8;border-radius:5px;padding:5px 8px;font-size:7.9pt;line-height:1.36;color:#4a4230}
.decl{background:#f4f7f5;border:1px solid #cfdcd5;border-radius:5px;padding:5px 8px;font-size:8.1pt;line-height:1.38;margin-top:4px}
.decl b{color:#12345A}
.office{border:1.2px solid #12345A;border-radius:5px;padding:4px 8px 6px;margin-top:5px}
.office h3{font-size:8.6pt;color:#12345A;margin-bottom:2px;letter-spacing:.4px}

.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #d6dee2;padding-top:3px;font-size:7.4pt;color:#8b9ba8;margin-top:auto}
.sign{display:grid;grid-template-columns:repeat(12,1fr);column-gap:14px;margin-top:6px}
</style></head><body>

<div class="sheet">
  <div class="head">
    <img class="logo" src="data:image/png;base64,${logo}" alt="">
    <div>
      <div class="org-name">स्वास्तिक सृजन फाउंडेशन समिति</div>
      <div class="org-line">Swastik Srijan Foundation Samiti · पंजीकरण क्रमांक 05/22/03/11448/13 · स्थापना 2013 · कार्यक्षेत्र: सम्पूर्ण भारत</div>
      <div class="org-line">swastiksrijan.org · info@swastiksrijan.org · +91 97183 46691</div>
      <div class="org-addr"><b>पंजीकृत कार्यालय / Registered Office:</b> वार्ड नं. 1, दादर, पोस्ट ऑफिस राहत, जिला रीवा, मध्य प्रदेश – 486446, भारत</div>
      <div class="org-addr-en">Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh – 486446, India</div>
    </div>
    <div class="photo">फोटो चिपकाएँ<br>(वैकल्पिक)</div>
  </div>

  <div class="title">इंटर्नशिप / स्वयंसेवा / फेलोशिप / शोध — आवेदन फॉर्म</div>
  <div class="sub">Application Form · All India Internship, Volunteering, Fellowship &amp; Research Programme · कृपया साफ़ अक्षरों में भरें</div>

  <div class="tips">
    <div class="tip"><b>कोई शुल्क नहीं।</b> आवेदन, चयन, प्रशिक्षण या प्रमाण-पत्र के किसी भी चरण पर पैसे नहीं लगते।</div>
    <div class="tip"><b>सब जगह से आवेदन।</b> भारत के किसी भी राज्य/जिले से; कार्य Office, Online, Field या Hybrid हो सकता है।</div>
    <div class="tip"><b>पहचान-पत्र न भेजें।</b> आधार/PAN सहित किसी पहचान-पत्र की कॉपी इस फॉर्म के साथ न लगाएँ — सत्यापन चयन के बाद।</div>
  </div>
  <div class="tip" style="margin-top:5px"><b>सहयोग स्वैच्छिक है।</b> कार्यक्रम निःशुल्क है; कोई अपनी इच्छा से संस्था के सामाजिक कार्यों को सहयोग देना चाहे तो swastiksrijan.org/Donate पर दे सकता है — इससे चयन या प्रमाण-पत्र पर कोई असर नहीं पड़ता।</div>

  <h2>1. व्यक्तिगत जानकारी · Personal details</h2>
  <div class="grid">
    ${field('पूरा नाम / Full name', 8)}${field('जन्म तिथि', 4)}
    ${field('पिता / माता का नाम', 8)}${field('लिंग', 4)}
    ${field('मोबाइल / WhatsApp', 5)}${field('ईमेल', 7)}
    ${field('पूरा पता (गाँव / मोहल्ला / मकान नं.)', 12)}
    ${field('जिला', 4)}${field('राज्य', 4)}${field('पिन कोड', 4)}
  </div>

  <h2>2. शैक्षणिक जानकारी · Education</h2>
  <table>
    <tr><th style="width:23%">परीक्षा / डिग्री</th><th style="width:26%">संस्थान / विश्वविद्यालय</th><th style="width:15%">विषय</th><th style="width:10%">वर्ष</th><th style="width:12%">प्राप्तांक</th><th>स्थिति</th></tr>
    <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>
  </table>
  <div class="grid" style="margin-top:5px">
    ${field('वर्तमान कोर्स / सेमेस्टर', 6)}${field('कॉलेज का पता', 6)}
  </div>

  <h2>3. कार्यक्रम एवं विभाग · Programme &amp; department</h2>
  <div style="margin-bottom:3px">
    ${cb('इंटर्नशिप / Internship')}${cb('स्वयंसेवा / Volunteering')}${cb('परियोजना फेलोशिप / Fellowship')}${cb('शोध सहयोग / Research')}
  </div>
  <div class="small" style="margin-bottom:1px">इच्छित विभाग — एक या दो चुनें (कोई अन्य विषय भी लिख सकते हैं):</div>
  <div class="dept">${departments.map((d) => cb(d)).join('')}</div>
  <div class="grid" style="margin-top:4px">${field('कोई अन्य विषय / क्षेत्र', 12)}</div>

  <h2>4. कार्य व्यवस्था · Working arrangement</h2>
  <div style="margin-bottom:2px">
    ${cb('Online / Remote — कहीं से भी')}${cb('Field / आपके जिले में')}${cb('On-site / कार्यालय या परियोजना स्थल')}${cb('Hybrid')}
  </div>
  <div class="grid">
    ${field('पसंदीदा अवधि (15 दिन – 6 माह)', 4)}${field('प्रारंभ तिथि', 4)}${field('साप्ताहिक उपलब्ध समय', 4)}
  </div>

  <div class="note" style="margin-top:7px"><b>ध्यान दें:</b> आवेदन करने से चयन या नियुक्ति का अधिकार नहीं बनता; चयन के बाद कार्य-विवरण, अवधि एवं शर्तें लिखित पत्र में दी जाएँगी। संस्था किसी भी चरण पर शुल्क नहीं लेती।</div>

  <div class="grow"></div>
  <div class="foot"><span>स्वास्तिक सृजन फाउंडेशन समिति · Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh – 486446</span><span>swastiksrijan.org/Internship · पृष्ठ 1 / 2</span></div>
</div>

<div class="sheet">
  <div class="head-compact">
    <b>स्वास्तिक सृजन फाउंडेशन समिति — आवेदन फॉर्म</b>
    <span class="small">पृष्ठ 2 / 2 · आवेदक का नाम: ______________________________</span>
  </div>

  <h2>5. अतिरिक्त जानकारी · Additional details</h2>
  <div class="grid">
    ${field('भाषाएँ (पढ़ना / लिखना / बोलना)', 6)}${field('संदर्भ व्यक्ति का नाम एवं मोबाइल (वैकल्पिक)', 6)}
  </div>
  <div class="small" style="margin-top:6px">आपको इस कार्यक्रम के बारे में कैसे पता चला?</div>
  <div style="margin-top:1px">${cb('वेबसाइट')}${cb('WhatsApp / सोशल मीडिया')}${cb('मित्र / साथी')}${cb('कॉलेज / विश्वविद्यालय')}${cb('संस्था का कार्यक्रम')}${cb('अन्य')}</div>

  <h2>6. कौशल एवं अनुभव · Skills &amp; experience</h2>
  <div class="grid">
    ${field('कौशल (लेखन, डिज़ाइन, कंप्यूटर, डेटा, फील्डवर्क, भाषाएँ)', 12)}
    ${field('पोर्टफोलियो / कार्य लिंक (यदि हो)', 12)}
    ${field('पूर्व अनुभव / स्वयंसेवा (यदि हो)', 12)}
  </div>
  <div class="small" style="margin-top:5px">आप संस्था के साथ क्यों जुड़ना चाहते हैं, और इस अवधि में क्या सीखना/करना चाहते हैं? (2–3 पंक्तियाँ)</div>
  ${ruled(6)}

  <h2>7. संलग्न दस्तावेज़ · Enclosures</h2>
  <div>${cb('Resume / CV')}${cb('कॉलेज अनुशंसा / NOC (यदि आवश्यक हो)')}${cb('कार्य के नमूने / पोर्टफोलियो')}${cb('कोई नहीं (स्वयंसेवा के लिए)')}</div>

  <h2>8. पहचान एवं पृष्ठभूमि — केवल चयन के बाद · Identity (after selection only)</h2>
  <div class="small">इस फॉर्म के साथ कोई पहचान-पत्र न भेजें। चयन के बाद जॉइनिंग के समय संस्था केवल देखकर सत्यापन करती है — मतदाता पहचान-पत्र, ड्राइविंग लाइसेंस, पासपोर्ट या आधार (इनमें से कोई एक)। किसी की कॉपी नहीं रखी जाती; आधार दिखाने पर केवल अंतिम 4 अंक दर्ज होते हैं।</div>
  <div style="margin-top:2px">${cb('मतदाता पहचान-पत्र')}${cb('ड्राइविंग लाइसेंस')}${cb('पासपोर्ट')}${cb('आधार (केवल अंतिम 4 अंक)')}${cb('अन्य (चयन के समय बताएँ)')}</div>
  <div class="grid" style="margin-top:2px">
    ${field('पहचान-पत्र / आधार के अंतिम 4 अंक (चयन के बाद)', 5)}${field('जॉइनिंग तिथि (कार्यालय हेतु)', 4)}${field('मार्गदर्शक / Supervisor', 3)}
  </div>

  <h2>9. अभिभावक / संरक्षक सहमति — केवल 18 वर्ष से कम आयु होने पर · Guardian consent</h2>
  <div class="small">मैं आवेदक के अभिभावक/संरक्षक के रूप में उपरोक्त कार्यक्रम में भाग लेने की अनुमति देता/देती हूँ तथा संस्था के आचरण एवं सुरक्षा नियमों से सहमत हूँ।</div>
  <div class="grid" style="margin-top:3px">
    ${field('अभिभावक का नाम', 4)}${field('संबंध', 2)}${field('मोबाइल', 3)}${field('हस्ताक्षर', 3)}
  </div>

  <h2>10. घोषणा · Declaration</h2>
  <div class="decl">
    मैं घोषणा करता/करती हूँ कि ऊपर दी गई जानकारी सत्य और पूर्ण है। मैंने संस्था की इंटर्नशिप नीति पढ़ी है और समझता/समझती हूँ कि —
    <b>(1)</b> आवेदन, चयन, प्रशिक्षण या प्रमाण-पत्र के किसी भी चरण पर <b>कोई शुल्क नहीं</b> लिया जाता;
    <b>(2)</b> भुगतान/मानदेय तथा खर्च की स्थिति संबंधित लिखित पत्र (Offer / Joining Letter) में स्पष्ट होगी और सामान्यतः यात्रा, भोजन, आवास व इंटरनेट का खर्च मैं स्वयं वहन करूँगा/करूँगी;
    <b>(3)</b> यह किसी प्रकार की नियुक्ति नहीं है और इससे सेवा-संबंध या वेतन का दावा उत्पन्न नहीं होता;
    <b>(4)</b> चयन संस्था की आवश्यकता एवं उपलब्ध कार्य पर निर्भर है और आवेदन करना चयन की गारंटी नहीं;
    <b>(5)</b> बाल एवं समुदाय सुरक्षा, गोपनीयता तथा आचरण नियमों का पालन करूँगा/करूँगी और संस्था की छवि को हानि नहीं पहुँचाऊँगा/पहुँचाऊँगी;
    <b>(6)</b> यदि मैं 18 वर्ष से कम आयु का/की हूँ तो अभिभावक/संरक्षक की लिखित सहमति संलग्न है।
  </div>
  <div class="sign">
    ${field('हस्ताक्षर · Signature', 5)}${field('दिनांक · Date', 3)}${field('स्थान · Place', 4)}
  </div>

  <div class="office">
    <h3>कार्यालय उपयोग हेतु · For office use only</h3>
    <div class="grid">
      ${field('आवेदन क्रमांक', 4)}${field('प्राप्ति दिनांक', 3)}${field('स्थिति (pending / selected / rejected)', 5)}
      ${field('आवंटित विभाग', 5)}${field('मार्गदर्शक', 3)}${field('अवधि', 4)}
    </div>
  </div>

  <div class="note" style="margin-top:7px">
    <b>ज़रूरी बातें · important:</b> (1) किसी भी चरण पर कोई शुल्क नहीं — पैसे मांगे जाने पर तुरंत सूचित करें; सहयोग देना चाहें तो केवल swastiksrijan.org/Donate से (स्वैच्छिक, चयन से असंबंधित)। (2) आधार/PAN की कॉपी न भेजें; चयन के बाद केवल सत्यापन के लिए पहचान-पत्र दिखाएँ। (3) CV/दस्तावेज़ PDF में भेजें और साफ़ हों। (4) आवेदन क्रमांक संभालकर रखें; कार्यक्रम सालभर खुला है।
  </div>

  <div class="small" style="margin-top:7px"><b style="color:#12345A">आवेदक जाँच-सूची · checklist:</b> नाम और संपर्क सही लिखा है · कार्यक्रम एवं विभाग चुना है · माध्यम चुना है · अवधि लिखी है · घोषणा पर हस्ताक्षर हैं · CV/पोर्टफोलियो लगाया है (यदि लागू हो) · पहचान-पत्र की कॉपी नहीं लगाई है।</div>

  <div class="foot"><span>स्वास्तिक सृजन फाउंडेशन समिति · Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh – 486446 · info@swastiksrijan.org · WhatsApp: +91 97183 46691</span><span>swastiksrijan.org/Internship · पृष्ठ 2 / 2</span></div>
</div>

</body></html>`;

const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
fs.mkdirSync(path.dirname(out), { recursive: true });
await page.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '11mm', bottom: '12mm', left: '11mm', right: '11mm' } });
if (process.argv.includes('--preview')) {
  await page.setViewport({ width: 794, height: 1123 });
  await page.screenshot({ path: '/tmp/internship-form-preview.png', fullPage: true });
}
await browser.close();
console.log('wrote', out);
