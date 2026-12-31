// Applicant copy of a submitted internship application.
//
// The paper must carry exactly what the applicant typed, including Devanagari,
// and jsPDF cannot shape Indic script — so the sheet is rendered as HTML,
// rasterised with html2canvas and stamped on A4. When that fails (older phone
// and in-app browsers), the caller falls back to a print window instead.
// Both libraries are ~175 KB together and are only needed when a PDF is
// actually built, so they are fetched at that moment (see loaders below).
let pdfLib;
let canvasLib;
// `jspdf` exposes the constructor as both `default` and `jsPDF` depending on
// how the bundler interops the package, and one of those can be the namespace
// object instead of the class — so take the first value that is callable.
const callable = (...candidates) => candidates.find((value) => typeof value === 'function') || null;
const loadJsPdf = async () => {
  if (!pdfLib) {
    const mod = await import('jspdf');
    pdfLib = callable(mod.jsPDF, mod.default?.jsPDF, mod.default, mod);
    if (!pdfLib) throw new Error('jsPDF could not be loaded');
  }
  return pdfLib;
};
const loadHtml2canvas = async () => {
  if (!canvasLib) {
    const mod = await import('html2canvas');
    canvasLib = callable(mod.default, mod);
    if (!canvasLib) throw new Error('html2canvas could not be loaded');
  }
  return canvasLib;
};
import latinUrl from '../assets/fonts/PlusJakartaSans-Variable.ttf?url';
import devaRegularUrl from '../assets/fonts/NotoSansDevanagari-Regular.ttf?url';
import devaBoldUrl from '../assets/fonts/NotoSansDevanagari-Bold.ttf?url';

const ORG = {
  hi: 'स्वास्तिक सृजन फाउंडेशन समिति',
  en: 'Swastik Srijan Foundation Samiti',
  office: 'पंजीकृत कार्यालय / Registered office: Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh – 486446',
  contact: 'info@swastiksrijan.org · +91 97183 46691 · swastiksrijan.org',
};

const PROGRAMMES = {
  internship: 'Internship / इंटर्नशिप',
  volunteering: 'Volunteering / स्वयंसेवा',
  fellowship: 'Project Fellowship / परियोजना फेलोशिप',
  research: 'Research / शोध सहयोग',
};

const MODES = {
  online: 'Online / Remote — online',
  local: 'Local Fieldwork — own district',
  onsite: 'On-site / Office',
  hybrid: 'Hybrid — online + field',
};

const DEPARTMENT_LABEL = {
  rural_dev: 'Rural & Community Development / ग्रामीण एवं सामुदायिक विकास',
  women_child: 'Women & Child Development / महिला एवं बाल विकास',
  agri_livestock: 'Agriculture, Animal Husbandry & Livelihoods',
  education_skill: 'Education, Training & Skill Development',
  health_nutrition: 'Health, Nutrition & Awareness',
  environment: 'Environment, Forestry & Biodiversity',
  renewable_energy: 'Renewable Energy & Sustainability',
  govt_schemes: 'Government Schemes & Public Policy',
  social_justice: 'Social Justice & Inclusion',
  entrepreneurship: 'Entrepreneurship & Social Enterprise',
  research_me: 'Research, Monitoring & Evaluation',
  media_digital: 'Media, Communication & Digital',
  ngo_management: 'NGO Management, HR & Administration',
  culture_ethics: 'Culture, Ethics & National Awareness',
};

const GENDERS = {
  female: 'महिला / Female',
  male: 'पुरुष / Male',
  other: 'अन्य / Other',
  skip: 'नहीं बताना / Prefer not to say',
};

const SOURCES = {
  website: 'वेबसाइट / Website',
  whatsapp: 'WhatsApp / सोशल मीडिया',
  friend: 'मित्र / साथी',
  college: 'कॉलेज / विश्वविद्यालय',
  event: 'संस्था का कार्यक्रम',
  other: 'अन्य',
};

function educationRows(json) {
  let rows = [];
  try { rows = JSON.parse(json || '[]'); } catch { rows = []; }
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, 6).map((r, i) => [
    `परीक्षा / डिग्री ${i + 1}`,
    'Exam / degree',
    [r.exam, r.institution, r.subject, r.year, r.marks, r.status].filter(Boolean).join(' · ') || '—',
  ]);
}

/** Every field the applicant filled, grouped the way the office reads it. */
export function applicationRows({ data, resumeName, photoName, nocName }) {
  const value = (v) => (String(v ?? '').trim() ? String(v).trim() : '—');
  const phone = [data.countryCode, data.phone].filter(Boolean).join(' ');
  return [
    {
      title: 'Applicant / आवेदक',
      rows: [
        ['पूरा नाम', 'Full name', value(data.fullName)],
        ['जन्म तिथि', 'Date of birth', value(data.dateOfBirth)],
        ['लिंग', 'Gender', value(GENDERS[data.gender] || data.gender)],
        ['पिता / माता का नाम', "Father's / mother's name", value(data.guardianName)],
        ['ईमेल', 'Email', value(data.email)],
        ['मोबाइल', 'Mobile', value(phone)],
        ['पता', 'Address', value(data.addressLine)],
        ['राज्य', 'State', value(data.state)],
        ['जिला', 'District', value(data.district)],
        ['पिन कोड', 'PIN code', value(data.pincode)],
      ],
    },
    {
      title: 'Programme / कार्यक्रम',
      rows: [
        ['कार्यक्रम', 'Programme', value(PROGRAMMES[data.programmeType] || data.programmeType)],
        ['विभाग', 'Department', value(DEPARTMENT_LABEL[data.internshipType] || data.internshipType)],
        ['कार्य माध्यम', 'Working mode', value(MODES[data.mode] || data.mode)],
        ['अवधि', 'Duration', value(data.duration)],
        ['उपलब्ध समय', 'Availability', value(data.availability)],
        ['प्रस्तावित आरंभ', 'Proposed start date', value(data.startDate)],
      ],
    },
    {
      title: 'Education & skills / शिक्षा एवं कौशल',
      rows: [
        ['संस्था', 'Institution', value(data.college)],
        ['पाठ्यक्रम', 'Course / qualification', value(data.course)],
        ['सेमेस्टर / वर्ष', 'Current semester', value(data.currentSemester)],
        ['कॉलेज का पता', 'Institution address', value(data.collegeAddress)],
        ['कौशल', 'Skills', value(data.skills)],
        ['पोर्टफोलियो', 'Portfolio link', value(data.portfolio)],
        ['भाषाएँ', 'Languages', value(data.languages)],
        ...educationRows(data.educationHistory),
      ],
    },
    {
      title: 'Additional details / अतिरिक्त जानकारी',
      rows: [
        ['अन्य विषय / क्षेत्र', 'Other subject / field', value(data.otherDepartment)],
        ['संदर्भ व्यक्ति', 'Reference', value([data.referenceName, data.referencePhone].filter(Boolean).join(' · '))],
        ['पूर्व अनुभव', 'Prior experience', value(data.priorExperience)],
        ['कैसे पता चला', 'How they heard about us', value(SOURCES[data.sourceChannel] || data.sourceChannel)],
      ],
    },
    {
      title: 'Uploads / संलग्न दस्तावेज़',
      rows: [
        ['बायोडाटा', 'Resume / CV', value(resumeName || 'Not attached')],
        ['फोटो', 'Profile photo', value(photoName || 'Not attached')],
        ['कॉलेज अनुशंसा / NOC', 'College NOC', value(nocName || 'Not attached')],
      ],
    },
  ];
}

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function sheetHtml({ applicationNo, submittedAt, rows, data }) {
  const table = rows.map((group) => `
    <h3>${esc(group.title)}</h3>
    <table>${group.rows.map(([hi, en, v]) => `<tr><th>${esc(hi)}<span>${esc(en)}</span></th><td>${esc(v)}</td></tr>`).join('')}</table>
  `).join('');
  const note = data.message ? `<h3>आवेदक का संदेश / Applicant's message</h3><p class="msg">${esc(data.message)}</p>` : '';
  return `
  <div class="sheet">
    <header>
      <p class="org-hi">${esc(ORG.hi)}</p>
      <p class="org-en">${esc(ORG.en)}</p>
      <p class="org-meta">${esc(ORG.office)}<br/>${esc(ORG.contact)}</p>
      <h1>इंटर्नशिप आवेदन — आवेदक प्रति<span>INTERNSHIP APPLICATION · APPLICANT COPY</span></h1>
    </header>
    <div class="ids">
      <div><span>आवेदन क्रमांक / Application ID</span><strong>${esc(applicationNo || '—')}</strong></div>
      <div><span>जमा होने की तिथि / Submitted</span><strong>${esc(submittedAt)}</strong></div>
    </div>
    ${table}
    ${note}
    <p class="declare">मैं घोषणा करता/करती हूँ कि ऊपर दी गई जानकारी सत्य है। मैं समझता/समझती हूँ कि यह इंटर्नशिप निःशुल्क एवं अवैतनिक है — यात्रा, भोजन, आवास आदि का व्यय स्वयं वहन करना होगा। किसी भी चरण पर कोई शुल्क नहीं लिया जाता।</p>
    <p class="declare-en">I confirm the information above is true. I understand this internship is free and unpaid and that I bear my own expenses. No fee is charged at any stage.</p>
    <div class="sign"><div><span class="signspace"></span><span class="line"></span><span class="cap">हस्ताक्षर / Signature</span><strong class="signed">${esc(data.signedName || '')}</strong><span class="cap">नाम / Name${data.signedPlace ? ` · स्थान / place: ${esc(data.signedPlace)}` : ''}</span></div></div>
    <p class="foot">यह प्रति प्रिंट करें, नीचे हाथ से हस्ताक्षर करें और स्कैन/फोटो ईमेल पर info@swastiksrijan.org भेजें। ऑनलाइन लिखा नाम हस्ताक्षर नहीं माना जाता। · Print this copy, sign it by hand and email the scan to info@swastiksrijan.org.</p>
  </div>`;
}

// The sheet is rendered in a detached node, so the page's own font faces have to
// be embedded again — otherwise Devanagari arrives as empty boxes on machines
// without an Indic system font.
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

const SHEET_CSS = `
  *{box-sizing:border-box;} .sheet{font-family:'SSFDeva','SSFLatin',Arial,sans-serif;color:#1F2A33;padding:20px 24px;width:794px;}
  header{text-align:center;border-bottom:2px solid #176447;padding-bottom:7px;}
  .org-hi{margin:0;font-size:17px;font-weight:800;color:#12345A;}
  .org-en{margin:2px 0 0;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#176447;}
  .org-meta{margin:3px 0 0;font-size:9px;color:#5B6B7A;line-height:1.4;}
  h1{margin:7px 0 0;font-size:13px;font-weight:800;color:#12345A;}
  h1 span{display:block;font-size:9.5px;letter-spacing:.14em;color:#5B6B7A;font-weight:700;margin-top:2px;}
  .ids{display:flex;gap:10px;margin:9px 0 2px;}
  .ids>div{flex:1;border:1px solid #C7D2DE;border-radius:8px;padding:8px 10px;background:#F7FAFC;}
  .ids span{display:block;font-size:8.5px;text-transform:uppercase;letter-spacing:.08em;color:#5B6B7A;font-weight:700;}
  .ids strong{font-size:13px;color:#12345A;}
  h3{margin:10px 0 3px;font-size:10px;color:#176447;text-transform:uppercase;letter-spacing:.06em;}
  table{width:100%;border-collapse:collapse;}
  th{width:38%;text-align:left;font-size:10px;font-weight:700;color:#26343D;padding:3.5px 7px;background:#F2F6F9;border:1px solid #DCE4EC;vertical-align:top;}
  th span{display:block;font-size:8.5px;font-weight:600;color:#5B6B7A;letter-spacing:.04em;}
  td{font-size:10.5px;padding:3.5px 7px;border:1px solid #DCE4EC;color:#12345A;font-weight:600;}
  .msg{margin:4px 0 0;font-size:10.5px;line-height:1.6;border:1px solid #DCE4EC;padding:8px 10px;border-radius:6px;}
  .declare{margin:10px 0 0;font-size:9px;line-height:1.5;color:#26343D;}
  .declare-en{margin:3px 0 0;font-size:8.5px;line-height:1.45;color:#5B6B7A;}
  .sign{display:flex;justify-content:flex-end;margin-top:16px;}
  .sign>div{width:220px;text-align:center;}
  .signspace{display:block;height:46px;}
  .sign .signed{display:block;font-size:13px;color:#12345A;margin-bottom:2px;}
  .line{display:block;border-top:1px solid #26343D;margin-bottom:5px;}
  .cap{font-size:9px;color:#5B6B7A;}
  .foot{margin:12px 0 0;padding-top:6px;border-top:1px solid #C7D2DE;font-size:8.5px;color:#5B6B7A;text-align:center;}
`;

async function renderSheet(html) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:0;width:794px;background:#fff;z-index:-1;';
  host.innerHTML = `<style>${await embeddedFontCss()}${SHEET_CSS}</style>${html}`;
  document.body.appendChild(host);
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([
      "700 14px 'SSFDeva'", "400 11px 'SSFDeva'", "700 13px 'SSFLatin'", "400 10px 'SSFLatin'",
    ].map((f) => document.fonts.load(f).catch(() => {})));
    const html2canvas = await loadHtml2canvas();
    return await html2canvas(host, { scale: 2, backgroundColor: '#ffffff', logging: false, width: 794, windowWidth: 794 });
  } finally {
    host.remove();
  }
}

export async function buildInternshipApplicationPdf(payload) {
  const canvas = await renderSheet(sheetHtml({ ...payload, rows: applicationRows(payload) }));
  const jsPDF = await loadJsPdf();
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const mmPerPx = pageW / canvas.width;
  const heightMm = canvas.height * mmPerPx;
  // A few millimetres of overflow is squeezed onto the same page; a real second
  // page is sliced rather than shrunk so the text stays readable.
  if (heightMm <= pageH * 1.08) {
    const fit = Math.min(heightMm, pageH);
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pageW, fit);
    return pdf;
  }
  // Tall enough to need a second page: slice the canvas instead of shrinking it.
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

export function applicationPdfName(applicationNo) {
  const tag = String(applicationNo || 'application').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
  return `SSF-Internship-Application-${tag}.pdf`;
}

/** Opens a self-contained print window; the browser can also save it as PDF. */
export function printInternshipApplication(payload) {
  const rows = applicationRows(payload);
  const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>${esc(payload.applicationNo || 'SSF Internship Application')}</title>
    <style>${SHEET_CSS} body{margin:0;background:#eef2f6;font-family:'Noto Sans Devanagari','Nirmala UI',Arial,sans-serif;}
    .sheet{margin:0 auto;background:#fff;min-height:100%;font-family:'Noto Sans Devanagari','Nirmala UI',Arial,sans-serif;}
    @media print{body{background:#fff;} .sheet{width:auto;}} .hint{font-family:sans-serif;font-size:12px;text-align:center;padding:10px;color:#12345A;}</style>
    </head><body>
    <p class="hint">प्रिंट विंडो में “Save as PDF” चुनकर PDF सुरक्षित कर सकते हैं · Choose “Save as PDF” to keep a copy</p>
    ${sheetHtml({ ...payload, rows })}
    <script>window.addEventListener('load',function(){setTimeout(function(){window.print();},400);});</script>
    </body></html>`;
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
