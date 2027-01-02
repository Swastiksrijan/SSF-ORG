import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FaArrowRight,
  FaBook,
  FaBullhorn,
  FaCheckCircle,
  FaClipboardCheck,
  FaFemale,
  FaFileAlt,
  FaGraduationCap,
  FaHandsHelping,
  FaHeartbeat,
  FaLaptop,
  FaLeaf,
  FaMapMarkedAlt,
  FaShareAlt,
  FaShieldAlt,
  FaTractor,
  FaWhatsapp,
} from "react-icons/fa";
import CampaignLiveProgress from "../components/CampaignLiveProgress";
import useCampaignProgress from "../hooks/useCampaignProgress";
import { CAMPAIGN_FALLBACK, DONATION_PURPOSE, findCampaign } from "../data/campaigns";

const MotionArticle = motion.article;

const inr = (value) =>
  Number(value || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const donorHref = (slug, amount) => {
  const purpose = encodeURIComponent(DONATION_PURPOSE[slug] || "General Donation");
  return `/Donor?purpose=${purpose}${amount ? `&amount=${amount}` : ""}`;
};

const whyItMatters = [
  "दादर एवं आसपास के गाँवों के बच्चों को नियमित सीखने का सहारा और बुनियादी किताबें चाहिए।",
  "स्कूल के बाद भी पढ़ाई छूट जाती है — नियमित अभ्यास और स्थानीय मार्गदर्शन से ही आधार बनता है।",
  "पहला चरण छोटा और नापा-तुला: 3 महीने, 25–50 बच्चे, गाँव-स्तर की देखरेख और हर महीने रिपोर्ट।",
];

const planChips = [
  ["अवधि", "3 महीने"],
  ["पहला समूह", "25–50 बच्चे"],
  ["स्थान", "दादर, रीवा (म.प्र.)"],
  ["दस्तावेज़", "रसीद + उपयोग रिपोर्ट"],
];

const steps = [
  ["राशि चुनें", "₹500, ₹1000 या ₹2500 — राशि आपकी सामर्थ्य के अनुसार।", <FaHandsHelping key="s1" />],
  ["Razorpay से भुगतान", "पेमेंट पेज पर लाभार्थी का नाम जाँचकर भुगतान पूरा करें।", <FaShieldAlt key="s2" />],
  ["विवरण व PAN दर्ज करें", "भुगतान के बाद छोटा फ़ॉर्म भरें — दान अभियान में जुड़ेगा और रसीद बनेगी।", <FaCheckCircle key="s3" />],
];

const expenseBuckets = [
  ["अध्ययन सामग्री", "किताबें, कॉपियाँ और पठन-सामग्री", <FaBook key="e1" />],
  ["शिक्षक / प्रशिक्षक", "नियमित कक्षा के लिए दस्तावेज़ित मानदेय", <FaGraduationCap key="e2" />],
  ["डिजिटल सीखना", "साझा उपकरण, इंटरनेट और कंटेंट", <FaLaptop key="e3" />],
  ["आना-जाना", "फ़ील्ड विज़िट और स्थानीय यात्रा", <FaMapMarkedAlt key="e4" />],
  ["मूल्यांकन", "शुरुआती और अंतिम स्तर की जाँच", <FaClipboardCheck key="e5" />],
  ["रिकॉर्ड व रिपोर्ट", "फोटो, रिपोर्ट और उपयोग विवरण", <FaFileAlt key="e6" />],
];

const otherAreas = [
  {
    slug: "skill-livelihood",
    hindi: "कौशल एवं स्वरोजगार",
    english: "Skills & Rural Livelihoods",
    line: "गाँव में ही छोटा काम, कौशल और आय का ज़रिया।",
    icon: <FaHandsHelping />,
    image: "/images/real/sonauri-training-2026-12.jpg",
    imagePos: "center 45%",
  },
  {
    slug: "health-wellbeing",
    hindi: "स्वास्थ्य एवं कल्याण",
    english: "Health & Well-being",
    line: "जागरूकता, जाँच शिविर और ज़रूरत आधारित सहयोग।",
    icon: <FaHeartbeat />,
    image: "/images/real/medical-support-effort.jpg",
    imagePos: "center 40%",
  },
  {
    slug: "women-child",
    hindi: "महिला एवं बाल विकास",
    english: "Women & Child Development",
    line: "महिलाओं के समूह, पोषण और बच्चों की सुरक्षा।",
    icon: <FaFemale />,
    image: "/images/real/women_community_meeting.webp",
    imagePos: "center 45%",
  },
  {
    slug: "environment",
    hindi: "पर्यावरण एवं संरक्षण",
    english: "Environment & Conservation",
    line: "वृक्षारोपण, स्वच्छता और जल-संरक्षण।",
    icon: <FaLeaf />,
    image: "/images/real/tree_planting_2.jpg",
    imagePos: "center 55%",
  },
  {
    slug: "social-awareness",
    hindi: "सामाजिक जागरूकता एवं युवा",
    english: "Social Justice & Awareness",
    line: "जागरूकता अभियान, युवा सहभागिता और नागरिक संवाद।",
    icon: <FaBullhorn />,
    image: "/images/real/community-rally-children.webp",
    imagePos: "center 40%",
  },
  {
    slug: "agriculture-rural",
    hindi: "कृषि एवं ग्रामीण विकास",
    english: "Agriculture & Rural Development",
    line: "किसान प्रशिक्षण, जैविक खेती और स्थानीय बाज़ार।",
    icon: <FaTractor />,
    image: "/images/real/agro-mushroom-training-video.jpg",
    imagePos: "center 45%",
  },
];

const credentials = [
  ["12A", "पंजीकृत", "Income-tax 12A registration"],
  ["80G", "Provisional", "FY 2025-26 एवं 2026-27 · final हेतु आवेदित"],
  ["CSR-1", "उपलब्ध", "MCA CSR-1 registration"],
  ["NITI Aayog", "NGO Darpan", "Darpan portal listing"],
  ["PAN", "संस्थागत", "Institutional PAN on record"],
  ["ऑडिट", "हर वर्ष", "Audited annual accounts"],
];

const faqs = [
  [
    "क्या मेरे दान पर कर छूट मिलेगी?",
    "संस्था के पास 12A पंजीकरण है और 80G की provisional स्वीकृति वित्तीय वर्ष 2025-26 एवं 2026-27 के लिए उपलब्ध है; final approval के लिए आवेदन किया गया है, स्वीकृति अभी प्राप्त नहीं हुई है। छूट का दावा करने के लिए भुगतान के बाद PAN सहित विवरण दर्ज करें — रसीद पर लागू स्थिति स्पष्ट अंकित होती है।",
  ],
  [
    "रसीद कैसे मिलेगी?",
    "भुगतान के बाद /Donor पर विवरण भरने से आपका दान रजिस्टर में दर्ज होता है। सत्यापन के बाद रसीद ईमेल पर भेजी जाती है; कोई कमी हो तो संपर्क फ़ॉर्म से लिखें।",
  ],
  [
    "क्या पैसा सीधे इसी अभियान में लगेगा?",
    "जी हाँ। फ़ॉर्म में कारण (Donation Purpose) पहले से चुना रहता है, इसलिए आपका दान इसी अभियान में दर्ज होता है और प्रगति में जुड़ता है। किसी कारण-विशेष के दान का उपयोग उसी स्वीकृत बजट में होता है।",
  ],
  [
    "इस पेज पर प्रगति अपने आप कैसे बढ़ती है?",
    "प्रशासन द्वारा भुगतान की पुष्टि होते ही आँकड़े अपने आप अपडेट होते हैं — अधिकतम 60 सेकंड में। सिर्फ़ पुष्टि किए गए भुगतान गिने जाते हैं, अनुमानित या अपुष्ट नहीं।",
  ],
  [
    "क्या नकद या सीधे बैंक से दान दे सकते हैं?",
    "नकद दान स्वीकार नहीं किया जाता। बैंक/UPI विवरण और सत्यापन प्रक्रिया 'सहयोग के तरीके' पेज पर देखें, या संस्था से संपर्क करें।",
  ],
  [
    "क्या विदेश से दान दिया जा सकता है?",
    "अभी विदेशी अंशदान स्वीकार नहीं किए जाते — FCRA पंजीकरण/अनुमति के बिना यह संभव नहीं है। विदेश में रहते हुए भी सहयोग का दूसरा तरीका पूछ सकते हैं।",
  ],
];

const readiness = [
  "संस्था के कानूनी व वित्तीय दस्तावेज़ों तथा 12AB/80G की वर्तमान स्थिति की पुष्टि।",
  "पायलट के लिए विद्यालय/समुदाय स्थान का चयन और लिखित अनुमति।",
  "वास्तविक लाभार्थियों और क्षेत्रीय टीम की क्षमता की पुष्टि।",
  "कोटेशन के आधार पर मद-वार बजट तैयार करना।",
  "संस्थागत भुगतान, रसीद और दान-रजिस्टर व्यवस्था की जाँच।",
  "अभियान ब्रीफ़, प्रचार सामग्री तथा रिपोर्टिंग प्रक्रिया तैयार करना।",
  "पाँच आधारभूत रजिस्टर (परियोजना, दान, व्यय, लाभार्थी, उपयोग रिपोर्ट) स्थापित करना।",
];

const roadmap = [
  ["दिन 1–15 · तैयारी", "दस्तावेज़, स्कूल अनुमति, लाभार्थी सत्यापन और वास्तविक बजट।"],
  ["दिन 16–30 · व्यवस्था", "भुगतान-रसीद प्रक्रिया, अभियान सामग्री और दान-रजिस्टर।"],
  ["दिन 31–45 · पहला संपर्क", "मौजूदा नेटवर्क से व्यक्तिगत संपर्क और संस्थागत परिचय।"],
  ["दिन 46–75 · कार्य व अपडेट", "स्वीकृत बजट के भीतर गतिविधि और ईमानदार अपडेट।"],
  ["दिन 76–90 · समीक्षा", "आय-व्यय, बच्चों की प्रगति और अगले चरण का निर्णय।"],
];

const proposalDossier = [
  "Organisation profile and introduction",
  "Registration and applicable legal documents",
  "Evidence of previous activities and work",
  "Project need, problem statement and proposed solution",
  "Target beneficiaries and selection approach",
  "Activity calendar and implementation plan",
  "Item-wise project budget",
  "Measurable outputs and outcomes",
  "Monitoring and evaluation approach",
  "Financial reporting and utilisation report format",
];

function SectionHeading({ eyebrow, title, hindi, intro, light = false }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className={`text-xs font-black uppercase tracking-[0.2em] ${light ? "text-[#F7C66B]" : "text-[#176447]"}`}>{eyebrow}</p>
      <h2 className={`mt-3 font-serif text-3xl font-bold leading-tight md:text-4xl ${light ? "text-white" : "text-[#12345A]"}`}>{title}</h2>
      {hindi && <p className={`font-hindi mt-2 text-lg font-bold ${light ? "text-[#F7C66B]" : "text-[#176447]"}`}>{hindi}</p>}
      {intro && <p className={`mt-4 leading-7 ${light ? "text-white/75" : "text-[#52616D]"}`}>{intro}</p>}
    </div>
  );
}

export default function CampaignPage() {
  const [shareCopied, setShareCopied] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const { data: progressData, state: progressState } = useCampaignProgress();
  const donationNotice = (() => {
    if (typeof window === "undefined") return null;
    const state = new URLSearchParams(window.location.search).get("donation");
    if (!state) return null;
    const messages = {
      paid: { ok: true, text: "धन्यवाद! आपका दान प्राप्त हो गया और रजिस्टर में दर्ज हो गया — आँकड़ा अब अपने आप अपडेट होता रहेगा। रसीद आपके ईमेल पर भेज दी गई है।" },
      pending: { ok: false, text: "भुगतान अभी पूरा नहीं हुआ। एक बार फिर कोशिश करें; पैसा कटा हो और दर्ज न हुआ हो तो हमें बताएँ।" },
      invalid: { ok: false, text: "भुगतान की पुष्टि नहीं हो सकी। कृपया दोबारा प्रयास करें या हमसे संपर्क करें।" },
      unknown: { ok: false, text: "यह भुगतान किसी दान-रिकॉर्ड से नहीं जुड़ पाया। हमें बताएँ, हम जाँच कर दर्ज कर देंगे।" },
      failed: { ok: false, text: "भुगतान पूरा नहीं हो सका। आप दोबारा कोशिश कर सकते हैं।" },
      error: { ok: false, text: "भुगतान की जाँच में तकनीकी अड़चन आई। कृपया संपर्क करें — आपका पैसा सुरक्षित है।" }
    };
    return messages[state] || null;
  })();

  const campaign = CAMPAIGN_FALLBACK.campaigns[0];
  const shareText = `${campaign.titleHi} — Swastik Srijan Foundation Samiti. ${campaign.titleEn}. सहयोग करें: https://swastiksrijan.org/Campaign/education-dadar-pilot`;
  // The share URL has its own preview page whose image is this card's own photo,
  // so a WhatsApp forward shows the same picture the card shows here.
  const campaignShareUrl = (area) => `https://swastiksrijan.org/Campaign/${area.slug}`;
  const campaignShareText = (area) =>
    `${area.hindi} — ${area.english} · Swastik Srijan Foundation Samiti. सहयोग करें: ${campaignShareUrl(area)}`;

  const copyCampaign = async (area) => {
    try {
      await navigator.clipboard.writeText(campaignShareText(area));
      setCopiedSlug(area.slug);
      setTimeout(() => setCopiedSlug(""), 2500);
    } catch {
      window.prompt("Copy this campaign message:", campaignShareText(area));
    }
  };

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      window.prompt("Copy this campaign message:", shareText);
    }
  };

  return (
    <div className="bg-white font-inria">
      <section className=" relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#071B32] px-5 pb-14 pt-10 text-white md:min-h-[520px] ssf-hero-top">
        <div className="absolute inset-0 z-0">
          <img
            src="/gallery/ssf-nutrition-relief-collage-2026.webp"
            alt="स्वास्तिक सृजन फाउंडेशन समिति — गाँव में बैठक, पोषण सामग्री वितरण और पौधरोपण"
            className="h-full w-full object-cover object-[center_42%] md:object-[center_35%]"
            style={{ filter: "brightness(0.62) saturate(1.05) contrast(1.02)" }}
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#061627]/88 via-[#061627]/74 to-[#061627]/93" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_18%,rgba(6,22,39,0.72)_100%)]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.42em] text-[#F7A814] md:text-xs">
            Swastik Srijan Foundation
          </p>
          <div className="mx-auto mt-3 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-[#F7A814]/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#F7A814]/80" />
            <span className="h-px w-10 bg-[#F7A814]/60" />
          </div>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.3em] text-white/70 md:text-sm">
            National Initiatives
          </p>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.15] drop-shadow-lg md:text-6xl lg:text-[4.2rem] ssf-hero-title">
            बदलाव की पहल,
            <br />
            विकसित भारत की ओर।
          </h1>

          <p className="mt-5 font-hindi text-lg font-semibold text-[#EAF0F6] md:text-2xl">
            समाज के हर आयाम में सकारात्मक परिवर्तन।
          </p>

          <p className="mx-auto mt-4 max-w-3xl text-sm leading-8 text-[#D7E2EC] md:text-base">
            शिक्षा से अवसर, स्वास्थ्य से खुशहाली, कौशल से आजीविका, महिला सशक्तिकरण से समानता,
            ग्रामीण विकास से आत्मनिर्भरता और पर्यावरण संरक्षण से सुरक्षित भविष्य।
          </p>

          <p className="mt-6 text-sm font-black tracking-[0.2em] text-[#F7A814] md:text-base">
            सेवा • सृजन • समरसता
          </p>
          <p className="mt-2 text-xs font-semibold tracking-wide text-white/75 md:text-sm">
            जनभागीदारी <span className="mx-2 text-[#F7A814]">|</span> पारदर्शिता
            <span className="mx-2 text-[#F7A814]">|</span> सामूहिक जिम्मेदारी
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#live-campaign"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#F7A814] px-7 font-black text-[#12345A] transition hover:bg-[#ffd078]"
            >
              बदलाव में सहभागी बनें <FaArrowRight aria-hidden="true" />
            </a>
            <a
              href="#work-areas"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-white/70 px-7 font-black text-white transition hover:bg-white hover:text-[#12345A]"
            >
              हमारी पहल देखें
            </a>
          </div>
        </div>
      </section>

      <section id="live-campaign" className="scroll-mt-32 bg-[#F4F7FA] px-5 py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {donationNotice && (
            <div
              role="status"
              className={`lg:col-span-2 rounded-2xl border px-5 py-4 text-sm font-semibold leading-6 ${
                donationNotice.ok
                  ? "border-[#B7E4CB] bg-[#EAF5EF] text-[#14532D]"
                  : "border-[#F3D9A4] bg-[#FFF7E8] text-[#8A5B00]"
              }`}
            >
              {donationNotice.text}
            </div>
          )}
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#176447]">चल रहा अभियान · Active campaign</p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#12345A] md:text-4xl">{campaign.titleHi}</h2>
            <p className="font-hindi mt-2 text-lg font-bold text-[#176447]">{campaign.titleEn}</p>

            <p className="mt-5 leading-7 text-[#40515E]">
              दादर ग्राम पंचायत, हुज़ूर तहसील, रीवा में स्थानीय सरकारी विद्यालयों के साथ मिलकर बच्चों की बुनियादी पढ़ाई और
              डिजिटल सीखने का पहला चरण। लक्ष्य सिर्फ़ किताबें बाँटना नहीं — नियमित अभ्यास, स्थानीय शिक्षक का साथ और हर
              महीने ईमानदार प्रगति रिपोर्ट।
            </p>

            <ul className="mt-6 space-y-3">
              {whyItMatters.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-7 text-[#40515E]">
                  <FaCheckCircle className="mt-1.5 shrink-0 text-[#176447]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {planChips.map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[#DCE5EC] bg-white px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#52616D]">{label}</p>
                  <p className="mt-1 text-sm font-bold leading-5 text-[#12345A]">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE5EC] bg-white px-4 py-2 text-xs font-black text-[#176447] transition hover:bg-[#EAF5EF]"
              >
                <FaWhatsapp aria-hidden="true" /> WhatsApp पर साझा करें
              </a>
              <button
                type="button"
                onClick={copyShare}
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE5EC] bg-white px-4 py-2 text-xs font-black text-[#52616D] transition hover:bg-[#F4F7FA]"
              >
                <FaShareAlt aria-hidden="true" /> {shareCopied ? "संदेश कॉपी हो गया" : "संदेश कॉपी करें"}
              </button>
            </div>
          </div>

          <div className="lg:sticky lg:top-28">
            <CampaignLiveProgress data={progressData} state={progressState} />
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {credentials.map(([label, value, note]) => (
              <div
                key={label}
                className="flex min-w-[9.5rem] flex-col rounded-2xl border border-[#E1E9EF] bg-[#F8FAFC] px-4 py-3 text-center"
                title={note}
              >
                <span className="text-sm font-black text-[#12345A]">{label}</span>
                <span className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#176447]">{value}</span>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-4 max-w-3xl text-center text-xs leading-5 text-[#52616D]">
            80G (provisional) की स्वीकृति वित्तीय वर्ष 2025-26 एवं 2026-27 के लिए उपलब्ध है; final approval के लिए आवेदन
            किया गया है। पूरे दस्तावेज़{" "}
            <Link to="/RegistrationDetails" className="font-bold text-[#176447] underline decoration-[#176447]/40 underline-offset-2">
              पंजीकरण एवं अनुपालन
            </Link>{" "}
            पेज पर देखें।
          </p>
        </div>
      </section>

      <section className="bg-[#F4F7FA] px-5 py-16 md:py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="सहयोग कैसे करें · How to support"
            title="तीन आसान कदम"
            hindi="भुगतान, रसीद और रिकॉर्ड — सब साफ़"
            intro="हर दान रजिस्टर में दर्ज होता है और केवल पुष्टि के बाद प्रगति में जोड़ा जाता है।"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map(([heading, detail, icon], index) => (
              <article key={heading} className="relative rounded-3xl border border-[#E1E9EF] bg-white p-7 shadow-sm">
                <span className="absolute right-6 top-5 font-serif text-4xl font-bold text-[#EAF0F6]">0{index + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF5EF] text-xl text-[#176447]">{icon}</span>
                <h3 className="mt-4 text-lg font-bold text-[#12345A]">{heading}</h3>
                <p className="mt-2 text-sm leading-7 text-[#52616D]">{detail}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={donorHref("education-dadar-pilot")}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#176447] px-7 font-black text-white transition hover:bg-[#12345A]"
            >
              दान रजिस्टर में विवरण भरें <FaArrowRight aria-hidden="true" />
            </a>
            <Link
              to="/DonateAndSupport"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#DCE5EC] bg-white px-7 font-black text-[#12345A] transition hover:bg-[#EAF0F6]"
            >
              सहयोग के तरीके देखें
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 md:py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="बजट · Where the money goes"
            title="लक्ष्य राशि किन मदों में उपयोग होगी"
            hindi="कोई अनुमानित आँकड़ा नहीं — हर मद वास्तविक खर्च पर"
            intro="लक्ष्य ₹1,00,000 तीन महीने के पहले चरण के लिए है। व्यय स्वीकृत मद-वार बजट के अनुसार होगा और उपयोग रिपोर्ट में हर मद दर्ज होगी।"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {expenseBuckets.map(([heading, detail, icon]) => (
              <div key={heading} className="flex gap-4 rounded-2xl border border-[#E1E9EF] bg-[#F8FAFC] p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-lg text-[#176447] shadow-sm">{icon}</span>
                <div>
                  <h3 className="font-bold text-[#12345A]">{heading}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#52616D]">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="work-areas" className="scroll-mt-32 bg-[#F4F7FA] px-5 py-16 md:py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="अन्य कार्यक्षेत्र · Other work areas"
            title="जिन क्षेत्रों में संस्था काम करती है"
            hindi="हर क्षेत्र का अपना बजट और अलग रिकॉर्ड"
            intro="हर क्षेत्र का अपना लक्ष्य, अपनी प्रगति और अलग रिकॉर्ड। भुगतान की पुष्टि होते ही आँकड़े अपने आप अपडेट होते हैं।"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherAreas.map((area, index) => {
              const live = findCampaign(progressData, area.slug) || {
                goalAmount: 0,
                goalPublished: false,
                raised: 0,
                remaining: null,
                percent: 0,
                donors: 0,
              };
              const ready = progressState === "ready" || Number(live.raised) > 0;
              const percent = live.goalPublished ? Math.min(Math.max(Number(live.percent) || 0, 0), 100) : 0;
              return (
                <MotionArticle
                  key={area.slug}
                  id={area.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: index * 0.05 }}
                  className="group flex scroll-mt-32 flex-col overflow-hidden rounded-3xl border border-[#E1E9EF] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={area.image}
                      alt={area.line}
                      loading="lazy"
                      style={{ objectPosition: area.imagePos || "center" }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12345A]/70 to-transparent" />
                    <span className="absolute bottom-3 left-4 grid h-9 w-9 place-items-center rounded-xl bg-white text-[#176447] shadow">
                      {area.icon}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-hindi text-lg font-bold leading-6 text-[#12345A]">{area.hindi}</h3>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#176447]">{area.english}</p>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#52616D]">{area.line}</p>

                    <div className="mt-4 rounded-2xl bg-[#F4F7FA] p-3">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E1E9EF]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#176447] via-[#2E9E6B] to-[#F7A814] transition-[width] duration-1000 ease-out"
                          style={{ width: `${ready ? (Number(live.raised) > 0 ? Math.max(percent, 3) : 0) : 0}%` }}
                          role={ready ? "progressbar" : undefined}
                          aria-valuemin={ready ? 0 : undefined}
                          aria-valuemax={ready ? 100 : undefined}
                          aria-valuenow={ready ? Math.round(percent) : undefined}
                          aria-label={ready ? `${area.english} की प्रगति` : undefined}
                        />
                      </div>
                      {ready && live.goalPublished ? (
                        <>
                          <div className="mt-2 flex items-baseline justify-between text-sm">
                            <span className="font-black tabular-nums text-[#12345A]">
                              {Number(live.raised) > 0 ? (
                                <>
                                  {inr(live.raised)} <span className="text-xs font-bold text-[#52616D]">जुटाया</span>
                                </>
                              ) : (
                                <span className="text-xs font-bold text-[#B45309]">पहले सहयोगी बनें</span>
                              )}
                            </span>
                            <span className="font-black text-[#176447]">{percent > 0 && percent < 1 ? percent.toFixed(2) : Math.round(percent)}%</span>
                          </div>
                          <div className="mt-0.5 flex items-baseline justify-between text-[11px] font-semibold text-[#52616D]">
                            <span>लक्ष्य {inr(live.goalAmount)}</span>
                            <span>{live.remaining !== null ? `${inr(live.remaining)} बाकी` : ""}</span>
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 flex items-baseline justify-between text-[11px] font-semibold text-[#52616D]">
                          <span>लक्ष्य</span>
                          <span className="text-sm font-black tabular-nums text-[#12345A]">
                            {live.goalPublished ? inr(live.goalAmount) : "बजट स्वीकृति के बाद"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <a
                        href={donorHref(area.slug)}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#176447] px-3 text-sm font-black text-white transition hover:bg-[#12345A]"
                      >
                        दान करें
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(campaignShareText(area))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${area.hindi} WhatsApp पर साझा करें`}
                        title="WhatsApp पर साझा करें"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#DCE5EC] bg-white text-lg text-[#176447] transition hover:bg-[#EAF5EF]"
                      >
                        <FaWhatsapp aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyCampaign(area)}
                        aria-label={`${area.hindi} का लिंक कॉपी करें`}
                        title={copiedSlug === area.slug ? "कॉपी हो गया" : "लिंक कॉपी करें"}
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition ${
                          copiedSlug === area.slug
                            ? "border-[#176447] bg-[#EAF5EF] text-[#176447]"
                            : "border-[#DCE5EC] bg-white text-[#52616D] hover:bg-[#F4F7FA]"
                        }`}
                      >
                        <FaShareAlt aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </MotionArticle>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#12345A] px-5 py-16 text-white md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#F7C66B]">पारदर्शिता · Transparency</p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight md:text-4xl">हर रुपया रिकॉर्ड में, हर अपडेट जाँच के बाद</h2>
            <p className="mt-4 leading-7 text-white/75">
              संस्था की ज़िम्मेदारी सिर्फ़ सहयोग लेना नहीं — उसका दर्ज होना, स्वीकृत उपयोग, लाभार्थी और परिणाम दिखाना है।
              इसलिए प्रगति के आँकड़े केवल पुष्टि किए गए भुगतान से बनते हैं और व्यक्तिगत जानकारी कभी सार्वजनिक नहीं होती।
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ["दान रजिस्टर", "हर प्रविष्टि, रसीद क्रमांक सहित"],
                ["व्यय रजिस्टर", "मद-वार खर्च और बिल"],
                ["लाभार्थी रजिस्टर", "नाम गोपनीय, संख्या सार्वजनिक"],
                ["उपयोग रिपोर्ट", "अवधि समाप्ति पर प्रकाशित"],
              ].map(([heading, detail]) => (
                <div key={heading} className="rounded-2xl border border-white/15 bg-white/5 p-4">
                  <p className="text-sm font-black text-[#F7C66B]">{heading}</p>
                  <p className="mt-1 text-xs leading-5 text-white/70">{detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-7 text-[#12345A] md:p-9">
            <h3 className="font-serif text-xl font-bold">दस्तावेज़ एवं नीतियाँ</h3>
            <ul className="mt-4 space-y-3 text-sm font-semibold">
              {[
                ["/RegistrationDetails", "पंजीकरण, 12A, 80G (provisional), CSR-1, NITI Aayog"],
                ["/DevelopmentImpact", "प्रभाव एवं पारदर्शिता रिपोर्ट"],
                ["/DonationRefundPolicy", "दान एवं रिफ़ंड नीति"],
                ["/PrivacyPolicy", "गोपनीयता नीति"],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="group flex items-start gap-3 leading-6 text-[#40515E] transition hover:text-[#176447]">
                    <FaFileAlt className="mt-1 shrink-0 text-[#176447]" aria-hidden="true" />
                    <span className="underline decoration-[#176447]/25 underline-offset-4 group-hover:decoration-[#176447]">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-[#F4F7FA] p-4 text-xs leading-6 text-[#52616D]">
              <p className="font-black uppercase tracking-wider text-[#176447]">जरूरी बात</p>
              <p className="mt-2">
                नकद दान स्वीकार नहीं किया जाता। विदेशी अंशदान FCRA पंजीकरण/अनुमति के बिना स्वीकार नहीं किया जाता। रसीद
                पर 12A/80G की लागू स्थिति स्पष्ट अंकित होती है।
              </p>
            </div>
            <Link
              to="/Contact"
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#176447] px-6 font-black text-white transition hover:bg-[#12345A]"
            >
              संस्था से बात करें <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 md:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="सामान्य प्रश्न · FAQ" title="आपके मन के सवाल" intro="दान, रसीद और 80G से जुड़े सीधे उत्तर।" />
          <div className="mt-8 divide-y divide-[#E1E9EF] overflow-hidden rounded-3xl border border-[#E1E9EF]">
            {faqs.map(([question, answer], index) => (
              <div key={question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-black text-[#12345A] transition hover:bg-[#F8FAFC] md:text-base"
                >
                  {question}
                  <span className={`shrink-0 text-lg leading-none text-[#176447] transition-transform ${openFaq === index ? "rotate-45" : ""}`} aria-hidden="true">
                    ✚
                  </span>
                </button>
                {openFaq === index && <p className="px-5 pb-5 text-sm leading-7 text-[#52616D]">{answer}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-[#176447] via-[#12503A] to-[#12345A] px-5 py-16 text-center text-white md:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-serif text-3xl font-bold leading-tight md:text-4xl">एक बच्चे की पढ़ाई आपसे शुरू हो सकती है</h2>
          <p className="font-hindi mt-3 text-lg font-bold text-[#F7C66B]">जो आज देंगे, वह किसी के कल में बदलेगा</p>
          <p className="mt-4 leading-7 text-white/80">
            ₹500 — एक बच्चे की किताबें और कॉपियाँ। ₹1000 — एक महीने की अतिरिक्त कक्षा। ₹2500 — तीन बच्चों का तीन महीने का
            सहयोग। राशि आपकी सामर्थ्य पर — पारदर्शिता हमारी ज़िम्मेदारी।
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={donorHref("education-dadar-pilot", 500)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F7A814] px-7 font-black text-[#12345A] transition hover:bg-[#ffd078]"
            >
              ₹500 से सहयोग करें <FaArrowRight aria-hidden="true" />
            </a>
            <a
              href={donorHref("education-dadar-pilot", 2500)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-white/70 px-7 font-black text-white transition hover:bg-white hover:text-[#12345A]"
            >
              ₹2500 से सहयोग करें
            </a>
            <Link
              to="/Volunteer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-7 font-black text-white/90 transition hover:bg-white/10"
            >
              स्वयंसेवक बनें
            </Link>
          </div>
          <p className="mt-5 text-xs leading-5 text-white/60">
            सभी योगदान स्वैच्छिक हैं। रसीद के लिए भुगतान के बाद विवरण अवश्य भरें — दान, अभियान और रजिस्टर एक साथ जुड़ते हैं।
          </p>
        </div>
      </section>

      <section className="bg-[#F8FAFC] px-5 py-14">
        <div className="mx-auto max-w-5xl">
          <details className="group rounded-3xl border border-[#E1E9EF] bg-white p-6 shadow-sm md:p-8">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
              <span>
                <span className="block text-xs font-black uppercase tracking-[0.2em] text-[#176447]">
                  विस्तृत जानकारी · For partners &amp; CSR teams
                </span>
                <span className="mt-2 block font-serif text-xl font-bold text-[#12345A] md:text-2xl">
                  योजना, बजट अनुशासन एवं जवाबदेही
                </span>
              </span>
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EAF5EF] text-[#176447] transition group-open:rotate-45"
                aria-hidden="true"
              >
                ✚
              </span>
            </summary>

            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[#12345A]">परियोजना प्रस्ताव में क्या रहेगा</h3>
                <ol className="mt-3 space-y-2 text-sm leading-6 text-[#52616D]">
                  {proposalDossier.map((item, index) => (
                    <li key={item} className="flex gap-3">
                      <span className="font-black tabular-nums text-[#176447]">{String(index + 1).padStart(2, "0")}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[#12345A]">अभियान सक्रिय करने से पहले की जाँच</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-[#52616D]">
                  {readiness.map((item, index) => (
                    <li key={item} className="flex gap-3">
                      <FaCheckCircle className="mt-1 shrink-0 text-[#176447]" aria-hidden="true" />
                      <span>
                        <span className="font-black text-[#12345A]">{index + 1}. </span>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-2">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#12345A]">पहले 90 दिन</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {roadmap.map(([heading, detail]) => (
                    <div key={heading} className="rounded-2xl bg-[#F4F7FA] p-4">
                      <p className="text-xs font-black text-[#176447]">{heading}</p>
                      <p className="mt-1 text-xs leading-5 text-[#52616D]">{detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
