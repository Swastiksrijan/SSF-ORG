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

const P = { en: 'Swastik Srijan Foundation Samiti', hi: 'स्वास्तिक सृजन फाउंडेशन समिति' };
const T = (en, hi) => ({ en, hi });
const kv = (len, hen, lv, hv) => ({ l: T(len, hen), v: T(lv, hv) });

// Real SSF programme photographs (served from /public — the same images the
// website shows). Captions stay factual: they name the activity, not a
// beneficiary count or an outcome that is not recorded.
const PHOTO = (src, capEn, capHi) => ({ src, caption: T(capEn, capHi) });
const GALLERY = [
  PHOTO('/images/real/education_girls.jpg', 'Learning support for girls — study material and guided sessions', 'बालिकाओं हेतु अध्ययन सहयोग — अध्ययन सामग्री एवं मार्गदर्शित सत्र'),
  PHOTO('/images/real/education-outdoor-class.jpg', 'Community learning session with children', 'बच्चों के साथ सामुदायिक अध्ययन सत्र'),
  PHOTO('/images/real/nutrition_program.jpg', 'Nutrition & meal support (Poshan Sankalp)', 'पोषण एवं भोजन सहयोग (पोषण संकल्प)'),
  PHOTO('/images/real/medical-support-effort.jpg', 'Medical treatment support for a patient in need', 'जरूरतमंद रोगी हेतु चिकित्सा सहयोग'),
  PHOTO('/images/real/women_empowerment_tailoring.jpg', 'Tailoring & skill training for women', 'महिलाओं हेतु सिलाई एवं कौशल प्रशिक्षण'),
  PHOTO('/images/real/sonauri-livelihood-training.jpg', 'Livelihood training for rural families, Sonauri (Rewa)', 'ग्रामीण परिवारों हेतु आजीविका प्रशिक्षण, सोनौरी (रीवा)'),
  PHOTO('/images/real/tree_plantation.jpg', 'Tree plantation with community volunteers', 'सामुदायिक स्वयंसेवकों के साथ वृक्षारोपण'),
  PHOTO('/gallery/ssf-nursery-plantation-drive.webp', 'SSF Nursery — 50+ saplings planted and nurtured', 'एसएसएफ नर्सरी — 50+ पौधे रोपित एवं संरक्षित'),
  PHOTO('/images/real/rural-mask-distribution.jpg', 'COVID-19 response — masks and relief distribution', 'कोविड-19 प्रतिक्रिया — मास्क एवं राहत वितरण'),
  PHOTO('/images/real/village-community-center.jpg', 'Village & community outreach', 'ग्रामीण एवं सामुदायिक पहुँच'),
  PHOTO('/images/real/green-warriors-students.jpg', 'Environment awareness with students', 'विद्यार्थियों के साथ पर्यावरण जागरूकता'),
  PHOTO('/images/cow-rescue-mission.webp', 'Animal rescue & care', 'पशु बचाव एवं देखभाल'),
];

// Cover hero band — three wide photographs, one per programme pillar.
const HERO = [
  PHOTO('/images/real/education_girls.jpg', 'Education', 'शिक्षा'),
  PHOTO('/images/real/nutrition_program.jpg', 'Health & Nutrition', 'स्वास्थ्य एवं पोषण'),
  PHOTO('/images/real/sonauri-livelihood-training.jpg', 'Livelihood', 'आजीविका'),
];

// Public documents the Foundation already publishes on its Transparency page.
// Each entry maps to ONE specific document only — never a fallback URL, so a
// reader is never sent to the wrong document.
const PUB_DOCS = [
  { name: T('Registration Certificate', 'पंजीकरण प्रमाणपत्र'), tag: T('Registered · 2013', 'पंजीकृत · 2013'), url: 'https://drive.google.com/file/d/1mvFn14TYtG-tiiE5_spHrUClTls1-Ii-/view?usp=sharing' },
  { name: T('12AB Registration', '12AB पंजीकरण'), tag: T('Registered', 'पंजीकृत'), url: 'https://drive.google.com/file/d/1MVtgKePT2WNTSrF1vrjrDIdrCZ6HaNrS/view?usp=drivesdk' },
  { name: T('80G Approval', '80G अनुमोदन'), tag: T('Provisional approval; final application pending', 'अस्थायी स्वीकृति; अंतिम आवेदन लंबित'), url: 'https://drive.google.com/file/d/1uUAQuXCkz6H_sEJGgDvSx2Gj_PsIIVvB/view?usp=drivesdk' },
  { name: T('CSR-1 Registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), tag: T('Registered', 'पंजीकृत'), url: 'https://drive.google.com/file/d/1LdL8_IC3K6f4ZEddb68ki_393QkIBvcX/view?usp=drivesdk' },
  { name: T('NGO Darpan', 'एनजीओ दर्पण'), tag: T('Active', 'सक्रिय'), url: 'https://drive.google.com/file/d/15OX155DuYsymGQmEKCcoux1FGES_DSLH/view?usp=sharing' },
  { name: T('Audited Accounts', 'लेखा-परीक्षित खाते'), tag: T('Audit records', 'लेखा परीक्षण अभिलेख'), url: 'https://drive.google.com/file/d/1ka7G73eU1SamorxUJivAJKldnOuNIdZU/view?usp=sharing' },
  { name: T('PAN Verification', 'पैन सत्यापन'), tag: T('Verified', 'सत्यापित'), url: 'https://drive.google.com/file/d/1RkC1uHQRBSBqTbUv_H20Ri0sgcQ2zlmT/view?usp=sharing' },
];

// Year-wise annual (progress) reports. Each year links ONLY to its own report.
const ANNUAL_REPORTS = [
  ['2013–14', 'https://drive.google.com/file/d/1dRT8fkKgxHhPdiiiHmz8DA0ZSUYWTDDi/view?usp=drivesdk'],
  ['2014–15', 'https://drive.google.com/file/d/1D1Ak2S__z4yrZQ4ctR0qczBHdJtBcGkm/view?usp=drivesdk'],
  ['2015–16', 'https://drive.google.com/file/d/1JxbRRc3v-LAy-iBeDVO11nPuYmedy_76/view?usp=drivesdk'],
  ['2016–17', 'https://drive.google.com/file/d/1A75HkUwGyTAUzS2IrtJgv3zByw6OyrKK/view?usp=drivesdk'],
  ['2017–18', 'https://drive.google.com/file/d/1JlFCdN7dGRLAK3NXZa1WlaRV6PBRjSaJ/view?usp=drivesdk'],
  ['2018–19', 'https://drive.google.com/file/d/1u_ewjd6MUhARR_g35PRCQQX12TpmZd_F/view?usp=drivesdk'],
  ['2019–20', 'https://drive.google.com/file/d/1ogaIch6vpZXL7SDGRYokdm0ARdzif5Od/view?usp=drivesdk'],
  // 2020–21 was the "Annual Progress & Community Service Report" (COVID-19 year).
  ['2020–21', 'https://drive.google.com/file/d/1osL_PaieAjLxLPK9lX52aNj4Gk51jgBg/view?usp=drivesdk'],
  ['2021–22', 'https://drive.google.com/file/d/1FolHQb41PjtJDbbJxDK4tz8xgEgh2744/view?usp=drivesdk'],
  ['2022–23', 'https://drive.google.com/file/d/19aC8NZ0q0-yjUxhOgJLzQFES7IIrh4tq/view?usp=drivesdk'],
  ['2023–24', 'https://drive.google.com/file/d/18U4BtmY2N7nBC7mVUZ__UEzit1Lx2kUA/view?usp=drivesdk'],
  ['2024–25', 'https://drive.google.com/file/d/1CymtYEy3BiUOpUn-enpIqyrsMbqunkRm/view?usp=drivesdk'],
  ['2025–26', 'https://drive.google.com/file/d/1tftxk1SfpHwMSifNUhnxeenw7dfizjDW/view?usp=drivesdk'],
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
// meeting register or the audited statements.
const MILESTONES = [
  { year: '2013', title: T('Foundation registered', 'संस्था पंजीकृत'), text: T('Registered on 30 December 2013 under the MP Societies Registration Act, 1973 at Rewa, Madhya Pradesh.', '30 दिसम्बर 2013 को म.प्र. सोसाइटी पंजीकरण अधिनियम, 1973 के अंतर्गत रीवा, मध्य प्रदेश में पंजीकृत।') },
  { year: '2015–17', title: T('Early community initiatives', 'आरंभिक सामुदायिक पहल'), text: T('Nutrition and preventive support, awareness against substance abuse, sports, cultural and rural-empowerment activities.', 'पोषण एवं निवारक सहयोग, नशा-विरोधी जागरूकता, खेल, सांस्कृतिक एवं ग्रामीण सशक्तिकरण गतिविधियाँ।') },
  { year: '2017–19', title: T('Education & health focus', 'शिक्षा एवं स्वास्थ्य पर केंद्रण'), text: T('Education support for underprivileged children; health camps, hygiene and sanitation drives with local participation.', 'वंचित बच्चों हेतु शिक्षा सहयोग; स्थानीय भागीदारी के साथ स्वास्थ्य शिविर, स्वच्छता एवं स्वच्छता अभियान।') },
  { year: '2019–20', title: T('Women, child & health outreach', 'महिला, बाल एवं स्वास्थ्य पहुँच'), text: T('Skill support for women, children’s learning activities and community health awareness across Rewa and Delhi-NCR.', 'महिलाओं हेतु कौशल सहयोग, बाल गतिविधियाँ एवं रीवा तथा दिल्ली-एनसीआर में सामुदायिक स्वास्थ्य जागरूकता।') },
  { year: '2020–21', title: T('COVID-19 response', 'कोविड-19 प्रतिक्रिया'), text: T('Masks, sanitizers, hygiene guidance, food and essentials for families; online learning support for children.', 'मास्क, सैनिटाइज़र, स्वच्छता मार्गदर्शन, परिवारों हेतु भोजन एवं आवश्यक सामग्री; बच्चों हेतु ऑनलाइन अध्ययन सहयोग।') },
  { year: '2021–23', title: T('Digital learning & skills', 'डिजिटल शिक्षा एवं कौशल'), text: T('Post-pandemic recovery through learning support, digital and skill-development activities and environment work.', 'अध्ययन सहयोग, डिजिटल एवं कौशल विकास गतिविधियों तथा पर्यावरण कार्य के माध्यम से महामारी-उपरांत पुनर्प्राप्ति।') },
  { year: '2023–24', title: T('Audited accounts & transparency', 'लेखा-परीक्षित खाते एवं पारदर्शिता'), text: T('Audited Income & Expenditure account (S R S N & Associates); health-awareness, nutrition and environment activities continued.', 'लेखा-परीक्षित आय-व्यय लेखा (एस आर एस एन एंड एसोसिएट्स); स्वास्थ्य-जागरूकता, पोषण एवं पर्यावरण गतिविधियाँ जारी।') },
  { year: '2024–25', title: T('Governance strengthening', 'शासन सुदृढ़ीकरण'), text: T('Audit completed by CA Kapil Tiwari & Associates; plantation, cleanliness and animal-care drives; public transparency page published.', 'सीए कपिल तिवारी एंड एसोसिएट्स द्वारा लेखा-परीक्षण; वृक्षारोपण, स्वच्छता एवं पशु-देखभाल अभियान; सार्वजनिक पारदर्शिता पृष्ठ प्रकाशित।') },
  { year: '2025–26', title: T('Internships, CSR-1 & digital systems', 'इंटर्नशिप, सीएसआर-1 एवं डिजिटल प्रणाली'), text: T('Internship programme launched (01-05-2025), CSR-1 filing completed, 14 recorded governance meetings, SSF Learning Hub and documented-register systems; FY 2025-26 accounts audited (UDIN 26447133DYFGHU7036).', 'इंटर्नशिप कार्यक्रम प्रारंभ (01-05-2025), सीएसआर-1 फाइलिंग पूर्ण, 14 अभिलिखित शासन बैठकें, एसएसएफ लर्निंग हब एवं पंजिका-प्रणाली; वित्त वर्ष 2025-26 के खाते लेखा-परीक्षित (UDIN 26447133DYFGHU7036)।') },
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
          'This profile is issued for institutional readers — CSR teams, government departments, grant-makers, donors and due-diligence partners. Every section is drawn from records the Foundation maintains and can evidence: registration documents, the audited statements, the meeting register and the annual progress reports.',
          'यह परिचय संस्थागत पाठकों — सीएसआर टीमों, शासकीय विभागों, अनुदानकर्ताओं, दानदाताओं एवं जाँच साझेदारों — हेतु जारी है। प्रत्येक अनुभाग संस्था द्वारा संधारित एवं प्रमाणित अभिलेखों से लिया गया है: पंजीकरण दस्तावेज़, लेखा-परीक्षित विवरण, बैठक पंजिका एवं वार्षिक प्रगति प्रतिवेदन।') },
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
        { value: T('Pan India', 'सम्पूर्ण भारत'), label: T('Operational scope', 'कार्यक्षेत्र') },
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
        T('Governing body composition and recorded minutes', 'कार्यकारी मंडल की संरचना एवं अभिलिखित कार्यवाही'),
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
        kv('Operational Scope', 'कार्यक्षेत्र', 'Pan India', 'सम्पूर्ण भारत'),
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
          'Swastik Srijan Foundation Samiti is a registered non-profit society established in 2013 in Rewa, Madhya Pradesh. The Foundation works with rural, tribal and underserved communities across India on education, health and nutrition, women and child welfare, livelihood, environment and social awareness. Its approach is community-led: programmes are designed with the people they serve, implemented through local participation, and documented so that governance, finances and outcomes remain accountable.',
          'स्वास्तिक सृजन फाउंडेशन समिति 2013 में रीवा, मध्य प्रदेश में स्थापित एक पंजीकृत गैर-लाभकारी सोसाइटी है। संस्था सम्पूर्ण भारत में ग्रामीण, जनजातीय एवं अलाभित समुदायों के साथ शिक्षा, स्वास्थ्य एवं पोषण, महिला एवं बाल कल्याण, आजीविका, पर्यावरण एवं सामाजिक जागरूकता के क्षेत्र में कार्य करती है। इसकी कार्यशैली समुदाय-नेतृत्व वाली है: कार्यक्रम समुदाय की भागीदारी से बनाए एवं क्रियान्वित किए जाते हैं, और शासन, वित्त एवं परिणामों की जवाबदेही हेतु उनका अभिलेखन किया जाता है।') },
      { type: 'para',
        text: T(
          'The organisation maintains documented records relating to governance, programmes, finances and statutory compliance, and is registered for CSR partnership under the Ministry of Corporate Affairs and on the NGO Darpan portal of NITI Aayog.',
          'संस्था शासन, कार्यक्रम, वित्त एवं सांविधिक अनुपालन से संबंधित प्रलेखित अभिलेख संधारित करती है, तथा कॉर्पोरेट कार्य मंत्रालय के अंतर्गत सीएसआर साझेदारी एवं नीति आयोग के एनजीओ दर्पण पोर्टल पर पंजीकृत है।') },
      { type: 'para',
        text: T(
          'During 2025-26 the Foundation worked on education and digital learning support, youth career guidance, volunteer and internship engagement, community service and food support, cleanliness and environment awareness, animal care and public-interest communication. Its accounts for the year were audited and its governance meetings recorded in a maintained register.',
          'वर्ष 2025-26 में संस्था ने शिक्षा एवं डिजिटल अध्ययन सहयोग, युवा करियर मार्गदर्शन, स्वयंसेवा एवं इंटर्नशिप सहभागिता, सामुदायिक सेवा एवं भोजन सहयोग, स्वच्छता एवं पर्यावरण जागरूकता, पशु-देखभाल तथा जनहित संवाद पर कार्य किया। वर्ष के खाते लेखा-परीक्षित किए गए एवं शासन बैठकें संधारित पंजिका में अभिलिखित की गईं।') },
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
      { type: 'cards', cols: 2, items: [
        { name: T('SSF Learning Hub', 'एसएसएफ लर्निंग हब'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Skill Development', 'शिक्षा एवं कौशल विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Community-driven online & offline education classes.', 'समुदाय-संचालित ऑनलाइन एवं ऑफलाइन शिक्षा कक्षाएँ।') },
            { l: T('Status', 'स्थिति'), v: T('Upcoming · subject to resources and launch notice', 'प्रस्तावित · संसाधन एवं औपचारिक प्रारंभ सूचना के अधीन') },
            { l: T('Target group', 'लक्षित समूह'), v: T('Children and youth', 'बच्चे एवं युवा') },
          ] },
        { name: T('The SSF National Academy', 'एसएसएफ नेशनल अकादमी'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Skill Development', 'शिक्षा एवं कौशल विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Flagship knowledge hub for future leaders.', 'भावी नेताओं के लिए प्रमुख ज्ञान केंद्र।') },
            { l: T('Status', 'स्थिति'), v: T('Upcoming', 'प्रस्तावित') },
          ] },
        { name: T('Education for Underprivileged Children', 'वंचित बच्चों के लिए शिक्षा'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education', 'शिक्षा') },
            { l: T('Purpose', 'उद्देश्य'), v: T('School fees, materials & digital learning support.', 'स्कूल फीस, सामग्री एवं डिजिटल शिक्षा सहयोग।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Health & Nutrition Initiative', 'स्वास्थ्य एवं पोषण पहल'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Health, Nutrition & Wellbeing', 'स्वास्थ्य, पोषण एवं कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Free health camps, medicine distribution & nutrition kits.', 'नि:शुल्क स्वास्थ्य शिविर, दवा वितरण एवं पोषण किट।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Women & Child Empowerment', 'महिला एवं बाल सशक्तिकरण'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Women & Child Welfare', 'महिला एवं बाल कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Vocational training & protection programmes.', 'व्यावसायिक प्रशिक्षण एवं संरक्षण कार्यक्रम।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Sports & Youth Development', 'खेल एवं युवा विकास'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Youth & Community Development', 'युवा एवं सामुदायिक विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Fitness, leadership & professional coaching for rural youth.', 'ग्रामीण युवाओं के लिए फिटनेस, नेतृत्व एवं व्यावसायिक कोचिंग।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Environment & Sustainability', 'पर्यावरण एवं स्थिरता'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Environment & Natural Resource Conservation', 'पर्यावरण एवं प्राकृतिक संसाधन संरक्षण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Tree plantation, waste management & clean energy awareness.', 'वृक्षारोपण, कचरा प्रबंधन एवं स्वच्छ ऊर्जा जागरूकता।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Animal & Bird Welfare', 'पशु एवं पक्षी कल्याण'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Agriculture & Animal Welfare', 'कृषि एवं पशु कल्याण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Rescue of injured strays & wildlife protection awareness.', 'घायल पशुओं का उपचार एवं वन्यजीव संरक्षण जागरूकता।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Rural & Community Development', 'ग्रामीण एवं सामुदायिक विकास'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Rural Development & Livelihood', 'ग्रामीण विकास एवं आजीविका') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Infrastructure support & clean, self-reliant village campaigns.', 'अधोसंरचना सहयोग एवं स्वच्छ, आत्मनिर्भर गाँव अभियान।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Digital & Computer Education', 'डिजिटल एवं कंप्यूटर शिक्षा'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Education & Digital Literacy', 'शिक्षा एवं डिजिटल साक्षरता') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Computer access, basic digital skills and learning tools for students.', 'विद्यार्थियों हेतु कंप्यूटर पहुँच, आधारभूत डिजिटल कौशल एवं अध्ययन साधन।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Nutrition & Meal Support (Poshan Sankalp)', 'पोषण एवं भोजन सहयोग (पोषण संकल्प)'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Health & Nutrition', 'स्वास्थ्य एवं पोषण') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Meal, nutrition-kit and relief support for children and families.', 'बच्चों एवं परिवारों हेतु भोजन, पोषण-किट एवं राहत सहयोग।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing', 'सतत') },
          ] },
        { name: T('Volunteer & Internship Engagement', 'स्वयंसेवा एवं इंटर्नशिप सहभागिता'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('Youth & Community Development', 'युवा एवं सामुदायिक विकास') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Structured volunteering and social internships with certificates and documented work.', 'प्रमाणपत्र एवं प्रलेखित कार्य के साथ संरचित स्वयंसेवा एवं सामाजिक इंटर्नशिप।') },
            { l: T('Status', 'स्थिति'), v: T('Ongoing · internship programme launched 01-05-2025', 'सतत · इंटर्नशिप कार्यक्रम 01-05-2025 से प्रारंभ') },
          ] },
        { name: T('CSR & Institutional Partnership Programmes', 'सीएसआर एवं संस्थागत साझेदारी कार्यक्रम'),
          lines: [
            { l: T('Focus area', 'कार्यक्षेत्र'), v: T('All registered objectives', 'समस्त पंजीकृत उद्देश्य') },
            { l: T('Purpose', 'उद्देश्य'), v: T('Company-funded projects delivered with MoU, budget, utilisation certificate and impact reporting.', 'कंपनी-वित्तपोषित परियोजनाएँ — एमओयू, बजट, उपयोग प्रमाणपत्र एवं प्रभाव रिपोर्टिंग सहित।') },
            { l: T('Status', 'स्थिति'), v: T('Open for partnership · CSR-1 registered', 'साझेदारी हेतु उपलब्ध · सीएसआर-1 पंजीकृत') },
          ] },
      ] },
      { type: 'gallery', cols: 3, breakBefore: true, label: T('Programme Activities', 'कार्यक्रम गतिविधियाँ'), items: GALLERY },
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
          [T('80G Provisional Approval / Final Application', '80G अस्थायी स्वीकृति / अंतिम आवेदन'), T('AAKAS7123HF20231', 'AAKAS7123HF20231'), T('Provisional approval through AY 2026-27; final application submitted, pending', 'आयकर निर्धारण वर्ष 2026-27 तक अस्थायी स्वीकृति; अंतिम आवेदन प्रस्तुत, लंबित')],
          [T('NGO Darpan ID', 'एनजीओ दर्पण आईडी'), T('MP/2017/0169529', 'MP/2017/0169529'), T('Active', 'सक्रिय')],
          [T('CSR-1 Registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), T('CSR00093974', 'CSR00093974'), T('Registered', 'पंजीकृत')],
          [T('MSME / Udyam', 'एमएसएमई / उद्यम'), T('UDYAM-MP-38-0042763', 'UDYAM-MP-38-0042763'), T('Registered · Micro (Services)', 'पंजीकृत · सूक्ष्म (सेवाएँ)')],
          [T('EPFO', 'ईपीएफओ'), T('MPJBP3643700000', 'MPJBP3643700000'), T('Registered', 'पंजीकृत')],
          [T('ESIC', 'ईएसआईसी'), T('81000588360001399', '81000588360001399'), T('Registered', 'पंजीकृत')],
          [T('Digital India Registration', 'डिजिटल इंडिया पंजीकरण'), T('REG2025070722444819', 'REG2025070722444819'), T('Registered', 'पंजीकृत')],
          [T('NCS / Government IDs', 'एनसीएस / शासकीय आईडी'), T('F7900E570628 · P20G74-0022474929830', 'F7900E570628 · P20G74-0022474929830'), T('Registered', 'पंजीकृत')],
          [T('MP Jan Abhiyan Parishad', 'म.प्र. जन अभियान परिषद'), T('NV2022REW0004', 'NV2022REW0004'), T('Registered', 'पंजीकृत')],
          [T('Startup Registration', 'स्टार्टअप पंजीकरण'), T('OI-0825-9266HS', 'OI-0825-9266HS'), T('Registered', 'पंजीकृत')],
        ],
        note: T('Supporting certificates and orders are available for verification and due diligence on request.',
          'सहायक प्रमाणपत्र एवं आदेश सत्यापन एवं जाँच हेतु अनुरोध पर उपलब्ध हैं।'),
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
        T('Meetings held and minuted under the registered Niyamavali (notice and quorum rules applied)', 'पंजीकृत नियमावली के अनुसार बैठकें एवं कार्यवाही (सूचना एवं कोरम नियम लागू)'),
        T('14 recorded meetings in FY 2025-26 — AGM, Executive Committee, Advisory and Core Group', 'वित्त वर्ष 2025-26 में 14 अभिलिखित बैठकें — वार्षिक साधारण सभा, कार्यकारिणी, सलाहकार एवं कोर ग्रुप'),
        T('Audit committee constituted; annual accounts audited by an independent chartered accountant', 'लेखा-परीक्षा समिति गठित; वार्षिक खातों का लेखा-परीक्षण स्वतंत्र चार्टर्ड अकाउंटेंट द्वारा'),
        T('Ethics & Vigilance Unit and a public grievance mechanism', 'नैतिकता एवं सतर्कता इकाई तथा सार्वजनिक शिकायत तंत्र'),
        T('Honorary advisors — chartered accountant, advocates and social workers', 'मानद सलाहकार — चार्टर्ड अकाउंटेंट, अधिवक्ता एवं समाजसेवी'),
      ] },
    ],
  },

  // 11 ──────────────────────────────────────────────────────── FINANCIAL GOVERNANCE
  {
    id: 'finance',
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
      { type: 'kv', rows: [
        kv('Financial Year', 'वित्तीय वर्ष', '2025-26', '2025-26'),
        kv('Books of Accounts', 'बहीखाता', 'Audited accounts and supporting records maintained.', 'लेखा-परीक्षित खाते एवं सहायक अभिलेख संधारित।'),
        kv('Auditor / CA', 'लेखा परीक्षक / सीए', 'CA Kapil Tiwari, Kapil Tiwari & Associates (M.No. 447133)', 'सीए कपिल तिवारी, कपिल तिवारी एंड एसोसिएट्स (एम.नं. 447133)'),
        kv('Latest audit report', 'नवीनतम लेखा-परीक्षण प्रतिवेदन', 'FY 2025-26 · dated 30-06-2026 · UDIN 26447133DYFGHU7036', 'वित्त वर्ष 2025-26 · दिनांक 30-06-2026 · UDIN 26447133DYFGHU7036'),
        kv('Audited Accounts', 'लेखा-परीक्षित खाते', 'Available for authorised due diligence on request.', 'अधिकृत जाँच हेतु अनुरोध पर उपलब्ध।'),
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
          [T('Society registration certificate', 'सोसाइटी पंजीकरण प्रमाणपत्र'), T('Registered 30-12-2013', 'पंजीकृत 30-12-2013'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('Registered Rules & Regulations (Niyamavali)', 'पंजीकृत नियमावली'), T('Adopted', 'अंगीकृत'), T('On request', 'अनुरोध पर')],
          [T('PAN', 'पैन'), T('AAKAS7123H', 'AAKAS7123H'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('12AB registration', '12AB पंजीकरण'), T('Registered', 'पंजीकृत'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('80G approval', '80G स्वीकृति'), T('Provisional through AY 2026-27; final applied', 'निर्धारण वर्ष 2026-27 तक अस्थायी; अंतिम आवेदित'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('CSR-1 registration (MCA)', 'सीएसआर-1 पंजीकरण (एमसीए)'), T('CSR00093974', 'CSR00093974'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('NGO Darpan (NITI Aayog)', 'एनजीओ दर्पण (नीति आयोग)'), T('MP/2017/0169529 · active', 'MP/2017/0169529 · सक्रिय'), T('Public link · on request', 'सार्वजनिक लिंक · अनुरोध पर')],
          [T('Audited financial statements', 'लेखा-परीक्षित वित्तीय विवरण'), T('FY 2021-22 to 2025-26', 'वित्त वर्ष 2021-22 से 2025-26'), T('On request · audit records page', 'अनुरोध पर · लेखा अभिलेख पृष्ठ')],
          [T('Annual progress reports', 'वार्षिक प्रगति प्रतिवेदन'), T('2013-14 to 2025-26 (13 reports)', '2013-14 से 2025-26 (13 प्रतिवेदन)'), T('Public links in this profile', 'इस परिचय में सार्वजनिक लिंक')],
          [T('Governing body resolutions & minutes', 'कार्यकारी मंडल संकल्प एवं कार्यवाही'), T('Maintained in the meeting register', 'बैठक पंजिका में संधारित'), T('On request', 'अनुरोध पर')],
          [T('Bank account details', 'बैंक खाता विवरण'), T('Union Bank of India · Transport Nagar, Rewa', 'यूनियन बैंक ऑफ इंडिया · ट्रांसपोर्ट नगर, रीवा'), T('Authorised diligence only', 'केवल अधिकृत जाँच हेतु')],
          [T('MoU / project proposal template', 'एमओयू / परियोजना प्रस्ताव प्रारूप'), T('Ready', 'तैयार'), T('Shared with the proposal', 'प्रस्ताव के साथ साझा')],
        ],
        note: T('Request the pack from the Secretary at the email given in Contact; documents are shared as PDF with a covering note.',
          'संपर्क अनुभाग में दिए ईमेल पर सचिव से दस्तावेज़ माँगें; दस्तावेज़ कवरिंग नोट के साथ पीडीएफ में साझा किए जाते हैं।'),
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
      { type: 'docCards', label: T('Public Documents', 'सार्वजनिक दस्तावेज़'), items: PUB_DOCS },
    ],
  },

  // 16 ───────────────────────────────────────────────────────── ANNUAL REPORTS
  {
    id: 'reports',
    en: 'Annual Reports', hi: 'वार्षिक प्रतिवेदन',
    intro: T('Year-wise progress reports, each linked to its own official document.', 'वर्षानुसार प्रगति प्रतिवेदन, प्रत्येक अपने आधिकारिक दस्तावेज़ से लिंकित।'),
    blocks: [
      { type: 'years', items: ANNUAL_REPORTS },
    ],
  },

  // 17 ─────────────────────────────────────────────────────── CONTACT & PRESENCE
  {
    id: 'contact',
    en: 'Contact & Presence', hi: 'संपर्क एवं उपस्थिति',
    intro: T('Reach the Foundation and follow its work.', 'संस्था से जुड़ें एवं उसके कार्य से जुड़े रहें।'),
    blocks: [
      { type: 'kv', rows: [
        kv('Registered Office', 'पंजीकृत कार्यालय', CONTACT_INFO.address.fullRegistered, CONTACT_INFO.address.fullRegistered),
        kv('Operational Scope', 'कार्यक्षेत्र', 'Pan India', 'सम्पूर्ण भारत'),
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
    id: 'declaration',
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
    ],
  },
];

export const PROFILE_DOC = {
  code: 'SSF/PROFILE/2027/V2',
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
      { value: T('Pan India', 'सम्पूर्ण भारत'), label: T('Operational scope', 'कार्यक्षेत्र') },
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
    // Back-cover photo strip: real programme photographs, same source as the
    // gallery so the printed document and the website never diverge.
    photos: [GALLERY[4], GALLERY[7], GALLERY[9]].filter(Boolean),
  },
};

export default PROFILE_DOC;
