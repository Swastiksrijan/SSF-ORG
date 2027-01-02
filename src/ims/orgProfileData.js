// SSF Organisation Profile — single source of truth for the shareable PDF.
//
// This document is shared OUTSIDE the organisation: with CSR companies,
// government departments, institutional funders, donors and due-diligence
// teams. It therefore never carries SSF-IMS / internal software branding,
// never exposes sensitive banking or internal identifiers, never asserts a
// false office location, and never states a fact that is not already present
// in the verified institutional records (ImsOrganisationProfile seed) or the
// audited statements (backend_node/data/auditReports.json).
//
// Fully bilingual: every label and value carries an English and a Hindi form.
// Where a value is genuinely unavailable, the document OMITS the field or uses
// a professional availability statement — never a "to be updated" filler and
// never an invented number.
//
// HOW TO UPDATE: content is data, not markup. Add a section to SECTIONS (and to
// PROFILE_DOC.sections so the IMS page lists it). Page numbers in the printed
// Contents are measured at render time, so a new section never needs a manual
// page-number edit.
import { CONTACT_INFO } from '../config/contact';
import { DOC_REGISTER } from './docRegister.generated';

const P = { en: 'Swastik Srijan Foundation Samiti', hi: 'स्वास्तिक सृजन फाउंडेशन समिति' };
const T = (en, hi) => ({ en, hi });
const kv = (len, hen, lv, hv) => ({ l: T(len, hen), v: T(lv, hv) });

// Real SSF programme photographs (served from /public — the same images the
// website shows). Captions stay factual: they name the activity, not a
// beneficiary count or an outcome that is not recorded.
const PHOTO = (src, capEn, capHi) => ({ src, caption: T(capEn, capHi) });
const GALLERY = [
  PHOTO('/images/real/classroom-floor-seating.jpg', 'Village classroom learning support', 'ग्रामीण कक्षा में अध्ययन सहयोग'),
  PHOTO('/images/real/education-outdoor-class.jpg', 'Community learning session with children', 'बच्चों के साथ सामुदायिक अध्ययन सत्र'),
  PHOTO('/images/real/scholarship_distribution.jpg', 'Scholarship and study-material distribution', 'छात्रवृत्ति एवं अध्ययन सामग्री वितरण'),
  PHOTO('/images/real/children-mat-session.jpg', 'Early-learning session with young children', 'छोटे बच्चों के साथ पूर्व-प्राथमिक अध्ययन सत्र'),
  PHOTO('/images/real/coaching_center_1.jpg', 'Coaching support for school students', 'विद्यालयीन विद्यार्थियों हेतु कोचिंग सहयोग'),
  PHOTO('/images/real/women_empowerment_tailoring.jpg', 'Tailoring and skill training for women', 'महिलाओं हेतु सिलाई एवं कौशल प्रशिक्षण'),
  PHOTO('/images/real/sonauri-training-2026-12.jpg', 'Livelihood training for rural families, Sonauri (Rewa)', 'ग्रामीण परिवारों हेतु आजीविका प्रशिक्षण, सोनौरी (रीवा)'),
  PHOTO('/images/real/tree_plantation.jpg', 'Tree plantation with community volunteers', 'सामुदायिक स्वयंसेवकों के साथ वृक्षारोपण'),
  PHOTO('/images/real/rural-mask-distribution.jpg', 'COVID-19 response · free mask distribution', 'कोविड-19 प्रतिक्रिया · नि:शुल्क मास्क वितरण'),
  PHOTO('/images/real/plasma-donation-real.jpg', 'Plasma donation support during COVID-19', 'कोविड-19 काल में प्लाज्मा दान सहयोग'),
  PHOTO('/images/real/medical-support-effort.jpg', 'Medical treatment support for a patient in need', 'जरूरतमंद रोगी हेतु चिकित्सा सहयोग'),
  PHOTO('/images/real/village-children-group.jpg', 'Children’s group session in a village', 'ग्राम में बाल समूह सत्र'),
  PHOTO('/images/real/community-rally-children.jpg', 'Community awareness rally with children', 'बच्चों के साथ सामुदायिक जागरूकता रैली'),
  PHOTO('/images/real/cricket-child.jpg', 'Sports and fitness activity for children', 'बच्चों हेतु खेल एवं फिटनेस गतिविधि'),
  PHOTO('/images/real/cultural-program.jpg', 'Cultural programme with school children', 'विद्यालयीन बच्चों के साथ सांस्कृतिक कार्यक्रम'),
];
// Cover hero band — three wide photographs, one per programme pillar. Printed
// at full page width, so each one has to be large enough not to look upscaled.
const HERO = [
  PHOTO('/images/real/ssf-classroom-2026-12.jpg', 'Classroom learning support, Rewa district', 'रीवा जिले में कक्षा अध्ययन सहयोग'),
  PHOTO('/images/real/health-center-visit.jpg', 'Health centre visit with a family', 'परिवार के साथ स्वास्थ्य केंद्र भ्रमण'),
  PHOTO('/images/real/sonauri-livelihood-training.jpg', 'Livelihood training session, Sonauri (Rewa)', 'आजीविका प्रशिक्षण सत्र, सोनौरी (रीवा)'),
];

// Public documents the Foundation already publishes on its Transparency page.
// Each entry maps to ONE specific document only — never a fallback URL, so a
// reader is never sent to the wrong document.
const PUB_DOCS = [
  { name: T('Registration Certificate', 'पंजीकरण प्रमाणपत्र'), tag: T('Registered · 2013', 'पंजीकृत · 2013'), url: '/profile/documents/legal/SSF-Society-Registration-2013.pdf' },
  { name: T('12AB Registration', '12AB पंजीकरण'), tag: T('Registered', 'पंजीकृत'), url: '/profile/documents/legal/SSF-12AB-Registration.pdf' },
  { name: T('80G Approval', '80G अनुमोदन'), tag: T('Provisional · up to AY 2026-27', 'अस्थायी · निर्धारण वर्ष 2026-27 तक'), url: '/profile/documents/legal/SSF-80G-Provisional-Approval.pdf' },
  { name: T('CSR-1 Registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), tag: T('Registered', 'पंजीकृत'), url: '/profile/documents/legal/SSF-CSR1-MCA-Registration.pdf' },
  { name: T('NGO Darpan', 'एनजीओ दर्पण'), tag: T('Active', 'सक्रिय'), url: '/profile/documents/legal/SSF-NGO-Darpan.pdf' },
  { name: T('Audited Accounts · FY 2025-26', 'लेखा-परीक्षित खाते · वित्त वर्ष 2025-26'), tag: T('CA-signed · UDIN 26447133DYFGHU7036', 'सीए-हस्ताक्षरित · यूडीआईएन 26447133DYFGHU7036'), url: '/profile/documents/audit/SSF-Audit-Report_FY-2025-2026.pdf' },
  { name: T('PAN Verification', 'पैन सत्यापन'), tag: T('Verified', 'सत्यापित'), url: '/profile/documents/legal/SSF-PAN-Verification.pdf' },
];

// Every audited year, hosted on this site. The CSR team opens the CA-signed
// statement itself instead of asking for a copy.
const AUDIT_DOCS = [
  { fy: '2025-26', url: '/profile/documents/audit/SSF-Audit-Report_FY-2025-2026.pdf' },
  { fy: '2024-25', url: '/profile/documents/audit/SSF-Audit-Report_FY-2024-2025.pdf' },
  { fy: '2023-24', url: '/profile/documents/audit/SSF-Audit-Report_FY-2023-2024.pdf' },
  { fy: '2022-23', url: '/profile/documents/audit/SSF-Audit-Report_FY-2022-2023.pdf' },
  { fy: '2021-22', url: '/profile/documents/audit/SSF-Audit-Report_FY-2021-2022.pdf' },
];

// Year-wise annual (progress) reports. Each year links ONLY to its own report.
const ANNUAL_REPORTS = [
  ['2013–14', '/profile/documents/reports/SSF-Annual-Report-FY-2013-14.pdf'],
  ['2014–15', '/profile/documents/reports/SSF-Annual-Report-FY-2014-15.pdf'],
  ['2015–16', '/profile/documents/reports/SSF-Annual-Report-FY-2015-16.pdf'],
  ['2016–17', '/profile/documents/reports/SSF-Annual-Report-FY-2016-17.pdf'],
  ['2017–18', '/profile/documents/reports/SSF-Annual-Report-FY-2017-18.pdf'],
  ['2018–19', '/profile/documents/reports/SSF-Annual-Report-FY-2018-19.pdf'],
  ['2019–20', '/profile/documents/reports/SSF-Annual-Report-FY-2019-20.pdf'],
  // 2020–21 was the "Annual Progress & Community Service Report" (COVID-19 year).
  ['2020–21', '/profile/documents/reports/SSF-Annual-Report-FY-2020-21.pdf'],
  ['2021–22', '/profile/documents/reports/SSF-Annual-Report-FY-2021-22.pdf'],
  ['2022–23', '/profile/documents/reports/SSF-Annual-Report-FY-2022-23.pdf'],
  ['2023–24', '/profile/documents/reports/SSF-Annual-Report-FY-2023-24.pdf'],
  ['2024–25', '/profile/documents/reports/SSF-Annual-Report-FY-2024-25.pdf'],
  ['2025–26', '/profile/documents/reports/SSF-Annual-Report-FY-2025-26.pdf'],
].map(([year, url]) => ({ year, url }));

// Audited financial summary — transcribed from the CA-signed Income &
// Expenditure accounts (backend_node/data/auditReports.json). "Programme &
// activity spend" counts only the activity heads printed in the audited
// statement (education, environment protection & awareness, yoga training,
// banner & poster); rent, telephone, stationery, travel, refreshments, bank
// charges and administrative heads are excluded. The note under the table says
// so, so a reader can reconcile every number against the audited PDF.
const AUDITED = [
  { fy: '2025-26', income: '76,615.00', spend: '79,396.33', programme: '19,200.00', result: 'Deficit 2,781.33', resultHi: 'घाटा 2,781.33', auditor: 'CA Kapil Tiwari & Associates · 30-06-2026 · UDIN 26447133DYFGHU7036' },
  { fy: '2024-25', income: '77,364.00', spend: '87,135.25', programme: '25,869.00', result: 'Deficit 9,771.25', resultHi: 'घाटा 9,771.25', auditor: 'CA Kapil Tiwari & Associates · 12-06-2025 · UDIN 25447133BMNSBZ2237' },
  { fy: '2023-24', income: '64,171.57', spend: '41,890.68', programme: '12,499.00', result: 'Surplus 22,280.89', resultHi: 'अधिशेष 22,280.89', auditor: 'S R S N & Associates · 08-08-2024 · UDIN 24425081BKEGJA3908' },
];

// Milestones — each line is traceable to an annual progress report, the
// governing-body resolutions or the audited statements.
const MILESTONES = [
  { year: '2013', title: T('Foundation registered', 'संस्था पंजीकृत'), text: T('Registered on 30 December 2013 under the MP Societies Registration Act, 1973 at Rewa, Madhya Pradesh.', '30 दिसम्बर 2013 को म.प्र. सोसाइटी पंजीकरण अधिनियम, 1973 के अंतर्गत रीवा, मध्य प्रदेश में पंजीकृत।') },
  { year: '2015–17', title: T('Early community initiatives', 'आरंभिक सामुदायिक पहल'), text: T('Nutrition and preventive support, awareness against substance abuse, sports, cultural and rural-empowerment activities.', 'पोषण एवं निवारक सहयोग, नशा-विरोधी जागरूकता, खेल, सांस्कृतिक एवं ग्रामीण सशक्तिकरण गतिविधियाँ।') },
  { year: '2017–19', title: T('Education & health focus', 'शिक्षा एवं स्वास्थ्य पर केंद्रण'), text: T('Education support for underprivileged children; health camps, hygiene and sanitation drives with local participation.', 'वंचित बच्चों हेतु शिक्षा सहयोग; स्थानीय भागीदारी के साथ स्वास्थ्य शिविर, स्वच्छता एवं स्वच्छता अभियान।') },
  { year: '2019–20', title: T('Women, child & health outreach', 'महिला, बाल एवं स्वास्थ्य पहुँच'), text: T('Skill support for women, children’s learning activities and community health awareness across Rewa and Delhi-NCR.', 'महिलाओं हेतु कौशल सहयोग, बाल गतिविधियाँ एवं रीवा तथा दिल्ली-एनसीआर में सामुदायिक स्वास्थ्य जागरूकता।') },
  { year: '2020–21', title: T('COVID-19 response', 'कोविड-19 प्रतिक्रिया'), text: T('Masks, sanitizers, hygiene guidance, food and essentials for families; online learning support for children.', 'मास्क, सैनिटाइज़र, स्वच्छता मार्गदर्शन, परिवारों हेतु भोजन एवं आवश्यक सामग्री; बच्चों हेतु ऑनलाइन अध्ययन सहयोग।') },
  { year: '2021–23', title: T('Digital learning & skills', 'डिजिटल शिक्षा एवं कौशल'), text: T('Post-pandemic recovery through learning support, digital and skill-development activities and environment work.', 'अध्ययन सहयोग, डिजिटल एवं कौशल विकास गतिविधियों तथा पर्यावरण कार्य के माध्यम से महामारी-उपरांत पुनर्प्राप्ति।') },
  { year: '2023–24', title: T('Audited accounts & transparency', 'लेखा-परीक्षित खाते एवं पारदर्शिता'), text: T('Audited Income & Expenditure account (S R S N & Associates); health-awareness, nutrition and environment activities continued.', 'लेखा-परीक्षित आय-व्यय लेखा (एस आर एस एन एंड एसोसिएट्स); स्वास्थ्य-जागरूकता, पोषण एवं पर्यावरण गतिविधियाँ जारी।') },
  { year: '2024–25', title: T('Governance strengthening', 'शासन सुदृढ़ीकरण'), text: T('Audit completed by CA Kapil Tiwari & Associates; plantation, cleanliness and animal-care drives; public transparency page published.', 'सीए कपिल तिवारी एंड एसोसिएट्स द्वारा लेखा-परीक्षण; वृक्षारोपण, स्वच्छता एवं पशु-देखभाल अभियान; सार्वजनिक पारदर्शिता पृष्ठ प्रकाशित।') },
  { year: '2025–26', title: T('Internships, CSR-1 & digital systems', 'इंटर्नशिप, सीएसआर-1 एवं डिजिटल प्रणाली'), text: T('Internship programme launched (01-05-2025), CSR-1 filing completed, SSF Learning Hub and documented-register systems; FY 2025-26 accounts audited (UDIN 26447133DYFGHU7036).', 'इंटर्नशिप कार्यक्रम प्रारंभ (01-05-2025), सीएसआर-1 फाइलिंग पूर्ण, एसएसएफ लर्निंग हब एवं पंजिका-प्रणाली; वित्त वर्ष 2025-26 के खाते लेखा-परीक्षित (UDIN 26447133DYFGHU7036)।') },
];

// Newspaper clippings reproduced as published. Captions describe only what the
// clipping itself reports, so nothing here is an added claim.
const PRESS = [
  {
    img: '/images/real/news_media_1.jpg',
    headline: 'स्वास्तिक सृजन फाउंडेशन ने स्कूल को भेंट किया कम्प्यूटर',
    en: 'Computer set donated to Government High School, Dadar (Rewa), in memory of Rampratap Pandey and Satyanarayan Pandey; the school thanked the Foundation for promoting digital learning.',
    hi: 'शासकीय हाईस्कूल दादर (रीवा) को रामप्रताप पांडेय एवं सत्यनारायण पांडेय की स्मृति में कंप्यूटर सेट भेंट किया गया; विद्यालय ने डिजिटल शिक्षा को बढ़ावा देने हेतु आभार व्यक्त किया।',
    source: 'नवस्वदेश, रीवा',
  },
  {
    img: '/images/real/newspaper-clipping.webp',
    headline: 'बाँटा गया मास्क',
    en: 'Free masks distributed and COVID-19 awareness raised in village Dadar, along with a hand-sanitisation drive for shopkeepers and residents.',
    hi: 'ग्राम दादर में नि:शुल्क मास्क वितरण एवं कोरोना महामारी के प्रति जागरूकता, साथ ही दुकानदारों एवं नागरिकों हेतु सैनिटाइजर से हाथ साफ करने का कार्य।',
    source: 'स्टार समाचार, रीवा',
  },
  {
    img: '/images/real/online-food-support-clipping.jpg',
    headline: 'प्रवासी मजदूर को ऑनलाइन पहुँचाई राहत सामग्री',
    en: 'Food-grain and grocery relief delivered to the family of a migrant labourer who had returned from Maharashtra during the pandemic; the material was bought online from a local store.',
    hi: 'महाराष्ट्र से लौटे प्रवासी मजदूर परिवार को खाद्यान्न सामग्री उपलब्ध कराई गई; सामग्री स्थानीय किराना स्टोर से ऑनलाइन क्रय की गई।',
    source: 'दैनिक जागरण, रीवा',
  },
];

// ---------------------------------------------------------------------------
// Sections. Order here is the order of the printed document and of the
// Contents page (page numbers are measured at render time).
// ---------------------------------------------------------------------------
const SECTIONS = [
  // 0 ────────────────────────────────────────────────────────────── CONTENTS
  {
    id: 'contents',
    en: 'Contents', hi: 'विषय-सूची',
    blocks: [
      { type: 'para',
        text: T(
          'This profile is issued for institutional readers — CSR teams, government departments, grant-makers, donors and due-diligence partners. Every section is drawn from records the Foundation maintains and can evidence: registration documents, the audited statements and the annual progress reports.',
          'यह परिचय संस्थागत पाठकों — सीएसआर टीमों, शासकीय विभागों, अनुदानकर्ताओं, दानदाताओं एवं जाँच साझेदारों — हेतु जारी है। प्रत्येक अनुभाग संस्था द्वारा संधारित एवं प्रमाणित अभिलेखों से लिया गया है: पंजीकरण दस्तावेज़, लेखा-परीक्षित विवरण एवं वार्षिक प्रगति प्रतिवेदन।') },
      { type: 'contents' },
      { type: 'callout', tone: 'accent', label: T('Reading note', 'पठन टिप्पणी'),
        text: T(
          'Figures are in Indian rupees and are reproduced exactly as printed in the audited statements. Where a document is public, a link is given; where a record is confidential, the profile says how an authorised partner can obtain it.',
          'आँकड़े भारतीय रुपये में हैं और लेखा-परीक्षित विवरण में जैसे मुद्रित हैं वैसे ही दिए गए हैं। जहाँ दस्तावेज़ सार्वजनिक है वहाँ लिंक दिया गया है; जहाँ अभिलेख गोपनीय है वहाँ यह बताया गया है कि अधिकृत साझेदार उसे कैसे प्राप्त कर सकता है।') },
    ],
  },

  // 1 ──────────────────────────────────────────────────────────── AT A GLANCE
  {
    id: 'glance',
    en: 'At a Glance', hi: 'एक नज़र में',
    intro: T('The institutional facts a partner needs before the first meeting.', 'पहली बैठक से पहले साझेदार को आवश्यक संस्थागत तथ्य।'),
    blocks: [
      { type: 'kpi', items: [
        { value: T('2013', '2013'), label: T('Established', 'स्थापना') },
        { value: T('Society', 'सोसाइटी'), label: T('Legal form', 'कानूनी स्वरूप') },
        { value: T('Rewa, MP', 'रीवा, म.प्र.'), label: T('Registered office', 'पंजीकृत कार्यालय') },
        { value: T('MP · Delhi-NCR', 'म.प्र. · दिल्ली-एनसीआर'), label: T('Current operations', 'वर्तमान कार्यक्षेत्र') },
        { value: T('CSR-1', 'सीएसआर-1'), label: T('MCA CSR registration', 'एमसीए सीएसआर पंजीकरण') },
        { value: T('12AB', '12AB'), label: T('Income-tax registered', 'आयकर पंजीकृत') },
      ] },
      { type: 'para',
        text: T(
          'Swastik Srijan Foundation Samiti is a registered non-profit society working on education, health and nutrition, women and child welfare, livelihood, environment and social awareness. It is registered for CSR partnership with the Ministry of Corporate Affairs (CSR-1), holds 12AB income-tax registration and provisional 80G approval, and publishes its audited statements and annual reports for public verification.',
          'स्वास्तिक सृजन फाउंडेशन समिति एक पंजीकृत गैर-लाभकारी सोसाइटी है जो शिक्षा, स्वास्थ्य एवं पोषण, महिला एवं बाल कल्याण, आजीविका, पर्यावरण एवं सामाजिक जागरूकता पर कार्य करती है। यह कॉर्पोरेट कार्य मंत्रालय (सीएसआर-1) के साथ सीएसआर साझेदारी हेतु पंजीकृत है, 12AB आयकर पंजीकरण एवं अस्थायी 80G स्वीकृति धारित करती है, तथा सार्वजनिक सत्यापन हेतु अपने लेखा-परीक्षित विवरण एवं वार्षिक प्रतिवेदन प्रकाशित करती है।') },
      { type: 'checklist', label: T('What a partner can verify today', 'साझेदार आज क्या सत्यापित कर सकता है'), items: [
        T('Society registration (2013) and registered Rules & Regulations', 'सोसाइटी पंजीकरण (2013) एवं पंजीकृत नियमावली'),
        T('PAN, 12AB and 80G status', 'पैन, 12AB एवं 80G स्थिति'),
        T('CSR-1 registration with the Ministry of Corporate Affairs', 'कॉर्पोरेट कार्य मंत्रालय के साथ सीएसआर-1 पंजीकरण'),
        T('NGO Darpan registration (NITI Aayog)', 'एनजीओ दर्पण पंजीकरण (नीति आयोग)'),
        T('Audited financial statements, year by year', 'लेखा-परीक्षित वित्तीय विवरण, वर्षानुसार'),
        T('Annual progress reports, 2013-14 to 2025-26', 'वार्षिक प्रगति प्रतिवेदन, 2013-14 से 2025-26'),
        T('Governing body constituted under the registered Niyamavali', 'पंजीकृत नियमावली के अनुसार गठित कार्यकारी मंडल'),
      ] },
      { type: 'callout', label: T('Positioning in one line', 'एक पंक्ति में परिचय'),
        text: T(
          'A thirteen-year grassroots society in Rewa, Madhya Pradesh, with an audited financial record, a constituted governing body, and a documented pipeline of education, health, livelihood and environment activities that a CSR or government partner can adopt, fund or scale.',
          'रीवा, मध्य प्रदेश की तेरह वर्ष पुरानी जमीनी सोसाइटी, जिसके पास लेखा-परीक्षित वित्तीय अभिलेख, गठित कार्यकारी मंडल तथा शिक्षा, स्वास्थ्य, आजीविका एवं पर्यावरण गतिविधियों की प्रलेखित श्रृंखला है — जिसे सीएसआर या शासकीय साझेदार गोद ले सकता है, वित्तपोषित कर सकता है या विस्तारित कर सकता है।') },
    ],
  },

  // 2 ────────────────────────────────────────────────────── ORGANISATION IDENTITY
  {
    id: 'identity',
    en: 'Organisation Identity', hi: 'संस्थागत पहचान',
    intro: T('Verified institutional identity as per official records.', 'आधिकारिक अभिलेखों के अनुसार सत्यापित संस्थागत पहचान।'),
    blocks: [
      { type: 'kv', rows: [
        kv('Legal Name', 'कानूनी नाम', P.en, P.hi),
        kv('Short Name', 'संक्षिप्त नाम', 'SSF', 'एसएसएफ'),
        kv('Organisation Type', 'संस्था का प्रकार', 'Society (Registered)', 'सोसाइटी (पंजीकृत)'),
        kv('Registration Number', 'पंजीकरण संख्या', '05/22/03/11448/13', '05/22/03/11448/13'),
        kv('Registration Date', 'पंजीकरण दिनांक', '30-12-2013', '30-12-2013'),
        kv('Registration Act', 'पंजीकरण अधिनियम', 'Madhya Pradesh Societies Registration Act, 1973', 'मध्य प्रदेश सोसाइटी पंजीकरण अधिनियम, 1973'),
        kv('Registered Office', 'पंजीकृत कार्यालय', CONTACT_INFO.address.fullRegistered, CONTACT_INFO.address.fullRegistered),
        kv('Operational Scope', 'कार्यक्षेत्र', 'Registered for all-India work · current delivery in Rewa district (MP) and Delhi-NCR', 'सम्पूर्ण भारत हेतु पंजीकृत · वर्तमान क्रियान्वयन रीवा जिला (म.प्र.) एवं दिल्ली-एनसीआर'),
        kv('Website', 'वेबसाइट', 'www.swastiksrijan.org', 'www.swastiksrijan.org'),
        kv('Official Email', 'आधिकारिक ईमेल', CONTACT_INFO.primaryEmail, CONTACT_INFO.primaryEmail),
        kv('Official Contact', 'आधिकारिक संपर्क', CONTACT_INFO.phones.primaryFormatted, CONTACT_INFO.phones.primaryFormatted),
      ] },
    ],
  },

  // 3 ────────────────────────────────────────────────── ABOUT THE ORGANISATION
  {
    id: 'about',
    en: 'About the Organisation', hi: 'संस्था परिचय',
    blocks: [
      { type: 'para',
        text: T(
          'Swastik Srijan Foundation Samiti is a registered non-profit society established in 2013 in Rewa, Madhya Pradesh. Its registered objectives cover work anywhere in India; in practice the Foundation delivers its activities in Rewa district, Madhya Pradesh, with some engagement in Delhi-NCR. It works with rural and underserved communities on education, health and nutrition, women and child welfare, livelihood, environment and social awareness. Its approach is community-led: programmes are designed with the people they serve, implemented through local participation, and documented so that governance, finances and outcomes remain accountable.',
          'स्वास्तिक सृजन फाउंडेशन समिति 2013 में रीवा, मध्य प्रदेश में स्थापित एक पंजीकृत गैर-लाभकारी सोसाइटी है। इसके पंजीकृत उद्देश्य भारत में कहीं भी कार्य करने की अनुमति देते हैं; व्यवहार में संस्था अपनी गतिविधियाँ रीवा जिले, मध्य प्रदेश में संचालित करती है तथा दिल्ली-एनसीआर में कुछ सहभागिता रहती है। संस्था ग्रामीण एवं अलाभित समुदायों के साथ शिक्षा, स्वास्थ्य एवं पोषण, महिला एवं बाल कल्याण, आजीविका, पर्यावरण एवं सामाजिक जागरूकता के क्षेत्र में कार्य करती है। इसकी कार्यशैली समुदाय-नेतृत्व वाली है: कार्यक्रम समुदाय की भागीदारी से बनाए एवं क्रियान्वित किए जाते हैं, और शासन, वित्त एवं परिणामों की जवाबदेही हेतु उनका अभिलेखन किया जाता है।') },
      { type: 'para',
        text: T(
          'The organisation maintains documented records relating to governance, programmes, finances and statutory compliance, and is registered for CSR partnership under the Ministry of Corporate Affairs and on the NGO Darpan portal of NITI Aayog.',
          'संस्था शासन, कार्यक्रम, वित्त एवं सांविधिक अनुपालन से संबंधित प्रलेखित अभिलेख संधारित करती है, तथा कॉर्पोरेट कार्य मंत्रालय के अंतर्गत सीएसआर साझेदारी एवं नीति आयोग के एनजीओ दर्पण पोर्टल पर पंजीकृत है।') },
      { type: 'para',
        text: T(
          'During 2025-26 the Foundation worked on education and digital learning support, youth career guidance, volunteer and internship engagement, community service and food support, cleanliness and environment awareness, animal care and public-interest communication. Its accounts for the year were audited by a chartered accountant.',
          'वर्ष 2025-26 में संस्था ने शिक्षा एवं डिजिटल अध्ययन सहयोग, युवा करियर मार्गदर्शन, स्वयंसेवा एवं इंटर्नशिप सहभागिता, सामुदायिक सेवा एवं भोजन सहयोग, स्वच्छता एवं पर्यावरण जागरूकता, पशु-देखभाल तथा जनहित संवाद पर कार्य किया। वर्ष के खातों का लेखा-परीक्षण चार्टर्ड अकाउंटेंट द्वारा किया गया।') },
      { type: 'para',
        text: T(
          'The Foundation publishes its annual reports, registration records and audit documents on its website, and maintains a public transparency page so that a funder, auditor or citizen can check a claim instead of taking it on trust.',
          'संस्था अपने वार्षिक प्रतिवेदन, पंजीकरण अभिलेख एवं लेखा-परीक्षण दस्तावेज़ अपनी वेबसाइट पर प्रकाशित करती है तथा एक सार्वजनिक पारदर्शिता पृष्ठ संधारित करती है, जिससे अनुदानकर्ता, लेखा-परीक्षक या नागरिक किसी दावे को विश्वास करने के स्थान पर सत्यापित कर सके।') },
    ],
  },

  // 4 ─────────────────────────────────────────── VISION, MISSION & CORE VALUES
  {
    id: 'vision',
    en: 'Vision, Mission & Core Values', hi: 'दृष्टि, मिशन एवं मूल मूल्य',
    blocks: [
      { type: 'para', label: T('Vision', 'दृष्टि'),
        text: T(
          'An inclusive, educated, healthy, self-reliant and harmonious society where every person can live with dignity, equal opportunity and the ability to participate in sustainable development.',
          'एक समावेशी, शिक्षित, स्वस्थ, आत्मनिर्भर एवं सामंजस्यपूर्ण समाज, जहाँ प्रत्येक व्यक्ति गरिमा, समान अवसर एवं सतत विकास में भागीदारी के साथ जीवन जी सके।') },
      { type: 'para', label: T('Mission', 'मिशन'),
        text: T(
          'To work across India for education, health and well-being, livelihood and self-reliance, women and child empowerment, rural development, environmental protection and social awareness through community participation, capacity building, lawful partnerships and transparent organisational practices.',
          'शिक्षा, स्वास्थ्य एवं कल्याण, आजीविका एवं आत्मनिर्भरता, महिला एवं बाल सशक्तिकरण, ग्रामीण विकास, पर्यावरण संरक्षण एवं सामाजिक जागरूकता के लिए सामुदायिक सहभागिता, क्षमता निर्माण, विधिसम्मत साझेदारी एवं पारदर्शी संस्थागत व्यवहार के माध्यम से सम्पूर्ण भारत में कार्य करना।') },
      { type: 'bullets', label: T('Core Values', 'मूल मूल्य'), items: [
        T('Humanity & Truth', 'मानवता एवं सत्य'),
        T('Equality & Dignity', 'समानता एवं गरिमा'),
        T('Social Harmony', 'सामाजिक समरसता'),
        T('Responsibility', 'उत्तरदायित्व'),
        T('Transparency', 'पारदर्शिता'),
        T('Community Participation', 'सामुदायिक सहभागिता'),
        T('Service with Integrity', 'सत्यनिष्ठा से सेवा'),
      ] },
    ],
  },

  // 5 ────────────────────────────────────────────────────────────── AREAS OF WORK
  {
    id: 'work',
    en: 'Areas of Work', hi: 'कार्यक्षेत्र',
    intro: T("Focus areas drawn from the Foundation's registered objectives.", 'संस्था के पंजीकृत उद्देश्यों से लिए गए कार्यक्षेत्र।'),
    blocks: [
      { type: 'bullets', items: [
        T('Education & Skill Development', 'शिक्षा एवं कौशल विकास'),
        T('Health, Nutrition & Wellbeing', 'स्वास्थ्य, पोषण एवं कल्याण'),
        T('Women & Child Welfare', 'महिला एवं बाल कल्याण'),
        T('Rural Development & Livelihood', 'ग्रामीण विकास एवं आजीविका'),
        T('Agriculture, Organic Farming & Animal Welfare', 'कृषि, जैविक खेती एवं पशु कल्याण'),
        T('Environment & Natural Resource Conservation', 'पर्यावरण एवं प्राकृतिक संसाधन संरक्षण'),
        T('Youth & Community Development', 'युवा एवं सामुदायिक विकास'),
        T('Disability Support & Rehabilitation', 'दिव्यांग सहयोग एवं पुनर्वास'),
        T('Social Awareness & Ethical Values', 'सामाजिक जागरूकता एवं नैतिक मूल्य'),
      ] },
      { type: 'bullets', label: T('Target Beneficiaries', 'लक्षित लाभार्थी'), items: [
        T('Children and youth', 'बच्चे एवं युवा'),
        T('Women and families', 'महिलाएँ एवं परिवार'),
        T('Elderly persons', 'वृद्धजन'),
        T('Persons with disabilities', 'दिव्यांगजन'),
        T('Farmers and rural communities', 'किसान एवं ग्रामीण समुदाय'),
        T('Tribal, remote and underserved communities', 'जनजातीय, दूरस्थ एवं अलाभित समुदाय'),
      ] },
    ],
  },

  // 6 ───────────────────────────────────────────────────────── PROGRAMMES
  {
    id: 'programmes',
    en: 'Programmes & Initiatives', hi: 'कार्यक्रम एवं पहल',
    intro: T('Focus areas delivered through community participation. Status is as recorded.', 'सामुदायिक सहभागिता के माध्यम से संचालित कार्यक्षेत्र। स्थिति अभिलेखानुसार।'),
    blocks: [
      { type: 'cards', cols: 2, label: T('Ongoing programmes', 'सतत संचालित कार्यक्रम'), items: [
        { name: T('Education for Underprivileged Children', 'वंचित बच्चों के लिए शिक्षा'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education', 'शिक्षा') },
            { l: T('Purpose', 'उद्देश्य'), v: T('School fees, study material and learning support for children of families who cannot afford it.', 'स्कूल फीस, अध्ययन सामग्री एवं उन परिवारों के बच्चों हेतु अध्ययन सहयोग जो खर्च नहीं उठा सकते।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('SSF Learning Hub', 'एसएसएफ लर्निंग हब'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Skill Development', 'शिक्षा एवं कौशल विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Community-driven online & offline education classes.', 'समुदाय-संचालित ऑनलाइन एवं ऑफलाइन शिक्षा कक्षाएँ।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing · runs according to need, demand and available resources', 'सतत · आवश्यकता, माँग एवं उपलब्ध संसाधनों के अनुसार संचालित') },
            { l: T('Target group', 'लक्षित समूह'), v: T('Children and youth', 'बच्चे एवं युवा') },
          ] },
        { name: T('Digital & Computer Education', 'डिजिटल एवं कंप्यूटर शिक्षा'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Digital Literacy', 'शिक्षा एवं डिजिटल साक्षरता') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Computer sets provided to schools; basic digital-skills sessions for students.', 'विद्यालयों को कंप्यूटर सेट उपलब्ध कराना; विद्यार्थियों हेतु आधारभूत डिजिटल कौशल सत्र।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Health & Nutrition Initiative', 'स्वास्थ्य एवं पोषण पहल'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Health, Nutrition & Wellbeing', 'स्वास्थ्य, पोषण एवं कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Free health camps, medical treatment support for patients in need, hygiene and mask distribution.', 'नि:शुल्क स्वास्थ्य शिविर, जरूरतमंद रोगियों हेतु चिकित्सा सहयोग, स्वच्छता एवं मास्क वितरण।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Women & Child Empowerment', 'महिला एवं बाल सशक्तिकरण'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Women & Child Welfare', 'महिला एवं बाल कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Vocational training (tailoring and allied skills) and child-protection awareness sessions.', 'व्यावसायिक प्रशिक्षण (सिलाई एवं संबंधित कौशल) तथा बाल संरक्षण जागरूकता सत्र।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Sports & Youth Development', 'खेल एवं युवा विकास'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Youth & Community Development', 'युवा एवं सामुदायिक विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Fitness, leadership and coaching support for rural youth.', 'ग्रामीण युवाओं हेतु फिटनेस, नेतृत्व एवं कोचिंग सहयोग।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Environment & Sustainability', 'पर्यावरण एवं स्थिरता'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Environment & Natural Resource Conservation', 'पर्यावरण एवं प्राकृतिक संसाधन संरक्षण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Tree plantation and nursery, waste management and clean-energy awareness.', 'वृक्षारोपण एवं नर्सरी, कचरा प्रबंधन तथा स्वच्छ ऊर्जा जागरूकता।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Animal & Bird Welfare', 'पशु एवं पक्षी कल्याण'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Agriculture & Animal Welfare', 'कृषि एवं पशु कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Care and treatment of injured strays; wildlife protection awareness.', 'घायल पशुओं की देखभाल एवं उपचार; वन्यजीव संरक्षण जागरूकता।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Rural & Community Development', 'ग्रामीण एवं सामुदायिक विकास'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Rural Development & Livelihood', 'ग्रामीण विकास एवं आजीविका') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Village-level support, livelihood training and clean, self-reliant village campaigns.', 'ग्राम-स्तरीय सहयोग, आजीविका प्रशिक्षण एवं स्वच्छ, आत्मनिर्भर गाँव अभियान।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Volunteer & Internship Engagement', 'स्वयंसेवा एवं इंटर्नशिप सहभागिता'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Youth & Community Development', 'युवा एवं सामुदायिक विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Structured volunteering and social internships with certificates and documented work.', 'प्रमाणपत्र एवं प्रलेखित कार्य के साथ संरचित स्वयंसेवा एवं सामाजिक इंटर्नशिप।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing · internship programme launched 01-05-2025', 'सतत · इंटर्नशिप कार्यक्रम 01-05-2025 से प्रारंभ') },
          ] },
      ] },
      { type: 'cards', cols: 1, label: T('Open for partnership', 'साझेदारी हेतु उपलब्ध'), items: [
        { name: T('CSR & Institutional Partnership Programmes', 'सीएसआर एवं संस्थागत साझेदारी कार्यक्रम'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('All registered objectives', 'समस्त पंजीकृत उद्देश्य') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Company-funded projects delivered with MoU, budget, utilisation certificate and impact reporting.', 'कंपनी-वित्तपोषित परियोजनाएँ — एमओयू, बजट, उपयोग प्रमाणपत्र एवं प्रभाव रिपोर्टिंग सहित।') },
            { l: T('Status', 'स्थिति'), v: T('Open for partnership · CSR-1 registered · not yet started with any company', 'साझेदारी हेतु उपलब्ध · सीएसआर-1 पंजीकृत · किसी कंपनी के साथ अभी प्रारंभ नहीं') },
          ] },
      ] },
      { type: 'cards', cols: 2, label: T('Upcoming & planned (not started yet)', 'प्रस्तावित एवं नियोजित (अभी प्रारंभ नहीं)'), items: [
        { name: T('The SSF National Academy', 'एसएसएफ नेशनल अकादमी'), badge: T('Upcoming', 'प्रस्तावित'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Skill Development', 'शिक्षा एवं कौशल विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Planned knowledge hub for future leaders.', 'भावी नेताओं हेतु नियोजित ज्ञान केंद्र।') },
            { l: T('Status', 'स्थिति'), v: T('Upcoming · announced, not yet started', 'प्रस्तावित · घोषित, अभी प्रारंभ नहीं') },
          ] },
        { name: T('Nutrition & Meal Support (Poshan Sankalp)', 'पोषण एवं भोजन सहयोग (पोषण संकल्प)'), badge: T('Upcoming', 'प्रस्तावित'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Health & Nutrition', 'स्वास्थ्य एवं पोषण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Planned as a regular meal and nutrition-kit programme. Food-grain and grocery relief has so far been given occasionally, case by case.', 'नियमित भोजन एवं पोषण-किट कार्यक्रम के रूप में नियोजित। अब तक खाद्यान्न एवं किराना राहत यदा-कदा, आवश्यकता अनुसार दी गई है।') },
            { l: T('Status', 'स्थिति'), v: T('Upcoming · to start when resources are committed', 'प्रस्तावित · संसाधन उपलब्ध होने पर प्रारंभ') },
          ] },
      ] },
      { type: 'gallery', cols: 3, label: T('Programme Activities', 'कार्यक्रम गतिविधियाँ'), items: GALLERY },
    ],
  },

  // 7 ──────────────────────────────────────────────────── HOW WE DELIVER (NEW)
  {
    id: 'delivery',
    en: 'How We Deliver', hi: 'कार्यान्वयन प्रक्रिया',
    intro: T('The same six-step cycle is used for every programme, so a funder can audit any stage of it.', 'प्रत्येक कार्यक्रम हेतु यही छह-चरणीय चक्र अपनाया जाता है, जिससे अनुदानकर्ता किसी भी चरण का अंकेक्षण कर सके।'),
    blocks: [
      { type: 'steps', items: [
        { title: T('Need assessment', 'आवश्यकता आकलन'), text: T('Local meetings with families, schools and volunteers to identify the real gap before money is spent.', 'धन व्यय से पूर्व परिवारों, विद्यालयों एवं स्वयंसेवकों के साथ स्थानीय बैठकों द्वारा वास्तविक आवश्यकता की पहचान।') },
        { title: T('Project design & budget', 'परियोजना रूपरेखा एवं बजट'), text: T('Written proposal with activities, timeline, unit costs and the named person responsible for delivery.', 'गतिविधियों, समय-सारणी, इकाई लागत एवं क्रियान्वयन हेतु नामित उत्तरदायी व्यक्ति सहित लिखित प्रस्ताव।') },
        { title: T('Community mobilisation', 'सामुदायिक गतिशीलता'), text: T('Volunteers, local members and partner institutions bring participants; attendance is recorded.', 'स्वयंसेवक, स्थानीय सदस्य एवं साझेदार संस्थाएँ प्रतिभागियों को जोड़ते हैं; उपस्थिति अभिलिखित की जाती है।') },
        { title: T('Implementation', 'क्रियान्वयन'), text: T('Activities are delivered with vouchers for every payment and photographs for every activity.', 'प्रत्येक भुगतान हेतु वाउचर एवं प्रत्येक गतिविधि हेतु छायाचित्र के साथ क्रियान्वयन।') },
        { title: T('Documentation & accounts', 'प्रलेखन एवं लेखा'), text: T('Records move into the maintained registers; the annual accounts are audited by a chartered accountant.', 'अभिलेख संधारित पंजिकाओं में दर्ज होते हैं; वार्षिक खातों का लेखा-परीक्षण चार्टर्ड अकाउंटेंट द्वारा होता है।') },
        { title: T('Reporting to the partner', 'साझेदार को रिपोर्टिंग'), text: T('Utilisation certificate, audited statement, activity photographs and a short outcome note at agreed intervals.', 'निर्धारित अंतराल पर उपयोग प्रमाणपत्र, लेखा-परीक्षित विवरण, गतिविधि छायाचित्र एवं संक्षिप्त परिणाम टिप्पणी।') },
      ] },
      { type: 'bullets', label: T('What is recorded for every activity', 'प्रत्येक गतिविधि हेतु क्या अभिलिखित होता है'), items: [
        T('Date, place and nature of the activity', 'गतिविधि की तिथि, स्थान एवं स्वरूप'),
        T('Participants and volunteers present', 'उपस्थित प्रतिभागी एवं स्वयंसेवक'),
        T('Expenditure with voucher reference', 'वाउचर संदर्भ सहित व्यय'),
        T('Photographs and, where issued, certificates', 'छायाचित्र एवं जारी किए गए प्रमाणपत्र'),
        T('Resolution or approval reference, where required', 'आवश्यक होने पर संकल्प या स्वीकृति संदर्भ'),
      ] },
    ],
  },

  // 8 ───────────────────────────────────────────────────── TRACK RECORD (NEW)
  {
    id: 'milestones',
    en: 'Track Record 2013–2026', hi: 'कार्य-इतिहास 2013–2026',
    intro: T('Thirteen years of continuous work, each stage traceable to a published annual report or a maintained register.', 'तेरह वर्षों का निरंतर कार्य, प्रत्येक चरण प्रकाशित वार्षिक प्रतिवेदन या संधारित पंजिका से प्रमाणित।'),
    blocks: [
      { type: 'timeline', items: MILESTONES },
      { type: 'callout', tone: 'muted',
        text: T(
          'Every year since 2013-14 has a published annual progress report; the last five financial years have audited statements available for inspection.',
          '2013-14 से प्रत्येक वर्ष का प्रकाशित वार्षिक प्रगति प्रतिवेदन है; विगत पाँच वित्तीय वर्षों के लेखा-परीक्षित विवरण निरीक्षण हेतु उपलब्ध हैं।') },
    ],
  },
  // 8b ──────────────────────────────────────────────── MEDIA COVERAGE (NEW)
  {
    id: 'media',
    en: 'Press & Media Coverage', hi: 'प्रेस एवं मीडिया कवरेज',
    intro: T(
      'Newspaper clippings reproduced exactly as published. They are shown unedited so a reader can check the coverage itself rather than our summary of it.',
      'समाचार पत्रों में प्रकाशित कतरनें यथावत प्रस्तुत हैं — बिना संपादन, ताकि पाठक हमारे सारांश के स्थान पर मूल प्रकाशन स्वयं देख सकें।'),
    blocks: [
      { type: 'press', items: PRESS },
      { type: 'callout', tone: 'muted',
        text: T(
          'Coverage is shown as evidence, not as endorsement: each clipping reports one specific activity, and the underlying register entry, photograph and (where applicable) bill exist in the Foundation’s records. Scanned copies are provided on request.',
          'कवरेज प्रमाण के रूप में दिखाया गया है, प्रशंसा के रूप में नहीं: प्रत्येक कतरन एक विशिष्ट गतिविधि की रिपोर्ट है, और उसका पंजिका अभिलेख, छायाचित्र तथा (जहाँ लागू हो) बिल संस्था के अभिलेखों में उपलब्ध है। स्कैन प्रति अनुरोध पर उपलब्ध कराई जाती है।') },
    ],
  },

  // 9 ───────────────────────────────────────── LEGAL & INSTITUTIONAL CREDENTIALS
  {
    id: 'legal',
    en: 'Legal & Institutional Credentials', hi: 'वैधानिक एवं संस्थागत प्रमाणिकताएँ',
    intro: T('Registrations and recognitions held by the Foundation, verifiable from official records.', 'संस्था द्वारा धारित पंजीकरण एवं मान्यताएँ, जो आधिकारिक अभिलेखों से सत्यापनीय हैं।'),
    blocks: [
      { type: 'table', cols: 3,
        columns: [T('Registration / ID', 'पंजीकरण / आईडी'), T('Number', 'संख्या'), T('Status', 'स्थिति')],
        rows: [
          [T('Society Registration', 'सोसाइटी पंजीकरण'), T('05/22/03/11448/13', '05/22/03/11448/13'), T('Registered · 30-12-2013 · MP Societies Act, 1973', 'पंजीकृत · 30-12-2013 · म.प्र. सोसाइटी अधिनियम, 1973')],
          [T('PAN', 'पैन'), T('AAKAS7123H', 'AAKAS7123H'), T('Registered', 'पंजीकृत')],
          [T('12AB Registration', '12AB पंजीकरण'), T('AAKAS7123H25BP01', 'AAKAS7123H25BP01'), T('Registered', 'पंजीकृत')],
          [T('80G Provisional Approval / Final Application', '80G अस्थायी स्वीकृति / अंतिम आवेदन'), T('AAKAS7123HF20231', 'AAKAS7123HF20231'), T('Provisional approval up to AY 2026-27 (income up to 31-03-2027); final application submitted, pending', 'निर्धारण वर्ष 2026-27 (31-03-2027 तक की आय) हेतु अस्थायी स्वीकृति; अंतिम आवेदन प्रस्तुत, लंबित')],
          [T('NGO Darpan ID', 'एनजीओ दर्पण आईडी'), T('MP/2017/0169529', 'MP/2017/0169529'), T('Active', 'सक्रिय')],
          [T('CSR-1 Registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), T('CSR00093974', 'CSR00093974'), T('Registered', 'पंजीकृत')],
        ],
        note: T('Other registrations the Foundation holds (provident fund, employees’ state insurance, MSME/Udyam and portal registrations) are listed in the statutory file and provided on request. No foreign contribution (FCRA) is received.',
          'संस्था के अन्य पंजीकरण (भविष्य निधि, कर्मचारी राज्य बीमा, एमएसएमई/उद्यम एवं पोर्टल पंजीकरण) सांविधिक फ़ाइल में सूचीबद्ध हैं तथा अनुरोध पर उपलब्ध कराए जाते हैं। कोई विदेशी अंशदान (एफसीआरए) प्राप्त नहीं होता।'),
      },
      { type: 'callout', tone: 'accent', label: T('Compliance statement', 'अनुपालन कथन'),
        text: T(
          'Income-tax exemption is claimed only to the extent of the registrations actually held. 80G approval is provisional for assessment years 2025-26 and 2026-27; the final approval application is pending and is not claimed as granted. Donors are advised to confirm the applicable status before claiming any deduction.',
          'आयकर छूट केवल वास्तव में धारित पंजीकरणों की सीमा तक ही दावा की जाती है। 80G स्वीकृति निर्धारण वर्ष 2025-26 एवं 2026-27 हेतु अस्थायी है; अंतिम स्वीकृति हेतु आवेदन लंबित है और उसे प्राप्त नहीं बताया गया है। दानदाताओं से अनुरोध है कि किसी कटौती का दावा करने से पूर्व लागू स्थिति की पुष्टि करें।') },
    ],
  },

  // 10 ───────────────────────────────────────────────────────── GOVERNANCE
  {
    id: 'governance',
    en: 'Governance & Leadership', hi: 'शासन एवं नेतृत्व',
    intro: T('Governing body as constituted under the registered Rules & Regulations (Niyamavali).', 'पंजीकृत नियमावली के अनुसार गठित कार्यकारी मंडल।'),
    blocks: [
      { type: 'table', cols: 2,
        columns: [T('Position', 'पद'), T('Name', 'नाम')],
        rows: [
          [T('President', 'अध्यक्ष'), T('Ramesh Pandey', 'रमेश पाण्डेय')],
          [T('Vice President', 'उपाध्यक्ष'), T('Preeti Shukla', 'प्रीति शुक्ला')],
          [T('Secretary', 'सचिव'), T('Amit Kumar Pandey', 'अमित कुमार पाण्डेय')],
          [T('Joint Secretary', 'सह-सचिव'), T('Kiran Pandey', 'किरण पाण्डेय')],
          [T('Treasurer', 'कोषाध्यक्ष'), T('Divya Sharma', 'दिव्या शर्मा')],
          [T('Governing Body Members', 'कार्यकारी मंडल सदस्य'), T('Sandeep Tripathi · Prameesh Singh · Rishi Kumar Pandey · Ritesh Kumar Tiwari', 'सन्दीप त्रिपाठी · प्रमीश सिंह · ऋषि कुमार पाण्डेय · रितेश कुमार तिवारी')],
        ],
      },
      { type: 'bullets', label: T('Governance practice', 'शासन व्यवहार'), items: [
        T('Governing body constituted under the registered Niyamavali, with notice and quorum rules applied', 'पंजीकृत नियमावली के अनुसार गठित कार्यकारी मंडल, सूचना एवं कोरम नियम लागू'),
        T('Audit committee constituted; annual accounts audited by an independent chartered accountant', 'लेखा-परीक्षा समिति गठित; वार्षिक खातों का लेखा-परीक्षण स्वतंत्र चार्टर्ड अकाउंटेंट द्वारा'),
        T('Honorary advisors — chartered accountant, advocates and social workers', 'मानद सलाहकार — चार्टर्ड अकाउंटेंट, अधिवक्ता एवं समाजसेवी'),
        T('Written resolutions are signed and maintained, and shown to a partner during due diligence', 'लिखित संकल्प हस्ताक्षरित रूप में संधारित रहते हैं तथा देय-जाँच के समय साझेदार को दिखाए जाते हैं'),
      ] },
      // Accountability sits next to the board table because a due-diligence team
      // reads the two together: who decides, and where a complaint goes.
      { type: 'kv', label: T('Accountability & public policies', 'उत्तरदायित्व एवं सार्वजनिक नीतियाँ'), rows: [
        kv('Grievance & complaints', 'शिकायत एवं निवारण', 'Any person may file a complaint through the public grievance page; every complaint is acknowledged and tracked to closure.', 'कोई भी व्यक्ति सार्वजनिक शिकायत पृष्ठ से शिकायत दर्ज कर सकता है; प्रत्येक शिकायत की पावती दी जाती है और निस्तारण तक निगरानी की जाती है।'),
        kv('Photo consent', 'छायाचित्र सहमति', 'Photographs of children are published only with a parent’s or guardian’s consent, recorded on a numbered slip. Consent can be given, withdrawn or a photograph’s removal requested on the photo consent page; removal happens within seven days.', 'बच्चों के छायाचित्र केवल माता-पिता या संरक्षक की सहमति से, क्रमांकित पर्ची पर दर्ज करके प्रकाशित किए जाते हैं। सहमति देना, वापस लेना अथवा छायाचित्र हटाने का अनुरोध छायाचित्र सहमति पृष्ठ पर किया जा सकता है; छायाचित्र सात दिनों में हटा दिया जाता है।'),
        kv('Privacy policy', 'गोपनीयता नीति', 'Published on this website and applied to every form, donation and application.', 'इस वेबसाइट पर प्रकाशित तथा प्रत्येक फॉर्म, दान एवं आवेदन पर लागू।'),
        kv('Donation & refund policy', 'दान एवं वापसी नीति', 'Published, with the conditions under which a donation is refunded.', 'प्रकाशित, उन शर्तों सहित जिनके अंतर्गत दान वापस किया जाता है।'),
        kv('Terms of use', 'उपयोग की शर्तें', 'Published on this website.', 'इस वेबसाइट पर प्रकाशित।'),
      ] },
      { type: 'links', label: T('Read the policies', 'नीतियाँ पढ़ें'), links: [
        { label: 'Privacy policy', url: '/privacy-policy.html' },
        { label: 'Donation & refund policy', url: '/donation-refund-policy.html' },
        { label: 'Terms of use', url: '/terms-of-use.html' },
        { label: 'Photo consent & removal', url: '/PhotoConsent' },
        { label: 'File a grievance', url: '/ComplaintGrievance' },
        { label: 'Public transparency page', url: '/transparency.html' },
      ] },
    ],
  },

  // 11 ──────────────────────────────────────────────────────── FINANCIAL GOVERNANCE
  {
    id: 'finance', breakBefore: true,
    en: 'Financial Governance & Transparency', hi: 'वित्तीय पारदर्शिता एवं उत्तरदायित्व',
    intro: T('Institutional financial information. Sensitive banking identifiers are masked in this public profile.', 'संस्थागत वित्तीय जानकारी। इस सार्वजनिक परिचय में संवेदनशील बैंकिंग विवरण छिपाए गए हैं।'),
    blocks: [
      // Same three audited years as the table below, drawn as bars: a reader
      // sees the income/expenditure gap before reading a single number.
      { type: 'finbars',
        label: T('Income vs expenditure · three audited years (₹)', 'आय एवं व्यय · तीन लेखा-परीक्षित वर्ष (₹)'),
        legend: { income: T('Total income', 'कुल आय'), spend: T('Total expenditure', 'कुल व्यय') },
        rows: AUDITED.map((r) => ({
          fy: r.fy, income: r.income, spend: r.spend, result: T(r.result, r.resultHi),
          tone: r.result.startsWith('Surplus') ? 'up' : 'down',
        })),
      },
      { type: 'table', cols: 5,
        columns: [T('Financial year', 'वित्तीय वर्ष'), T('Total income (₹)', 'कुल आय (₹)'), T('Total expenditure (₹)', 'कुल व्यय (₹)'), T('Programme & activity spend (₹)', 'कार्यक्रम एवं गतिविधि व्यय (₹)'), T('Result (₹)', 'परिणाम (₹)')],
        rows: AUDITED.map((r) => [
          T(r.fy, r.fy), T(r.income, r.income), T(r.spend, r.spend), T(r.programme, r.programme), T(r.result, r.resultHi),
        ]),
        note: T(
          'Source: audited Income & Expenditure accounts. Programme & activity spend counts only the activity heads printed in the audited statement (education, environment protection & awareness, yoga training, banner & poster); establishment heads — rent, telephone, stationery, travel, refreshments, bank charges and administrative expenses — are excluded. Figures are reproduced as audited; no estimate or projection is added.',
          'स्रोत: लेखा-परीक्षित आय-व्यय लेखा। कार्यक्रम एवं गतिविधि व्यय में केवल लेखा-परीक्षित विवरण में मुद्रित गतिविधि शीर्ष (शिक्षा, पर्यावरण संरक्षण एवं जागरूकता, योग प्रशिक्षण, बैनर एवं पोस्टर) गिने गए हैं; स्थापना शीर्ष — किराया, दूरभाष, स्टेशनरी, यात्रा, जलपान, बैंक शुल्क एवं प्रशासनिक व्यय — शामिल नहीं हैं। आँकड़े लेखा-परीक्षित रूप में ही दिए गए हैं; कोई अनुमान नहीं जोड़ा गया।') },
      // Every audited year is published here, on this site — the reader opens
      // the CA-signed statement itself instead of requesting a copy.
      { type: 'years',
        label: T('Audited statements · open the CA-signed PDF (2021-22 to 2025-26)', 'लेखा-परीक्षित विवरण · सीए-हस्ताक्षरित पीडीएफ खोलें (2021-22 से 2025-26)'),
        items: AUDIT_DOCS.map((d) => ({ year: d.fy, url: d.url })) },
      // A deficit year is the one place a reader will suspect something is
      // hidden, so the funding of the gap is stated here, in the audited
      // figures a partner can reconcile, rather than left to inference.
      { type: 'callout', tone: 'accent', label: T('Where expenditure exceeded income', 'जहाँ व्यय आय से अधिक रहा'),
        text: T(
          'In FY 2024-25 expenditure exceeded income by ₹9,771.25, and in FY 2025-26 by ₹2,781.33. Both gaps were met from the Foundation\u2019s own funds — the general fund carried forward from earlier years together with the voluntary contributions of the founders and members — which is why the general fund and the bank balance fell by exactly those amounts (general fund ₹1,54,061.09 → ₹1,44,289.84 → ₹1,41,508.51). No loan, overdraft or external borrowing was taken in either year, and no grant was received: income consists of donations and membership fees only. FY 2023-24 closed with a surplus of ₹22,280.89, which is what carried the two deficit years.',
          'वित्त वर्ष 2024-25 में व्यय आय से ₹9,771.25 अधिक रहा और वित्त वर्ष 2025-26 में ₹2,781.33 अधिक। दोनों अंतर संस्था की अपनी निधि से पूरे किए गए — पूर्व वर्षों से आगे लायी गई सामान्य निधि तथा संस्थापकों एवं सदस्यों के स्वैच्छिक योगदान से — इसीलिए सामान्य निधि एवं बैंक शेष ठीक उतने ही घटे (सामान्य निधि ₹1,54,061.09 → ₹1,44,289.84 → ₹1,41,508.51)। दोनों वर्षों में कोई ऋण, ओवरड्राफ्ट अथवा बाह्य उधार नहीं लिया गया और कोई अनुदान प्राप्त नहीं हुआ: आय केवल दान एवं सदस्यता शुल्क से है। वित्त वर्ष 2023-24 ₹22,280.89 के अधिशेष के साथ बंद हुआ, और उसी से ये दो घाटे वर्ष पूरे हुए।') },
      { type: 'kv', rows: [
        kv('Financial Year', 'वित्तीय वर्ष', '2025-26', '2025-26'),
        kv('Books of Accounts', 'बहीखाता', 'Audited accounts and supporting records maintained.', 'लेखा-परीक्षित खाते एवं सहायक अभिलेख संधारित।'),
        kv('Auditor / CA', 'लेखा परीक्षक / सीए', 'CA Kapil Tiwari, Kapil Tiwari & Associates (M.No. 447133)', 'सीए कपिल तिवारी, कपिल तिवारी एंड एसोसिएट्स (एम.नं. 447133)'),
        kv('Latest audit report', 'नवीनतम लेखा-परीक्षण प्रतिवेदन', 'FY 2025-26 · dated 30-06-2026 · UDIN 26447133DYFGHU7036', 'वित्त वर्ष 2025-26 · दिनांक 30-06-2026 · UDIN 26447133DYFGHU7036'),
        kv('Audited Accounts', 'लेखा-परीक्षित खाते', 'Published openly — five signed years, FY 2021-22 to 2025-26, in section 16.', 'खुले रूप में प्रकाशित — पाँच हस्ताक्षरित वर्ष, वित्त वर्ष 2021-22 से 2025-26, खंड 16 में।'),
      ] },
      { type: 'callout', label: T('Banking (masked)', 'बैंकिंग (छिपा हुआ)'),
        text: T(
          'Bank: Union Bank of India · Branch: Transport Nagar, Rewa. Full account and payment details are shared only for authorised due diligence, on request.',
          'बैंक: यूनियन बैंक ऑफ इंडिया · शाखा: ट्रांसपोर्ट नगर, रीवा। पूर्ण खाता एवं भुगतान विवरण केवल अधिकृत जाँच हेतु, अनुरोध पर साझा किए जाते हैं।') },
    ],
  },

  // 12 ───────────────────────────────────────────────────── WHY PARTNER WITH SSF
  {
    id: 'partnership',
    en: 'Why Partner with SSF', hi: 'एसएसएफ के साथ क्यों जुड़ें',
    intro: T('Factual institutional strengths that make the Foundation a dependable partner.', 'संस्था को एक विश्वसनीय साझेदार बनाने वाली तथ्यात्मक संस्थागत योग्यताएँ।'),
    blocks: [
      { type: 'bullets', items: [
        T('Registered institutional identity with verifiable documents', 'सत्यापनीय दस्तावेज़ों सहित पंजीकृत संस्थागत पहचान'),
        T('Clearly defined social-development focus areas', 'स्पष्ट रूप से परिभाषित सामाजिक विकास कार्यक्षेत्र'),
        T('Community-oriented, locally implemented programmes', 'समुदाय-केंद्रित, स्थानीय स्तर पर क्रियान्वित कार्यक्रम'),
        T('Governance framework as per registered Niyamavali', 'पंजीकृत नियमावली के अनुसार शासन ढाँचा'),
        T('Documented financial records and audited accounts', 'प्रलेखित वित्तीय अभिलेख एवं लेखा-परीक्षित खाते'),
        T('Compliance-oriented approach to statutory matters', 'सांविधिक विषयों हेतु अनुपालन-उन्मुख दृष्टिकोण'),
        T('Reporting & documentation readiness for CSR and grants', 'सीएसआर एवं अनुदान हेतु रिपोर्टिंग एवं प्रलेखन तैयारी'),
      ] },
      { type: 'checklist', label: T('What a CSR partner receives', 'सीएसआर साझेदार को क्या प्राप्त होता है'), items: [
        T('Project proposal with activities, timeline and line-item budget', 'गतिविधियों, समय-सारणी एवं मदवार बजट सहित परियोजना प्रस्ताव'),
        T('Signed MoU naming deliverables, beneficiaries and reporting dates', 'परिणाम, लाभार्थी एवं रिपोर्टिंग तिथियाँ निर्दिष्ट करने वाला हस्ताक्षरित एमओयू'),
        T('Utilisation certificate and audited statement of project funds', 'परियोजना निधि का उपयोग प्रमाणपत्र एवं लेखा-परीक्षित विवरण'),
        T('Activity photographs and attendance records for each event', 'प्रत्येक कार्यक्रम के छायाचित्र एवं उपस्थिति अभिलेख'),
        T('Branding of the project as agreed with the company', 'कंपनी के साथ तय ब्रांडिंग'),
        T('A single named coordinator for the engagement', 'सहभागिता हेतु एक नामित समन्वयक'),
      ] },
      { type: 'quote',
        text: T(
          'A partner should never have to take our word for something. Every claim in this profile points to a document.',
          'साझेदार को किसी बात के लिए हमारी बात मानने की आवश्यकता न हो। इस परिचय का प्रत्येक कथन किसी दस्तावेज़ की ओर संकेत करता है।') },
      { type: 'callout', tone: 'accent', label: T('How this work has been funded so far', 'अब तक यह कार्य कैसे चला'),
        text: T(
          'In thirteen years the Foundation has not received any CSR or government project funding. The work has been carried by the Foundation’s own resources and by the voluntary help of members, supporters and well-wishers, given as and when they could — occasionally, not on a fixed grant. We state this plainly for two reasons: it is the honest record, and it explains what a partnership actually changes. The systems are already in place — registration, audit, registers, reporting. What has been missing is only the funding to do the same work at a scale that matches the need.',
          'तेरह वर्षों में संस्था को अब तक कोई सीएसआर या शासकीय परियोजना निधि प्राप्त नहीं हुई है। यह कार्य संस्था के स्वयं के संसाधनों तथा सदस्यों, सहयोगियों एवं शुभचिंतकों की स्वैच्छिक सहायता से चला है — जब-जब जितनी सहायता संभव हुई, वैसे-वैसे। यह बात स्पष्ट रूप से इसलिए लिखी गई है कि यही ईमानदार अभिलेख है, और इससे यह भी समझ आता है कि साझेदारी से वास्तव में क्या बदलता है। व्यवस्थाएँ पहले से तैयार हैं — पंजीकरण, लेखा-परीक्षण, पंजिकाएँ, रिपोर्टिंग। केवल उसी कार्य को आवश्यकता के अनुरूप विस्तार देने की निधि की कमी रही है।') },
    ],
  },

  // 13 ────────────────────────────────────────── PARTNERSHIP & CSR MODELS (NEW)
  {
    id: 'models',
    en: 'Partnership & CSR Engagement Models', hi: 'साझेदारी एवं सीएसआर मॉडल',
    intro: T('Five ways a company, foundation or department can work with SSF — each with a defined reporting trail.', 'कंपनी, फाउंडेशन या विभाग एसएसएफ के साथ पाँच प्रकार से कार्य कर सकते हैं — प्रत्येक हेतु निर्धारित रिपोर्टिंग श्रृंखला।'),
    blocks: [
      { type: 'table', cols: 3,
        columns: [T('Model', 'मॉडल'), T('How it works', 'कार्यप्रणाली'), T('Reporting provided', 'प्रदत्त रिपोर्टिंग')],
        rows: [
          [T('CSR project (CSR-1)', 'सीएसआर परियोजना (सीएसआर-1)'),
            T('A defined project under Schedule VII, delivered against a signed MoU and budget.', 'अनुसूची VII के अंतर्गत परिभाषित परियोजना, हस्ताक्षरित एमओयू एवं बजट के अनुसार क्रियान्वित।'),
            T('Utilisation certificate, audited statement, activity report with photographs', 'उपयोग प्रमाणपत्र, लेखा-परीक्षित विवरण, छायाचित्र सहित गतिविधि रिपोर्ट')],
          [T('Programme sponsorship', 'कार्यक्रम प्रायोजन'),
            T('Sponsor one named activity — a learning centre, nutrition support, a plantation drive or a health camp.', 'एक नामित गतिविधि प्रायोजित करें — अध्ययन केंद्र, पोषण सहयोग, वृक्षारोपण अभियान या स्वास्थ्य शिविर।'),
            T('Activity-wise expense statement, photographs, beneficiary record', 'गतिविधि-वार व्यय विवरण, छायाचित्र, लाभार्थी अभिलेख')],
          [T('In-kind support', 'वस्तुगत सहयोग'),
            T('Computers, study material, nutrition kits, equipment or professional services.', 'कंप्यूटर, अध्ययन सामग्री, पोषण किट, उपकरण या व्यावसायिक सेवाएँ।'),
            T('Receipt and distribution record with photographs', 'छायाचित्र सहित प्राप्ति एवं वितरण अभिलेख')],
          [T('Employee volunteering', 'कर्मचारी स्वयंसेवा'),
            T('Structured volunteering days, mentoring and skill-based support for students and youth.', 'संरचित स्वयंसेवा दिवस, मेंटरिंग तथा विद्यार्थियों एवं युवाओं हेतु कौशल-आधारित सहयोग।'),
            T('Attendance sheet, participation certificates, summary note', 'उपस्थिति पत्रक, सहभागिता प्रमाणपत्र, सारांश टिप्पणी')],
          [T('Government / institutional programme', 'शासकीय / संस्थागत कार्यक्रम'),
            T('Implementation support for a scheme or grant in Rewa and adjoining districts.', 'रीवा एवं आसपास के जिलों में किसी योजना या अनुदान हेतु क्रियान्वयन सहयोग।'),
            T('Progress reports as per the sanction letter, with audited utilisation', 'स्वीकृति पत्र के अनुसार प्रगति रिपोर्ट, लेखा-परीक्षित उपयोग सहित')],
        ],
        note: T('Project documents, unit costs and timelines are prepared for the specific partner; nothing in this table is a quotation.',
          'परियोजना दस्तावेज़, इकाई लागत एवं समय-सारणी संबंधित साझेदार हेतु तैयार किए जाते हैं; इस तालिका में कुछ भी कोटेशन नहीं है।'),
      },
      { type: 'callout', tone: 'accent', label: T('Partnership enquiries', 'साझेदारी पूछताछ'),
        text: T(
          'Write to the Secretary with the focus area, indicative budget and geography. A written proposal is shared within five working days.',
          'सचिव को कार्यक्षेत्र, अनुमानित बजट एवं भौगोलिक क्षेत्र बताते हुए लिखें। पाँच कार्य दिवसों में लिखित प्रस्ताव साझा किया जाता है।') },
    ],
  },

  // 14 ─────────────────────────────────────────────── DUE-DILIGENCE PACK (NEW)
  {
    id: 'diligence',
    en: 'Due-Diligence Pack', hi: 'ड्यू-डिलिजेंस दस्तावेज़',
    intro: T('The documents a CSR, grant or government team normally asks for, and where each one stands.', 'सीएसआर, अनुदान या शासकीय टीम सामान्यतः जिन दस्तावेज़ों की माँग करती है, एवं प्रत्येक की स्थिति।'),
    blocks: [
      { type: 'table', cols: 3,
        columns: [T('Document', 'दस्तावेज़'), T('Status', 'स्थिति'), T('Availability', 'उपलब्धता')],
        rows: [
          [T('Society registration certificate', 'सोसाइटी पंजीकरण प्रमाणपत्र'), T('Registered 30-12-2013', 'पंजीकृत 30-12-2013'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('Registered Rules & Regulations (Niyamavali)', 'पंजीकृत नियमावली'), T('Adopted', 'अंगीकृत'), T('On request', 'अनुरोध पर')],
          [T('PAN', 'पैन'), T('AAKAS7123H', 'AAKAS7123H'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('12AB registration', '12AB पंजीकरण'), T('Registered', 'पंजीकृत'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('80G approval', '80G स्वीकृति'), T('Provisional through AY 2026-27; final applied', 'निर्धारण वर्ष 2026-27 तक अस्थायी; अंतिम आवेदित'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('CSR-1 registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), T('CSR00093974', 'CSR00093974'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('NGO Darpan (NITI Aayog)', 'एनजीओ दर्पण (नीति आयोग)'), T('MP/2017/0169529 · active', 'MP/2017/0169529 · सक्रिय'), T('Public link in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('Audited financial statements', 'लेखा-परीक्षित वित्तीय विवरण'), T('FY 2021-22 to 2025-26 · CA-signed', 'वित्त वर्ष 2021-22 से 2025-26 · सीए-हस्ताक्षरित'), T('Open the PDF in this profile', 'इस परिचय में पीडीएफ खोलें')],
          [T('Annual progress reports', 'वार्षिक प्रगति प्रतिवेदन'), T('2013-14 to 2025-26 (13 reports)', '2013-14 से 2025-26 (13 प्रतिवेदन)'), T('Public links in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('Governing body resolutions', 'कार्यकारी मंडल संकल्प'), T('Signed and maintained', 'हस्ताक्षरित एवं संधारित'), T('On request', 'अनुरोध पर')],
          [T('Bank account details', 'बैंक खाता विवरण'), T('Union Bank of India · Transport Nagar, Rewa', 'यूनियन बैंक ऑफ इंडिया · ट्रांसपोर्ट नगर, रीवा'), T('Authorised diligence only', 'केवल अधिकृत जाँच हेतु')],
          [T('MoU / project proposal template', 'एमओयू / परियोजना प्रस्ताव प्रारूप'), T('Ready', 'तैयार'), T('Shared with the proposal', 'प्रस्ताव के साथ साझा')],
        ],
        note: T('Everything marked “open the PDF” or “public link” opens the actual document. Items marked “on request” — the registered Niyamavali and the governing-body resolutions — are sent by the Secretary with a covering note, normally within two working days: info@swastiksrijan.org.',
          '“पीडीएफ खोलें” अथवा “सार्वजनिक लिंक” वाले सभी दस्तावेज़ वास्तविक फ़ाइल खोलते हैं। “अनुरोध पर” वाले दस्तावेज़ — पंजीकृत नियमावली एवं कार्यकारी मंडल के संकल्प — सचिव द्वारा कवरिंग नोट सहित सामान्यतः दो कार्य-दिवसों में भेजे जाते हैं: info@swastiksrijan.org।'),
      },
    ],
  },

  // 15 ──────────────────────────────────────── TRANSPARENCY & PUBLIC DOCUMENTS
  {
    id: 'transparency',
    en: 'Transparency & Public Documents', hi: 'पारदर्शिता एवं सार्वजनिक दस्तावेज़',
    intro: T('How the Foundation documents its work, and the public documents available for verification.', 'संस्था अपने कार्य का अभिलेखन कैसे करती है, एवं सत्यापन हेतु उपलब्ध सार्वजनिक दस्तावेज़।'),
    blocks: [
      { type: 'para',
        text: T(
          'Swastik Srijan Foundation Samiti maintains documented records relating to governance, programmes, finances and statutory/compliance matters, subject to applicable requirements and periodic updating.',
          'स्वास्तिक सृजन फाउंडेशन समिति शासन, कार्यक्रम, वित्त एवं सांविधिक/अनुपालन संबंधी प्रलेखित अभिलेख संधारित करती है, जो प्रचलित अपेक्षाओं एवं आवधिक अद्यतन के अधीन हैं।') },
      { type: 'facts', items: [
        { value: T(String(DOC_REGISTER.length), String(DOC_REGISTER.length)), label: T('Documents published', 'प्रकाशित दस्तावेज़') },
        { value: T(String(DOC_REGISTER.length), String(DOC_REGISTER.length)), label: T('SHA-256 fingerprints', 'SHA-256 फिंगरप्रिंट') },
        { value: T('0', '0'), label: T('Behind a login', 'लॉगिन के पीछे') },
        { value: T('3', '3'), label: T('Sent on request', 'अनुरोध पर भेजे जाते') },
        { value: T('13', '13'), label: T('Years of annual reports', 'वर्षों के वार्षिक प्रतिवेदन') },
        { value: T('5', '5'), label: T('Years of audited accounts', 'वर्षों के लेखा-परीक्षित खाते') },
      ] },
      { type: 'docCards', label: T('Public Documents', 'सार्वजनिक दस्तावेज़'), items: PUB_DOCS },
      { type: 'docRegister',
        label: T('Document room · integrity fingerprints', 'दस्तावेज़ कक्ष · अखंडता फिंगरप्रिंट'),
        intro: T(
          'Each file above is published here with a SHA-256 fingerprint, computed from the file itself. Download a document, run a hash on it, and compare: if the fingerprints match, the file is byte-for-byte the one the Foundation published — nothing has been swapped or edited afterwards. The same list is available in machine-readable form at /profile/documents/register.json.',
          'ऊपर का प्रत्येक दस्तावेज़ यहाँ उसकी SHA-256 फिंगरप्रिंट के साथ प्रकाशित है, जो फ़ाइल से ही निकाली गई है। दस्तावेज़ डाउनलोड कर उसका हैश निकालें और मिलाएँ: फिंगरप्रिंट मिलने का अर्थ है कि फ़ाइल ठीक वही है जो संस्था ने प्रकाशित की — बाद में उसे बदला या संशोधित नहीं किया गया। यही सूची /profile/documents/register.json पर मशीन-पठनीय रूप में भी उपलब्ध है।'),
        items: DOC_REGISTER },
      { type: 'table',
        label: T('Access levels · nothing is password-locked', 'पहुँच स्तर · कोई दस्तावेज़ पासवर्ड से बंद नहीं'),
        columns: [
          T('Level', 'स्तर'),
          T('What it means', 'अर्थ'),
          T('Where it applies', 'कहाँ लागू'),
        ],
        rows: [
          [
            T('Open — as issued', 'खुला — जैसा जारी'),
            T('Opens, prints and can be hashed by anyone on any device, with no login, no Drive account and no email request. Every document in this profile is published this way.', 'किसी भी व्यक्ति, किसी भी डिवाइस पर खुलता, छपता एवं हैश हो सकता है — बिना लॉगिन, बिना ड्राइव खाता, बिना ईमेल अनुरोध। इस परिचय का प्रत्येक दस्तावेज़ इसी प्रकार प्रकाशित है।'),
            T(`${DOC_REGISTER.length} of ${DOC_REGISTER.length} documents`, `${DOC_REGISTER.length} में से ${DOC_REGISTER.length} दस्तावेज़`),
          ],
          [
            T('Open — masked copy', 'खुला — छिपायी प्रति'),
            T('The same official file with one block covered: a private individual\u2019s identity number, mobile number, home address or bank account. The entry says what was covered, and nothing else on the page is altered.', 'वही आधिकारिक फ़ाइल, परंतु एक भाग ढका हुआ: किसी व्यक्ति की पहचान-संख्या, मोबाइल नंबर, निवास-पता या बैंक खाता। प्रविष्टि पर लिखा रहता है कि क्या ढका गया; पृष्ठ पर शेष कुछ नहीं बदला जाता।'),
            T('Used only where such data appears — none at present', 'केवल जहाँ ऐसा डेटा हो — फिलहाल कोई नहीं'),
          ],
          [
            T('On request', 'अनुरोध पर'),
            T('Sent by the Secretary with a covering note, normally within two working days, for due diligence: the registered Rules & Regulations (Niyamavali), governing-body resolutions and bank particulars.', 'सचिव द्वारा आवरण-पत्र के साथ, सामान्यतः दो कार्य-दिवसों में, ड्यू-डिलिजेंस हेतु: पंजीकृत नियमावली, कार्यकारी मंडल के संकल्प एवं बैंक विवरण।'),
            T('3 items — sections 10 and 16', '3 मद — खंड 10 एवं 16'),
          ],
        ],
        note: T(
          'No file in this profile is encrypted, password-protected or held behind a login. If a link ever fails, write to info@swastiksrijan.org and the same file is sent by email.',
          'इस परिचय की कोई फ़ाइल एन्क्रिप्टेड, पासवर्ड-संरक्षित अथवा लॉगिन के पीछे नहीं है। यदि कोई लिंक काम न करे तो info@swastiksrijan.org पर लिखें — वही फ़ाइल ईमेल से भेज दी जाती है।') },
      { type: 'callout', tone: 'accent', label: T('Why the documents are open, not locked', 'दस्तावेज़ बंद क्यों नहीं, खुले क्यों'),
        text: T(
          'A password-protected certificate proves nothing to the person who asked for it: they cannot read it, cannot search it, and cannot tell whether the lock hides a different document. So nothing here is locked. Instead each file is published exactly as issued, and its SHA-256 fingerprint is printed beside it, so a partner can prove the copy they hold is the copy that was published. Where a person\u2019s own data would be exposed, the answer is a mask on that one block — not a lock on the whole file.',
          'पासवर्ड से बंद प्रमाणपत्र माँगने वाले के लिए कुछ सिद्ध नहीं करता: वह उसे पढ़ नहीं सकता, खोज नहीं सकता, और यह भी नहीं जान सकता कि ताले के पीछे कोई दूसरा दस्तावेज़ तो नहीं। इसलिए यहाँ कुछ भी बंद नहीं है। इसके स्थान पर प्रत्येक फ़ाइल जैसी जारी हुई वैसी ही प्रकाशित है, और उसके सामने उसकी SHA-256 फिंगरप्रिंट छपी है, जिससे साझेदार सिद्ध कर सके कि उसके पास की प्रति वही है जो प्रकाशित हुई। जहाँ किसी व्यक्ति का निजी डेटा उजागर होता, वहाँ उपाय उस एक भाग पर आवरण है — पूरी फ़ाइल पर ताला नहीं।') },
      { type: 'callout', tone: 'muted', label: T('How to check a fingerprint in one minute', 'फिंगरप्रिंट एक मिनट में कैसे जाँचें'),
        text: T(
          'On Windows: certutil -hashfile <file> SHA256. On macOS or Linux: shasum -a 256 <file>. Compare the long string with the fingerprint printed beside that document. None of the documents below need a login, a Drive account or an email request.',
          'विंडोज़ पर: certutil -hashfile <file> SHA256। मैकओएस या लिनक्स पर: shasum -a 256 <file>। प्राप्त लंबी संख्या की तुलना उस दस्तावेज़ के सामने छपी फिंगरप्रिंट से करें। नीचे के किसी दस्तावेज़ के लिए लॉगिन, ड्राइव खाता या ईमेल अनुरोध आवश्यक नहीं है।') },
      { type: 'callout', tone: 'muted', label: T('The three documents that stay on request, and why', 'तीन दस्तावेज़ जो अनुरोध पर रहते हैं, और क्यों'),
        text: T(
          'Every registration, approval, audit report and progress report above is public and needs no request. Three items are sent instead of posted: the registered Rules & Regulations (Niyamavali), the signed governing-body resolutions, and bank particulars. The first two are long internal documents that a partner usually reads once with the Secretary present; the third is withheld only because publishing account details invites payment fraud — it is sent to a verified CSR or grant team on their letterhead. Nothing else is held back, and nothing at all is locked.',
          'ऊपर के सभी पंजीकरण, स्वीकृतियाँ, लेखा-परीक्षित विवरण एवं प्रगति प्रतिवेदन सार्वजनिक हैं और किसी अनुरोध की आवश्यकता नहीं। तीन मद प्रकाशित न कर भेजी जाती हैं: पंजीकृत नियमावली, हस्ताक्षरित कार्यकारी मंडल संकल्प, एवं बैंक विवरण। पहले दो लंबे आंतरिक दस्तावेज़ हैं जिन्हें साझेदार सामान्यतः सचिव की उपस्थिति में एक बार पढ़ता है; तीसरा केवल इसलिए नहीं प्रकाशित कि खाता विवरण सार्वजनिक करने से भुगतान-धोखाधड़ी का मार्ग खुलता है — यह सत्यापित सीएसआर या अनुदान टीम को उनके लेटरहेड पर भेजा जाता है। शेष कुछ नहीं रोका गया, और कुछ भी बंद नहीं है।') },
    ],
  },

  // 16 ───────────────────────────────────────────────────────── ANNUAL REPORTS
  {
    id: 'reports',
    en: 'Annual Reports', hi: 'वार्षिक प्रतिवेदन',
    intro: T(
      'Thirteen year-wise progress reports, 2013-14 to 2025-26. Each file is hosted on this site — not on an external drive — so the year you click, the fingerprint in section 16 and the file you receive are the same object.',
      'वर्षानुसार तेरह प्रगति प्रतिवेदन, 2013-14 से 2025-26। प्रत्येक फ़ाइल इसी साइट पर रखी है — किसी बाहरी ड्राइव पर नहीं — इसलिए जिस वर्ष पर आप क्लिक करते हैं, खंड 16 की फिंगरप्रिंट और आपको मिलने वाली फ़ाइल, तीनों एक ही हैं।'),
    blocks: [
      { type: 'years', items: ANNUAL_REPORTS },
      { type: 'callout', tone: 'accent', label: T('Audited statements, every year since 2013-14', '2013-14 से प्रत्येक वर्ष के लेखा-परीक्षित विवरण'),
        text: T(
          'The five audited years from 2021-22 to 2025-26 are published in full in the Financial Governance section — open any year to read the CA-signed statement. Earlier years, 2013-14 to 2020-21, are held in the accounts file and are sent on request.',
          'वित्त वर्ष 2021-22 से 2025-26 तक के पाँच लेखा-परीक्षित वर्ष वित्तीय पारदर्शिता खंड में पूर्ण रूप से प्रकाशित हैं — सीए-हस्ताक्षरित विवरण पढ़ने हेतु कोई भी वर्ष खोलें। पूर्व वर्ष, 2013-14 से 2020-21, लेखा फ़ाइल में सुरक्षित हैं तथा अनुरोध पर भेजे जाते हैं।') },
    ],
  },

  // 17 ─────────────────────────────────────────────────────── CONTACT & PRESENCE
  {
    id: 'contact',
    en: 'Contact & Presence', hi: 'संपर्क एवं उपस्थिति',
    intro: T('Reach the Foundation and follow its work.', 'संस्था से जुड़ें एवं उसके कार्य से जुड़े रहें।'),
    blocks: [
      { type: 'kv', label: T('Who to write to', 'किससे संपर्क करें'), rows: [
        kv('Partnership & CSR desk', 'साझेदारी एवं सीएसआर डेस्क', 'Amit Kumar Pandey, Secretary', 'अमित कुमार पाण्डेय, सचिव'),
        kv('Grievance officer', 'शिकायत अधिकारी', 'Kiran Pandey, Joint Secretary', 'किरण पाण्डेय, सह-सचिव'),
      ] },
      { type: 'kv', rows: [
        kv('Registered Office', 'पंजीकृत कार्यालय', CONTACT_INFO.address.fullRegistered, CONTACT_INFO.address.fullRegistered),
        kv('Operational Scope', 'कार्यक्षेत्र', 'Registered for all-India work · current delivery in Rewa district (MP) and Delhi-NCR', 'सम्पूर्ण भारत हेतु पंजीकृत · वर्तमान क्रियान्वयन रीवा जिला (म.प्र.) एवं दिल्ली-एनसीआर'),
        kv('Official Email', 'आधिकारिक ईमेल', CONTACT_INFO.primaryEmail, CONTACT_INFO.primaryEmail),
        kv('Phone', 'दूरभाष', `${CONTACT_INFO.phones.primaryFormatted} · ${CONTACT_INFO.phones.secondaryFormatted}`, `${CONTACT_INFO.phones.primaryFormatted} · ${CONTACT_INFO.phones.secondaryFormatted}`),
        kv('Website', 'वेबसाइट', 'www.swastiksrijan.org', 'www.swastiksrijan.org'),
      ] },
      { type: 'links', label: T('Official Social Media', 'आधिकारिक सोशल मीडिया'), links: [
        { label: 'Facebook', url: CONTACT_INFO.social.facebook },
        { label: 'Instagram', url: CONTACT_INFO.social.instagram },
        { label: 'LinkedIn', url: CONTACT_INFO.social.linkedin },
        { label: 'X (Twitter)', url: CONTACT_INFO.social.twitter },
        { label: 'Telegram', url: CONTACT_INFO.social.telegram },
        { label: 'YouTube', url: CONTACT_INFO.social.youtube },
        { label: 'WhatsApp Channel', url: CONTACT_INFO.social.whatsappChannel },
      ] },
    ],
  },

  // 18 ──────────────────────────────────────────────────────────── DECLARATION
  {
    id: 'declaration', breakBefore: true,
    en: 'Declaration', hi: 'घोषणा',
    blocks: [
      { type: 'para',
        text: T(
          'The information presented in this profile is based on the official records and documents maintained by Swastik Srijan Foundation Samiti and is subject to periodic update. Supporting registration, statutory, financial and institutional documents may be provided for due diligence where appropriate.',
          'इस परिचय में प्रस्तुत जानकारी स्वास्तिक सृजन फाउंडेशन समिति द्वारा संधारित आधिकारिक अभिलेखों एवं दस्तावेज़ों पर आधारित है और आवधिक अद्यतन के अधीन है। उपयुक्त होने पर सहायक पंजीकरण, सांविधिक, वित्तीय एवं संस्थागत दस्तावेज़ जाँच हेतु उपलब्ध कराए जा सकते हैं।') },
      { type: 'callout', tone: 'muted', label: T('No unsupported claim', 'कोई अप्रमाणित दावा नहीं'),
        text: T(
          'Where a figure, date or outcome is not supported by a maintained record, this profile leaves it out rather than estimate it. That principle is stated on the Foundation’s transparency page and applies to this document as well.',
          'जहाँ कोई आँकड़ा, तिथि या परिणाम संधारित अभिलेख से प्रमाणित नहीं है, वहाँ इस परिचय में उसे अनुमान लगाने के स्थान पर छोड़ दिया गया है। यह सिद्धांत संस्था के पारदर्शिता पृष्ठ पर उल्लिखित है और इस दस्तावेज़ पर भी लागू है।') },
      { type: 'kv', label: T('Document control', 'दस्तावेज़ नियंत्रण'), rows: [
        kv('Document ID', 'दस्तावेज़ आईडी', 'SSF/PROFILE/2027/V3', 'SSF/PROFILE/2027/V3'),
        kv('Edition', 'संस्करण', '2027 edition · bilingual (English + हिन्दी)', '2027 संस्करण · द्विभाषी (अंग्रेज़ी + हिन्दी)'),
        kv('Issued / updated', 'जारी / अद्यतन', '2 January 2027 (revision of the January 2027 edition)', '2 जनवरी 2027 (जनवरी 2027 संस्करण का संशोधन)'),
        kv('Built from', 'आधार दस्तावेज़', 'Registration records, statutory registers, audited statements and annual progress reports', 'पंजीकरण अभिलेख, सांविधिक रजिस्टर, लेखा-परीक्षित विवरण एवं वार्षिक प्रगति प्रतिवेदन'),
        kv('Verification route', 'सत्यापन मार्ग', 'Every figure and date can be checked against the document named beside it; anything unverified is left out rather than estimated', 'प्रत्येक आँकड़ा एवं तिथि उसके साथ नामित दस्तावेज़ से जाँची जा सकती है; अप्रमाणित विषय अनुमान के स्थान पर छोड़े गए हैं'),
        kv('Reissue', 'पुनर्जारी', 'Replaced whenever a figure, registration or programme status changes', 'किसी आँकड़े, पंजीकरण या कार्यक्रम स्थिति में परिवर्तन पर पुनः जारी'),
      ] },
      { type: 'callout', label: T('Corrections', 'शुद्धिपत्र'),
        text: T(
          'If a reader finds an error, write to info@swastiksrijan.org quoting the document ID printed at the foot of each page. A corrected edition is issued and the change is recorded, so the copy in circulation and the copy on the website stay the same document.',
          'यदि पाठक को कोई त्रुटि मिले तो प्रत्येक पृष्ठ के नीचे मुद्रित दस्तावेज़ आईडी उद्धृत करते हुए info@swastiksrijan.org पर लिखें। शुद्ध संस्करण जारी किया जाता है और परिवर्तन अभिलिखित होता है, जिससे परिचालन में रही प्रति और वेबसाइट की प्रति एक ही दस्तावेज़ रहें।') },
      { type: 'signoff',
        forLabel: T('For Swastik Srijan Foundation Samiti', 'स्वास्तिक सृजन फाउंडेशन समिति की ओर से'),
        role: T('Authorised signatory · Secretary', 'अधिकृत हस्ताक्षरकर्ता · सचिव'),
        place: T('Place: Rewa, Madhya Pradesh', 'स्थान: रीवा, मध्य प्रदेश'),
        date: T('Date: January 2027', 'दिनांक: जनवरी 2027'),
        note: T('Issued for institutional readers. Quotations should carry the document ID printed at the foot of each page.', 'संस्थागत पाठकों हेतु जारी। उद्धरण के साथ प्रत्येक पृष्ठ के नीचे मुद्रित दस्तावेज़ आईडी देना चाहिए।') },
    ],
  },
];

export const PROFILE_DOC = {
  code: 'SSF/PROFILE/2027/V3',
  org: P,
  title: T('Organisation Profile', 'संस्था परिचय'),
  subtitle: T(
    'Institutional Profile for CSR • Government • Grants • Donors • Institutional Partnerships',
    'सीएसआर • शासकीय • अनुदान • दानदाता • संस्थागत साझेदारी हेतु संस्थागत परिचय',
  ),
  // Section index — used by the IMS page to list what the PDF contains.
  sections: SECTIONS.map((s) => ({ id: s.id, en: s.en, hi: s.hi })),
};

// ---- rendering model (used only by the PDF generator) ----------------------
// Blocks: para | kv | cards | table | callout | bullets | links | facts | kpi |
// gallery | years | docCards | checklist | timeline | steps | quote | contents
export const PROFILE_RENDER = {
  cover: {
    title: PROFILE_DOC.title,
    kicker: T('Institutional Profile', 'संस्थागत परिचय'),
    edition: T('2027 Edition', '2027 संस्करण'),
    tagline: T('Humanity · Education · Health · Rural Development', 'मानवता · शिक्षा · स्वास्थ्य · ग्रामीण विकास'),
    docIdLabel: T('Document ID', 'दस्तावेज़ आईडी'),
    code: PROFILE_DOC.code,
    issuedLabel: T('Issued', 'जारी'),
    issued: 'January 2027',
    heroes: HERO,
    kpis: [
      { value: T('2013', '2013'), label: T('Established', 'स्थापना') },
      { value: T('13', '13'), label: T('Annual reports', 'वार्षिक प्रतिवेदन') },
      { value: T('5', '5'), label: T('Audited years published', 'प्रकाशित लेखा-परीक्षित वर्ष') },
      { value: T('CSR-1', 'सीएसआर-1'), label: T('MCA registered', 'एमसीए पंजीकृत') },
      { value: T('Rewa, MP', 'रीवा, म.प्र.'), label: T('Operating base', 'कार्य आधार') },
    ],
  },
  sections: SECTIONS,
  closing: {
    statement: T(
      'Working towards an inclusive, educated, healthy, self-reliant and harmonious society.',
      'एक समावेशी, शिक्षित, स्वस्थ, आत्मनिर्भर एवं सामंजस्यपूर्ण समाज की ओर।'),
    audience: T(
      'For Institutional Partnerships, CSR, Grants & Government Collaboration',
      'संस्थागत साझेदारी, सीएसआर, अनुदान एवं शासकीय सहयोग हेतु'),
    docIdLabel: T('Document ID', 'दस्तावेज़ आईडी'),
    issuedLabel: T('Issued / Updated', 'जारी / अद्यतन'),
    issued: 'January 2027',
    // Back-cover photo strip. Deliberately different photographs from the
    // programme gallery: no image repeats anywhere in the document.
    photos: [
      PHOTO('/images/real/girls-group-learning-close.jpg', 'Girls’ study group in a village', 'ग्राम में बालिका अध्ययन समूह'),
      PHOTO('/images/real/community-education-meeting.jpg', 'Community education meeting', 'सामुदायिक शिक्षा बैठक'),
      PHOTO('/images/real/village-community-center.jpg', 'Village community-centre outreach', 'ग्राम समुदाय केंद्र तक पहुँच'),
    ],
  },
};

export default PROFILE_DOC;
