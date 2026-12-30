// SSF Page Share — one page of the site is introduced every day.
//
// The owner's ask: instead of filler awareness copy, take the reader to a real
// page of the site (campaign sections, membership, volunteer, internship,
// donation, learning hub …) and let the page do the talking. One page per day
// in a fixed order; the cursor is remembered so no page repeats until the whole
// list has gone round.

const { SocialPost } = require('../../models/social');

const WEBSITE = 'https://swastiksrijan.org';
const TAGS = '#SwastikSrijan #SSF #NGO #SocialImpact #India';
const DEFAULT_IMAGE = `${WEBSITE}/images/og-card-2026-12.jpg`;

const img = (name) => `${WEBSITE}/images/${name}`;

// Every `path` is a live route (checked against the site's sitemap), so a reader
// who taps the link always lands on a page that exists.
const PAGES = [
  {
    path: '/', image: 'og-home-2026-12b.jpg',
    titleEn: 'Swastik Srijan Foundation Samiti — the home page',
    titleHi: 'स्वास्तिक सृजन फाउंडेशन समिति — मुख्य पृष्ठ',
    blurbEn: 'One organisation, one record, complete accountability. Our work, our campaigns and our records start here.',
    blurbHi: 'एक संस्था, एक रिकॉर्ड, पूर्ण जवाबदेही। हमारा काम, हमारे अभियान और हमारे रिकॉर्ड यहीं से शुरू होते हैं।',
  },
  {
    path: '/About', image: 'og-about-2026-12b.jpg',
    titleEn: 'About the foundation',
    titleHi: 'संस्था के बारे में',
    blurbEn: 'Who we are, where we work, and how the foundation is organised.',
    blurbHi: 'हम कौन हैं, कहाँ काम करते हैं, और संस्था कैसे संगठित है।',
  },
  {
    path: '/Mission', image: 'og-about-2026-12b.jpg',
    titleEn: 'Our mission',
    titleHi: 'हमारा मिशन',
    blurbEn: 'The change we set out to make — in education, health, skills and the environment.',
    blurbHi: 'शिक्षा, स्वास्थ्य, कौशल और पर्यावरण में हम जो बदलाव लाना चाहते हैं।',
  },
  {
    path: '/Vision', image: 'og-about-2026-12b.jpg',
    titleEn: 'Our vision',
    titleHi: 'हमारी दृष्टि',
    blurbEn: 'A self-reliant society where every family has dignity, skills and opportunity.',
    blurbHi: 'एक आत्मनिर्भर समाज, जहाँ हर परिवार के पास सम्मान, कौशल और अवसर हो।',
  },
  {
    path: '/Objectives', image: 'og-about-2026-12b.jpg',
    titleEn: 'Our objectives',
    titleHi: 'हमारे उद्देश्य',
    blurbEn: 'The written objectives that guide every programme we run.',
    blurbHi: 'हमारे हर कार्यक्रम का आधार — संस्था के लिखित उद्देश्य।',
  },
  {
    path: '/Team', image: 'og-team-2026-12.jpg',
    titleEn: 'Our team and managing committee',
    titleHi: 'हमारी टीम और कार्यकारिणी समिति',
    blurbEn: 'The office bearers and executive members who carry the responsibility.',
    blurbHi: 'जिम्मेदारी उठाने वाले पदाधिकारी और कार्यकारिणी सदस्य।',
  },
  {
    path: '/Journey', image: 'og-about-2026-12b.jpg',
    titleEn: 'Our journey',
    titleHi: 'हमारी यात्रा',
    blurbEn: 'From the first camp to today — the work, year by year.',
    blurbHi: 'पहले शिविर से आज तक — साल-दर-साल किया गया काम।',
  },
  {
    path: '/Impact', image: 'og-hero-2026-12.jpg',
    titleEn: 'Our impact',
    titleHi: 'हमारा प्रभाव',
    blurbEn: 'What the work has actually changed, in numbers we can show.',
    blurbHi: 'काम से असल में क्या बदला — ऐसे आँकड़ों में जो हम दिखा सकते हैं।',
  },
  {
    path: '/OurInitiatives', image: 'og-initiatives-2026-12c.jpg',
    titleEn: 'Our initiatives',
    titleHi: 'हमारी पहलें',
    blurbEn: 'Every initiative the foundation runs, in one place.',
    blurbHi: 'संस्था की सभी पहलें, एक ही जगह।',
  },
  {
    path: '/Campaign', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Our campaigns, with live progress',
    titleHi: 'हमारे अभियान, प्रगति के साथ',
    blurbEn: 'Each campaign area carries a progress bar that moves once a payment is confirmed — support what you care about.',
    blurbHi: 'हर अभियान के साथ प्रगति पट्टी है जो भुगतान पक्का होते ही आगे बढ़ती है — जो आपके दिल के करीब है उसे सहयोग दें।',
  },
  {
    path: '/Campaign#education-dadar-pilot', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: education (Dadar pilot)',
    titleHi: 'अभियान: शिक्षा (दादर पायलट)',
    blurbEn: 'Books, classes and daily support for children who would otherwise drop out.',
    blurbHi: 'उन बच्चों के लिए किताबें, कक्षाएँ और रोज़ का सहयोग, जो वरना पढ़ाई छोड़ देते।',
  },
  {
    path: '/Campaign#skill-livelihood', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: skill and livelihood',
    titleHi: 'अभियान: कौशल और आजीविका',
    blurbEn: 'Training that turns into work — stitching, computer, mushroom farming and more.',
    blurbHi: 'ऐसा प्रशिक्षण जो रोज़गार बने — सिलाई, कंप्यूटर, मशरूम खेती और अन्य।',
  },
  {
    path: '/Campaign#health-wellbeing', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: health and wellbeing',
    titleHi: 'अभियान: स्वास्थ्य और कल्याण',
    blurbEn: 'Camps, check-ups and awareness that reach the families who need them.',
    blurbHi: 'शिविर, जाँच और जागरूकता — उन परिवारों तक जो सच में ज़रूरतमंद हैं।',
  },
  {
    path: '/Campaign#women-child', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: women and child',
    titleHi: 'अभियान: महिला और बालिका',
    blurbEn: 'Safety, nutrition and self-reliance for women and girls.',
    blurbHi: 'महिलाओं और बालिकाओं के लिए सुरक्षा, पोषण और आत्मनिर्भरता।',
  },
  {
    path: '/Campaign#environment', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: environment',
    titleHi: 'अभियान: पर्यावरण',
    blurbEn: 'Plantation, cleanliness and water — small habits with a long life.',
    blurbHi: 'पौधारोपण, स्वच्छता और जल — छोटी आदतें, लंबा असर।',
  },
  {
    path: '/Campaign#agriculture-rural', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: agriculture and rural livelihood',
    titleHi: 'अभियान: कृषि और ग्रामीण आजीविका',
    blurbEn: 'Training and support for farmers and rural families.',
    blurbHi: 'किसानों और ग्रामीण परिवारों के लिए प्रशिक्षण और सहयोग।',
  },
  {
    path: '/Campaign#social-awareness', image: 'og-campaign-2026-12c.jpg',
    titleEn: 'Campaign: social awareness',
    titleHi: 'अभियान: सामाजिक जागरूकता',
    blurbEn: 'Rights, schemes and digital safety — information that reaches the last house.',
    blurbHi: 'अधिकार, योजनाएँ और डिजिटल सुरक्षा — जानकारी आख़िरी घर तक।',
  },
  {
    path: '/Donate', image: 'og-home-2026-12b.jpg',
    titleEn: 'Donate to the foundation',
    titleHi: 'संस्था को दान करें',
    blurbEn: 'Every contribution is receipted and shown on the campaign progress bars.',
    blurbHi: 'हर योगदान की रसीद मिलती है और वह अभियान की प्रगति पट्टी पर दिखता है।',
  },
  {
    path: '/Members', image: 'og-team-2026-12.jpg',
    titleEn: 'Become a member — every role in one place',
    titleHi: 'सदस्य बनिए — हर भूमिका एक ही जगह',
    blurbEn: 'Membership, volunteering, internships and committee roles, each with its own form.',
    blurbHi: 'सदस्यता, स्वयंसेवा, इंटर्नशिप और समिति की भूमिकाएँ — हर एक का अपना फ़ॉर्म।',
  },
  {
    path: '/Volunteer', image: 'og-volunteer-2026-12.jpg',
    titleEn: 'Volunteer with us',
    titleHi: 'हमारे साथ स्वयंसेवा करें',
    blurbEn: 'Give a few hours a week — teaching, camps, fieldwork or online support.',
    blurbHi: 'हफ़्ते में कुछ घंटे दें — पढ़ाना, शिविर, फ़ील्ड कार्य या ऑनलाइन सहयोग।',
  },
  {
    path: '/Internship', image: 'og-volunteer-2026-12.jpg',
    titleEn: 'Internship with the foundation',
    titleHi: 'संस्था में इंटर्नशिप',
    blurbEn: 'A real project, a real mentor, and a certificate at the end.',
    blurbHi: 'असली प्रोजेक्ट, असली मेंटर और अंत में प्रमाण-पत्र।',
  },
  {
    path: '/LearningHub', image: 'og-academy-2026-12.jpg',
    titleEn: 'Free learning hub',
    titleHi: 'निःशुल्क लर्निंग हब',
    blurbEn: 'Courses and lessons you can start today, at no cost.',
    blurbHi: 'आज ही शुरू कर सकने वाले कोर्स और पाठ, बिना किसी शुल्क के।',
  },
  {
    path: '/SkillPrograms', image: 'og-academy-2026-12.jpg',
    titleEn: 'Skill programmes',
    titleHi: 'कौशल कार्यक्रम',
    blurbEn: 'The training tracks we run, and who can join.',
    blurbHi: 'हमारे प्रशिक्षण कार्यक्रम और कौन जुड़ सकता है।',
  },
  {
    path: '/AwarenessQuiz', image: 'og-card-2026-12.jpg',
    titleEn: 'Take the awareness quiz',
    titleHi: 'जागरूकता क्विज़ खेलिए',
    blurbEn: 'Ten questions on rights, health, safety and the environment.',
    blurbHi: 'अधिकार, स्वास्थ्य, सुरक्षा और पर्यावरण पर दस सवाल।',
  },
  {
    path: '/Blog', image: 'og-card-2026-12.jpg',
    titleEn: 'Our blog',
    titleHi: 'हमारा ब्लॉग',
    blurbEn: 'Short, practical write-ups on education, health, safety and skills.',
    blurbHi: 'शिक्षा, स्वास्थ्य, सुरक्षा और कौशल पर छोटी, काम की बातें।',
  },
  {
    path: '/Media', image: 'og-card-2026-12.jpg',
    titleEn: 'Photos and media',
    titleHi: 'तस्वीरें और मीडिया',
    blurbEn: 'Camps, classes and events — the work as it happened.',
    blurbHi: 'शिविर, कक्षाएँ और आयोजन — काम जैसा हुआ, वैसा।',
  },
  {
    path: '/Stories', image: 'og-card-2026-12.jpg',
    titleEn: 'Stories from the field',
    titleHi: 'मैदान से कहानियाँ',
    blurbEn: 'People whose lives changed, in their own words.',
    blurbHi: 'जिनका जीवन बदला, उनकी अपनी ज़ुबानी।',
  },
  {
    path: '/Transparency', image: 'og-about-2026-12b.jpg',
    titleEn: 'Transparency and accountability',
    titleHi: 'पारदर्शिता और जवाबदेही',
    blurbEn: 'Registrations, records and reports — open for anyone to check.',
    blurbHi: 'पंजीकरण, रिकॉर्ड और रिपोर्ट — किसी के भी जाँचने के लिए खुले।',
  },
  {
    path: '/RegistrationDetails', image: 'og-about-2026-12b.jpg',
    titleEn: 'Registration details',
    titleHi: 'पंजीकरण विवरण',
    blurbEn: 'The foundation’s registrations and statutory numbers.',
    blurbHi: 'संस्था के पंजीकरण और वैधानिक विवरण।',
  },
  {
    path: '/FundingPartnerships', image: 'og-card-2026-12.jpg',
    titleEn: 'Funding and partnerships',
    titleHi: 'फ़ंडिंग और साझेदारी',
    blurbEn: 'CSR support, project funding and what a partner receives in return.',
    blurbHi: 'सीएसआर सहयोग, परियोजना फ़ंडिंग और साझेदार को क्या मिलता है।',
  },
  {
    path: '/CSRPartnership', image: 'og-card-2026-12.jpg',
    titleEn: 'CSR partnership',
    titleHi: 'सीएसआर साझेदारी',
    blurbEn: 'For companies that want a documented, auditable CSR project.',
    blurbHi: 'उन कंपनियों के लिए जिन्हें दस्तावेज़ी और ऑडिट-योग्य सीएसआर परियोजना चाहिए।',
  },
  {
    path: '/HelpCentre', image: 'og-contact-2026-12c.jpg',
    titleEn: 'Help centre',
    titleHi: 'सहायता केंद्र',
    blurbEn: 'Answers to the questions members ask most.',
    blurbHi: 'सदस्यों के सबसे आम सवालों के जवाब।',
  },
  {
    path: '/Contact', image: 'og-contact-2026-12c.jpg',
    titleEn: 'Talk to us',
    titleHi: 'हमसे बात कीजिए',
    blurbEn: 'Phone, email and the office address — a real person replies.',
    blurbHi: 'फ़ोन, ईमेल और कार्यालय का पता — जवाब एक असली व्यक्ति देता है।',
  },
];

function urlOf(page) {
  return `${WEBSITE}${page.path}`;
}

function bodyOf(page, lang) {
  const title = lang === 'hi' ? page.titleHi : page.titleEn;
  const blurb = lang === 'hi' ? page.blurbHi : page.blurbEn;
  const open = lang === 'hi' ? 'पेज खोलें' : 'Open the page';
  return `${title}\n\n${blurb}\n\n👉 ${open}: ${urlOf(page)}`;
}

async function planPageSharePost(date = new Date()) {
  const publisher = require('./publisher');
  const tz = await publisher.timezone();
  const { y, m, d } = publisher.localParts(date, tz);
  const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const existing = await SocialPost.findOne({ where: { postDate: dateKey, kind: 'page' } });
  if (existing) return [];

  // The cursor advances one step per post, so the whole list goes round before
  // any page repeats.
  const cursor = Number(await publisher.getConfig('page_share_cursor', -1));
  const index = (Number.isFinite(cursor) ? cursor + 1 : 0) % PAGES.length;
  const page = PAGES[index];

  const rawTime = String(await publisher.getConfig('pageShareTime', '11:00'));
  const time = /^([01]?\d|2[0-3]):[0-5]\d$/.test(rawTime) ? rawTime : '11:00';
  const [hh, mm] = time.split(':').map(Number);
  const seq = Number((await publisher.getConfig('post_seq', 0)) || 0) + 1;

  const post = await SocialPost.create({
    postRef: `PAGE-${y}-${String(seq).padStart(4, '0')}`,
    postDate: dateKey,
    slot: 'page',
    topicKey: `page-${page.path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}`,
    category: 'page',
    kind: 'page',
    titleEn: page.titleEn,
    titleHi: page.titleHi,
    bodyEn: bodyOf(page, 'en'),
    bodyHi: bodyOf(page, 'hi'),
    hashtags: TAGS,
    imageUrl: img(page.image || 'og-card-2026-12.jpg'),
    data: { pagePath: page.path, subtitleEn: 'Our website', subtitleHi: 'हमारी वेबसाइट' },
    status: 'draft',
    // Stored as the wall clock of the configured timezone, so the dashboard
    // shows the slot the admin typed.
    scheduledFor: publisher.zonedToUtc(y, m, d, hh, mm, tz),
    createdBy: 'page-share-scheduler',
  });

  // Cursor and sequence move only after the row exists, so a failed insert can
  // never skip a page.
  await publisher.setConfig('page_share_cursor', index);
  await publisher.setConfig('post_seq', seq);
  return [post];
}

module.exports = { planPageSharePost, PAGES, urlOf, DEFAULT_IMAGE, TAGS, WEBSITE };
