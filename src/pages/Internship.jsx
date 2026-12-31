import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaArrowRight, FaBriefcase, FaCertificate, FaCheckCircle, FaChevronDown, FaClipboardList,
  FaExclamationTriangle, FaGlobe, FaHandsHelping, FaRegClock, FaRupeeSign, FaShieldAlt,
  FaLock, FaTimes, FaUserGraduate, FaRegFilePdf,
} from "react-icons/fa";
import InternshipForm from "../components/InternshipForm";
import OptimizedImage from "../components/OptimizedImage";
import FormsHubLinks from "../components/FormsHubLinks";

const PROGRAMMES = [
  { code: "internship", hi: "इंटर्नशिप", en: "Internship", when: "15 दिन – 6 माह", text: "विद्यार्थियों के लिए निर्देशित शैक्षणिक-व्यावहारिक अनुभव, मार्गदर्शक के साथ।", out: "Completion Certificate" },
  { code: "volunteering", hi: "स्वयंसेवा", en: "Volunteering", when: "1 दिन से निरंतर", text: "समय और कौशल का स्वैच्छिक योगदान — एक दिन के अभियान से लगातार सहयोग तक।", out: "Participation / Duration Confirmation" },
  { code: "fellowship", hi: "परियोजना फेलोशिप", en: "Project Fellowship", when: "परियोजना-आधारित", text: "किसी निर्धारित परियोजना पर जिम्मेदारी और अपेक्षित परिणाम के साथ कार्य।", out: "Experience Certificate" },
  { code: "research", hi: "शोध सहयोग", en: "Research", when: "शोध-योजना अनुसार", text: "अध्ययन, सर्वेक्षण, दस्तावेज़ीकरण और रिपोर्ट — संस्था के कार्यक्षेत्र पर आधारित।", out: "Research Acknowledgement" },
];

const DEPARTMENTS = [
  { code: "rural_dev", hi: "ग्रामीण एवं सामुदायिक विकास", en: "Rural & Community Development", work: ["ग्रामीण समस्याओं का अध्ययन", "पंचायत एवं समुदाय से संवाद", "आजीविका सर्वेक्षण"] },
  { code: "women_child", hi: "महिला एवं बाल विकास", en: "Women & Child Development", work: ["महिला सशक्तिकरण पर सामग्री", "पोषण एवं बाल कल्याण जागरूकता", "योजनाओं का शोध"] },
  { code: "agri_livestock", hi: "कृषि, पशुपालन एवं आजीविका", en: "Agriculture, Animal Husbandry & Livelihoods", work: ["जैविक खेती पर जागरूकता", "पशुपालन एवं गौ संरक्षण सहयोग", "स्वरोजगार विकल्प"] },
  { code: "education_skill", hi: "शिक्षा, प्रशिक्षण एवं कौशल", en: "Education, Training & Skill Development", work: ["कक्षा एवं शिक्षण सत्रों में सहयोग", "डिजिटल साक्षरता गतिविधि", "कौशल प्रशिक्षण सामग्री"] },
  { code: "health_nutrition", hi: "स्वास्थ्य, पोषण एवं जागरूकता", en: "Health, Nutrition & Awareness", work: ["स्वास्थ्य जागरूकता सामग्री", "कुपोषण, एड्स एवं कैंसर जागरूकता", "स्वास्थ्य सर्वेक्षण"] },
  { code: "environment", hi: "पर्यावरण, वन एवं जैव विविधता", en: "Environment, Forestry & Biodiversity", work: ["वृक्षारोपण अभियान", "जैव विविधता दस्तावेज़ीकरण", "पर्यावरण जागरूकता"] },
  { code: "renewable_energy", hi: "नवीकरणीय ऊर्जा एवं स्थिरता", en: "Renewable Energy & Sustainability", work: ["प्राकृतिक ऊर्जा पर जागरूकता", "सौर एवं बायो-ऊर्जा जानकारी", "स्थिरता रिपोर्ट"] },
  { code: "govt_schemes", hi: "सरकारी योजनाएँ एवं नीति", en: "Government Schemes & Public Policy", work: ["योजनाओं का शोध", "पात्रता एवं आवेदन जानकारी", "जन-जागरूकता सामग्री"] },
  { code: "social_justice", hi: "सामाजिक न्याय एवं समावेशन", en: "Social Justice & Inclusion", work: ["दिव्यांगजन एवं वंचित समुदाय", "अधिकार-आधारित जानकारी", "समावेशन सर्वेक्षण"] },
  { code: "entrepreneurship", hi: "उद्यमिता एवं सामाजिक उद्यम", en: "Entrepreneurship & Social Enterprise", work: ["स्वरोजगार मॉडल पर शोध", "वित्तीय साक्षरता सामग्री", "MSME एवं बाज़ार जानकारी"] },
  { code: "research_me", hi: "शोध, अनुश्रवण एवं मूल्यांकन", en: "Research, Monitoring & Evaluation", work: ["सर्वेक्षण एवं डेटा संग्रह", "प्रभाव मूल्यांकन", "रिपोर्ट लेखन"] },
  { code: "media_digital", hi: "मीडिया, संचार एवं डिजिटल", en: "Media, Communication & Digital Technology", work: ["वेबसाइट एवं सोशल मीडिया", "ग्राफिक्स एवं वीडियो", "तकनीकी सहयोग"] },
  { code: "ngo_management", hi: "संस्था प्रबंधन, HR एवं प्रशासन", en: "NGO Management, HR & Administration", work: ["अभिलेख एवं पत्राचार", "MIS एवं डेटा प्रबंधन", "समन्वय एवं आयोजन"] },
  { code: "culture_ethics", hi: "संस्कृति, नैतिकता एवं राष्ट्रीय जागरूकता", en: "Culture, Ethics & National Awareness", work: ["नैतिक मूल्य कार्यक्रम", "सांस्कृतिक एवं राष्ट्रीय जागरूकता", "सामग्री तैयारी"] },
];

const AT_A_GLANCE = [
  { icon: <FaRegClock />, label: "अवधि · Duration", value: "15 दिन – 6 माह", note: "न्यूनतम 15 दिन; वास्तविक अवधि Offer Letter में" },
  { icon: <FaGlobe />, label: "स्थान · Location", value: "पूरे भारत से", note: "Online · आपके जिले में फील्डवर्क · संस्था कार्यालय · Hybrid" },
  { icon: <FaRupeeSign />, label: "शुल्क · Fee", value: "₹0 — पूर्णतः निःशुल्क", note: "आवेदन, चयन या प्रमाण-पत्र का कोई शुल्क नहीं" },
  { icon: <FaCertificate />, label: "प्रमाण-पत्र · Certificate", value: "पूर्णता पर", note: "वास्तविक कार्य और मूल्यांकन के आधार पर" },
];

const DURATIONS = [
  { hi: "15 दिन", en: "Short-term", use: "छोटा असाइनमेंट" },
  { hi: "30 दिन", en: "Standard", use: "सामान्य विद्यार्थी" },
  { hi: "45–60 दिन", en: "Extended", use: "व्यावहारिक कार्य" },
  { hi: "3 माह", en: "Advanced", use: "परियोजना-आधारित" },
  { hi: "6 माह", en: "Long-term", use: "गहन शोध एवं परियोजना" },
];

const MODES = [
  { icon: <FaGlobe />, hi: "Online / Remote", text: "देश के किसी भी राज्य, जिले या गाँव से — शोध, सामग्री, डेटा और दस्तावेज़ीकरण।" },
  { icon: <FaHandsHelping />, hi: "Field / Local", text: "आपके अपने गाँव, शहर या जिले में फील्डवर्क — संस्था की पूर्व स्वीकृति और दिशा-निर्देशों के अनुसार।" },
  { icon: <FaBriefcase />, hi: "On-site / Office", text: "संस्था के कार्यालय या किसी परियोजना स्थल पर — आवश्यकता और आपसी सहमति से, यात्रा अपने खर्च पर।" },
  { icon: <FaShieldAlt />, hi: "Hybrid", text: "ऑनलाइन कार्य और निर्धारित फील्ड विजिट या ऑन-साइट कार्य दोनों।" },
];

const BACKGROUNDS = [
  ["10वीं / 12वीं", "सीमित स्वयंसेवी असाइनमेंट"],
  ["BA / MA", "सामाजिक विज्ञान, शोध"],
  ["BSW / MSW", "सामुदायिक विकास"],
  ["MBA / ग्रामीण विकास", "परियोजना प्रबंधन"],
  ["BBA / B.Com / M.Com", "प्रबंधन, लेखा"],
  ["BCA / MCA / B.Tech", "IT, वेबसाइट, सॉफ़्टवेयर"],
  ["कृषि / बागवानी", "कृषि, नर्सरी"],
  ["Law / LLB", "विधिक शोध"],
  ["Journalism / Mass Comm.", "मीडिया, संचार"],
  ["B.Ed / D.El.Ed", "शिक्षा"],
  ["Nursing / Public Health", "स्वास्थ्य जागरूकता"],
  ["PhD / शोधार्थी", "शोध परियोजनाएँ"],
];

const WHY = [
  { icon: <FaHandsHelping />, title: "असली ज़मीनी काम", en: "Real grassroots work", text: "शिक्षा, महिला-बाल विकास, कृषि, पर्यावरण और आजीविका के चालू कार्यक्रमों में वास्तविक जिम्मेदारी।" },
  { icon: <FaUserGraduate />, title: "मार्गदर्शन", en: "Supervision", text: "नामित मार्गदर्शक, साप्ताहिक प्रगति और काम पर सीधा फीडबैक।" },
  { icon: <FaClipboardList />, title: "सीखने का ढाँचा", en: "Structured learning", text: "कार्य-निर्देश, प्रगति-अभिलेख और अंतिम रिपोर्ट/प्रस्तुति — अनुभव प्रमाणित रहता है।" },
  { icon: <FaShieldAlt />, title: "सुरक्षित वातावरण", en: "Safe environment", text: "बाल एवं समुदाय सुरक्षा, गोपनीयता और शिकायत-प्रक्रिया लिखित नीति के अंतर्गत।" },
];

const STEPS = [
  { title: "आवेदन", en: "Application", text: "ऑनलाइन फॉर्म भरें और CV अपलोड करें।" },
  { title: "प्रारंभिक समीक्षा", en: "Screening", text: "योग्यता, रुचि, उपलब्धता और संस्था की आवश्यकता के अनुसार आवेदन की समीक्षा।" },
  { title: "बातचीत / कार्य-नमूना", en: "Conversation", text: "आवश्यकता होने पर साक्षात्कार, अतिरिक्त जानकारी या कार्य-नमूना।" },
  { title: "Offer / Joining Letter", en: "Written offer", text: "अवधि, माध्यम, कार्यक्षेत्र, मार्गदर्शक और शर्तें लिखित रूप में।" },
  { title: "कार्य और साप्ताहिक प्रगति", en: "Work", text: "निर्धारित समय-सीमा, उपस्थिति और reporting के साथ काम; प्रगति दर्ज होगी।" },
  { title: "प्रमाण-पत्र", en: "Completion", text: "अवधि, कार्य/रिपोर्ट और संतोषजनक मूल्यांकन पर प्रमाण-पत्र।" },
];

const GETS = [
  "असली परियोजनाओं पर काम और जिम्मेदारी",
  "नामित मार्गदर्शक से नियमित फीडबैक",
  "साप्ताहिक प्रगति का अभिलेख",
  "पूर्णता पर Internship प्रमाण-पत्र (शर्तों के अधीन)",
];

const EXPECTS = [
  "निर्धारित उपस्थिति, समय-सीमा और कार्य-निर्देश का पालन",
  "साप्ताहिक प्रगति और आवश्यक कार्य-अभिलेख",
  "अंतिम रिपोर्ट या प्रस्तुति",
  "आचरण, गोपनीयता और सुरक्षा नीति का पालन",
];

const ELIGIBILITY = [
  "मान्यता प्राप्त स्कूल, कॉलेज, विश्वविद्यालय या प्रशिक्षण संस्थान के विद्यार्थी आवेदन कर सकते हैं; उपयुक्त मामलों में अन्य आवेदक भी।",
  "चयन योग्यता, रुचि, उपलब्धता, कार्य-क्षेत्र और संस्था की आवश्यकताओं पर निर्भर होगा।",
  "नाबालिग आवेदक के लिए अभिभावक की लिखित सहमति और विशेष सुरक्षा व्यवस्था आवश्यक होगी।",
  "Foundation अतिरिक्त जानकारी, साक्षात्कार या विश्वविद्यालय का परिचय-पत्र/NOC मांग सकता है।",
];

const DOCUMENTS = [
  { label: "Resume / CV", note: "अनिवार्य · PDF, DOC या DOCX · अधिकतम 5 MB" },
  { label: "कॉलेज / विश्वविद्यालय का NOC या अनुशंसा-पत्र", note: "केवल यदि आपके संस्थान का नियम हो" },
  { label: "प्रोफ़ाइल फोटो", note: "वैकल्पिक · चयन के बाद आवश्यकता होने पर" },
  { label: "आधार / PAN की कॉपी", note: "कभी न भेजें — प्रारंभिक आवेदन या जॉइनिंग में आवश्यक नहीं" },
  { label: "पहचान-पत्र (केवल चयन के बाद)", note: "जॉइनिंग के समय सत्यापन के लिए दिखाना — इनमें से कोई एक: मतदाता पहचान-पत्र, ड्राइविंग लाइसेंस, पासपोर्ट या आधार। कॉपी नहीं ली जाती; आधार हो तो केवल अंतिम 4 अंक दर्ज होते हैं" },
];

const KIT = [
  {
    hi: "इंटर्न पहचान-पत्र",
    en: "Digital Internship ID Card",
    when: "चयन के बाद",
    icon: FaUserGraduate,
    text: "फोटो, नाम, इंटर्न आईडी (SSF-INT-…), कार्यक्रम, माध्यम और वैधता अवधि। कार्ड पर स्पष्ट लिखा रहता है कि व्यक्ति प्रशिक्षु है — कर्मचारी या अधिकृत प्रतिनिधि नहीं।",
  },
  {
    hi: "चयन पत्र",
    en: "Selection / Appointment Letter",
    when: "कार्य शुरू होने से पहले",
    icon: FaBriefcase,
    text: "विभाग, माध्यम, अवधि, मार्गदर्शक, साप्ताहिक समय और शर्तें — सब लिखित। यही पत्र कॉलेज/विश्वविद्यालय को दिखाया जा सकता है।",
  },
  {
    hi: "कार्य आवंटन",
    en: "Work Assignment",
    when: "जॉइनिंग के साथ",
    icon: FaClipboardList,
    text: "कौन-सा काम, किस परिणाम के साथ, किस समय-सीमा में — तालिका में स्पष्ट। साथ में रिपोर्टिंग, समीक्षा तिथियाँ और दोनों पक्षों की स्वीकृति।",
  },
  {
    hi: "पूर्णता प्रमाण-पत्र",
    en: "Completion Certificate",
    when: "सफल समापन पर",
    icon: FaCertificate,
    text: "अवधि पूरी होने, रिपोर्ट जमा होने और संतोषजनक मूल्यांकन के बाद — इंटर्न आईडी और प्रमाण-पत्र क्रमांक सहित।",
  },
];

const FAQS = [
  { q: "क्या internship के लिए कोई शुल्क लगता है?", a: "नहीं। स्वास्तिक सृजन फाउंडेशन समिति पूर्णतः निःशुल्क Internship देता है — आवेदन, चयन, प्रशिक्षण, पहचान-पत्र या प्रमाण-पत्र किसी भी चरण पर कोई शुल्क, दान, security deposit या caution money नहीं ली जाती। इससे अलग, अगर कोई अपनी इच्छा से संस्था के सामाजिक कार्यों को सहयोग देना चाहे तो /Donate पर स्वेच्छा से दे सकता है — वह शुल्क नहीं है, चयन या प्रमाण-पत्र पर उसका कोई असर नहीं पड़ता।" },
  { q: "क्या stipend या वेतन मिलता है?", a: "नहीं, Internship अवैतनिक है। कोई stipend, वेतन, मानदेय या भत्ता देय नहीं है। यात्रा, भोजन, आवास, इंटरनेट और अन्य खर्च Intern स्वयं वहन करता है।" },
  { q: "अवधि कितनी होती है?", a: "अवधि सामान्यतः 4–8 सप्ताह होती है। वास्तविक अवधि चयन के बाद Offer Letter में लिखी जाती है; बदलाव केवल Foundation की लिखित स्वीकृति से।" },
  { q: "ऑनलाइन जॉइनिंग में पहचान कौन देखेगा, और प्रमाण क्या रहेगा?", a: "संस्था का अधिकृत सत्यापनकर्ता (Programme Coordinator / HR) वीडियो कॉल पर मूल पहचान-पत्र देखकर नाम, फोटो और आयु मिलाता है। कॉपी या स्क्रीनशॉट नहीं लिया जाता; एक सत्यापन पर्ची भरकर उसमें सिर्फ पहचान-पत्र का प्रकार और अंतिम 4 अंक दर्ज होते हैं। उस पर आवेदक और सत्यापनकर्ता दोनों के हस्ताक्षर होते हैं और सत्यापन क्रमांक (SSF/VER/…) आपके ईमेल/WhatsApp पर भेजा जाता है — यही आपका प्रमाण है, और IMS में आवेदन के साथ जुड़ जाता है।" },
  { q: "क्या आवेदन के समय आधार या पहचान-पत्र देना होगा?", a: "नहीं। शुरुआती आवेदन में किसी सरकारी पहचान-पत्र की आवश्यकता नहीं; आधार या PAN की कॉपी कभी न भेजें। चयन के बाद जॉइनिंग के समय केवल देखकर सत्यापन होता है — मतदाता पहचान-पत्र, ड्राइविंग लाइसेंस, पासपोर्ट या आधार, इनमें से कोई एक। कॉपी संस्था अपने पास नहीं रखती; आधार दिखाने पर केवल अंतिम 4 अंक दर्ज होते हैं, और आधार न देना आवेदन के लिए बाधा नहीं है — कोई अन्य पहचान-पत्र पर्याप्त है।" },
  { q: "क्या घर से (online) internship संभव है?", a: "हाँ। भारत के किसी भी राज्य से Online काम किया जा सकता है। कार्य की प्रकृति के अनुसार फील्डवर्क (आपके जिले में), ऑन-साइट या Hybrid व्यवस्था भी दी जा सकती है। कार्य-समय, स्थान और reporting joining से पहले लिखित रूप में बताई जाती है।" },
  { q: "प्रमाण-पत्र कब मिलता है?", a: "अवधि पूरी होने, आवश्यक कार्य/रिपोर्ट जमा होने और संतोषजनक मूल्यांकन के बाद Completion Certificate जारी होता है। यह नौकरी, वेतन या शैक्षणिक क्रेडिट की गारंटी नहीं है।" },
  { q: "क्या कॉलेज/विश्वविद्यालय के लिए फॉर्मेट मिल सकता है?", a: "University-specific format या आवश्यक दस्तावेज़ पहले उपलब्ध कराना Intern की जिम्मेदारी है। संस्था Offer Letter और Completion Certificate जारी करती है; अंतिम स्वीकृति संबंधित विश्वविद्यालय की होती है।" },
  { q: "क्या नाबालिग आवेदन कर सकते हैं?", a: "18 वर्ष से कम आयु के आवेदक के लिए अभिभावक की लिखित सहमति और उपयुक्त सुरक्षा व्यवस्था आवश्यक है; उपयुक्त व्यवस्था न होने पर आवेदन स्वीकार नहीं किया जा सकता।" },
  { q: "क्या internship के बाद नौकरी मिलेगी?", a: "नहीं। यह अवैतनिक शैक्षणिक/स्वयंसेवी अनुभव है, नियुक्ति नहीं। इससे नियोक्ता-कर्मचारी संबंध या सेवा-अनुबंध उत्पन्न नहीं होता।" },
  { q: "क्या किसी भी विषय का विद्यार्थी आवेदन कर सकता है?", a: "हाँ। संस्था में 14 कार्य-विभाग हैं और आवेदन किसी भी विषय के विद्यार्थी, स्नातक, फ्रेशर या युवा कर सकते हैं। विभाग योग्यता, रुचि, कौशल और उपलब्ध कार्य के अनुसार तय होता है।" },
  { q: "अधिकतम और न्यूनतम अवधि क्या है?", a: "इंटर्नशिप सामान्यतः 15 दिन से 6 माह तक होती है। वास्तविक अवधि Offer Letter में लिखी जाती है; विशेष शोध या परियोजना में अधिक अवधि अलग लिखित स्वीकृति पर। स्वयंसेवा एक दिन से निरंतर सहयोग तक हो सकती है।" },
  { q: "क्या मुझे संस्था के कार्यालय आना होगा?", a: "नहीं। संस्था का कार्यक्षेत्र सम्पूर्ण भारत है और अधिकांश कार्य आपके अपने स्थान से हो सकता है। फील्डवर्क आपके जिले में संस्था की सहमति से; कार्यालय या परियोजना स्थल पर काम केवल आवश्यकता और आपसी सहमति पर। कोई यात्रा अनिवार्य नहीं।" },
  { q: "क्या साल में कभी भी आवेदन किया जा सकता है?", a: "हाँ, आवेदन लगातार स्वीकार किए जाते हैं। चयन उपलब्ध विभाग, कार्य और मार्गदर्शक की उपलब्धता पर निर्भर करता है।" },
  { q: "कौन-कौन से प्रमाण-पत्र मिल सकते हैं?", a: "पूर्णता और संतोषजनक मूल्यांकन पर Completion Certificate; बीच में छोड़ने पर आवश्यकता अनुसार Participation/Duration Confirmation; अच्छे प्रदर्शन पर Recommendation Letter विचाराधीन। कोई भी प्रमाण-पत्र नौकरी या वेतन की गारंटी नहीं है।" },
  { q: "चयन के बाद मुझे कौन-कौन से दस्तावेज़ मिलेंगे?", a: "चार दस्तावेज़: (1) इंटर्न पहचान-पत्र (Digital Internship ID Card) — चयन के बाद, इंटर्न आईडी के साथ; (2) चयन पत्र (Selection Letter) — कार्य शुरू होने से पहले; (3) कार्य आवंटन (Work Assignment) — जॉइनिंग के साथ, जिसमें काम, परिणाम, समय-सीमा और मार्गदर्शक लिखे होते हैं; (4) पूर्णता प्रमाण-पत्र (Completion Certificate) — सफल समापन पर। सभी दस्तावेज़ों के नमूने पेज पर 'जॉइनिंग किट' में देखे जा सकते हैं।" },
  { q: "इंटर्न पहचान-पत्र का क्रमांक कैसे बनता है, और उसका अभिलेख कहाँ रहता है?", a: "इंटर्न आईडी SSF-INT-वर्ष-क्रम के रूप में जारी होती है (जैसे SSF-INT-2027-0001)। आवेदन, फोटो, चयन, कार्य आवंटन और प्रमाण-पत्र — सब उसी एक इंटर्न रिकॉर्ड में संस्था के डिजिटल कार्यालय (IMS) में जुड़े रहते हैं, और इंटर्न अपना कार्ड/पत्र अपने पोर्टल से डाउनलोड कर सकता है।" },
  { q: "क्या इंटर्न आईडी कार्ड से कर्मचारी जैसा अधिकार मिलता है?", a: "नहीं। यह केवल पहचान के लिए है — नौकरी, वेतन, संस्था की ओर से हस्ताक्षर या प्रतिनिधित्व का अधिकार नहीं देता, और कार्यकाल समाप्त होते ही स्वतः अमान्य हो जाता है। कार्ड पर यह बात स्पष्ट लिखी होती है ताकि किसी को भ्रम न हो।" },
  { q: "कोई पैसे मांगे तो क्या करें?", a: "SSF किसी व्यक्तिगत बैंक खाते, UPI, QR कोड या Paytm/PhonePe/Google Pay पर शुल्क या दान नहीं मांगता। ऐसी मांग अनधिकृत है — swastiksrijanfoundation@gmail.com पर सूचित करें और साइबर क्राइम हेल्पलाइन 1930 या स्थानीय पुलिस में शिकायत करें। स्वैच्छिक सहयोग भी केवल आधिकारिक माध्यम से — वेबसाइट का /Donate पेज (Razorpay/UPI) या संस्था का लिखित बैंक विवरण; किसी व्यक्तिगत खाते या नंबर पर कुछ न भेजें।" },
];

const NAV = [
  { id: "overview", label: "एक नज़र में" },
  { id: "programmes", label: "कार्यक्रम" },
  { id: "departments", label: "विभाग" },
  { id: "duration", label: "अवधि व माध्यम" },
  { id: "process", label: "प्रक्रिया" },
  { id: "how-to-apply", label: "आवेदन कैसे करें" },
  { id: "kit", label: "जॉइनिंग किट" },
  { id: "eligibility", label: "पात्रता" },
  { id: "policy", label: "नीति" },
  { id: "faq", label: "सामान्य प्रश्न" },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const bulletList = "list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-zinc-700 md:text-base";

function jumpTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function SectionHead({ eyebrow, title, hindi, lede }) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-black uppercase tracking-[.18em] text-[#176447] md:text-[13px]">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[2rem] font-black leading-tight text-[#12345A] md:text-[2.75rem]">
        {title}
        {hindi && <span className="text-[#12345A]/75"> · {hindi}</span>}
      </h2>
      {lede && <p className="mt-3 text-base leading-relaxed text-zinc-700 md:text-lg">{lede}</p>}
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false, highlight = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <article className={`overflow-hidden rounded-2xl border bg-white ${highlight ? "border-[#176447]/40" : "border-zinc-200"}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left md:px-6"
      >
        <h3 className="text-base font-black leading-snug text-[#12345A] md:text-lg">{title}</h3>
        <FaChevronDown className={`mt-1 shrink-0 text-xs text-[#176447] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-5 pb-5 md:px-6">{children}</div>}
    </article>
  );
}

const HERO_FACTS = [
  { icon: <FaRegClock />, label: "अवधि · Duration", value: "15 दिन – 6 माह", en: "15 days – 6 months" },
  { icon: <FaGlobe />, label: "स्थान · Location", value: "पूरे भारत से", en: "From anywhere in India" },
  { icon: <FaHandsHelping />, label: "माध्यम · Mode", value: "Online · फील्ड · Hybrid", en: "Remote, field or hybrid" },
  { icon: <FaRupeeSign />, label: "शुल्क · Fee", value: "₹0 — कोई फीस नहीं", en: "No fee at any stage" },
];

/** The programme is free; a contribution to the Foundation is a separate, optional choice. */
function SupportNote({ tone = "light", className = "" }) {
  const dark = tone === "dark";
  return (
    <div className={`${className} text-[12.5px] leading-relaxed ${dark ? "text-white/75" : "text-zinc-600"}`}>
      <p className="flex items-start gap-2">
        <FaHandsHelping className={`mt-0.5 shrink-0 ${dark ? "text-[#F7C66B]" : "text-[#176447]"}`} />
        <span>
          कोई शुल्क नहीं — और सहयोग पूर्णतः स्वैच्छिक। अगर आप अपनी इच्छा से संस्था के सामाजिक कार्यों को सहयोग देना चाहें, तो{" "}
          <a href="/Donate" className={`font-black underline underline-offset-2 ${dark ? "text-[#F7C66B]" : "text-[#176447]"}`}>
            /Donate
          </a>{" "}
          पर दे सकते हैं। इससे चयन, रैंकिंग या प्रमाण-पत्र पर कोई असर नहीं पड़ता।
        </span>
      </p>
      <p className={`mt-1 pl-6 text-[11.5px] ${dark ? "text-white/55" : "text-zinc-500"}`}>
        Free of cost. A contribution is voluntary, is never a fee, and does not influence selection, ranking or the certificate.
      </p>
    </div>
  );
}

export default function Internship() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formDefaults, setFormDefaults] = useState({ department: "", programme: "" });
  const [openFaq, setOpenFaq] = useState(0);

  const openForm = (defaults = {}) => {
    setFormDefaults({ department: "", programme: "", ...defaults });
    setIsFormOpen(true);
  };

  return (
    <div className="w-full overflow-hidden bg-[#FAF9F5] font-sans text-zinc-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className=" relative isolate overflow-hidden bg-[#0E2C4C] px-5 pt-10 pb-14 text-white sm:px-8 sm:pb-16 ssf-hero-top">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <OptimizedImage
            src="/images/real/education_girls.webp"
            alt="Students taking part in a community education programme"
            className="h-full w-full"
            objectFit="cover"
          />
          <div className="absolute inset-0 bg-[#0E2C4C]/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E2C4C] via-[#0E2C4C]/90 to-[#0E2C4C]/55" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0E2C4C] to-transparent" />
        </div>

        <div className="mx-auto grid w-full max-w-7xl items-center gap-9 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-4">
            <div className="space-y-2">
              <p className="font-display text-[13px] font-black tracking-[.2em] text-[#F7C66B] uppercase sm:text-sm">
                Swastik Srijan Foundation Samiti
              </p>
              <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-black tracking-[.18em] text-[#F7D9A0] uppercase">
                Internship · Volunteering · Fellowship · Research
              </p>
            </div>
            <h1 className="font-display text-4xl leading-[1.08] font-black sm:text-5xl xl:text-6xl ssf-hero-title">
              Learn. Lead. <span className="text-[#F7C66B]">Serve.</span>
            </h1>
            <p className="font-display text-lg font-black text-[#F7D9A0] sm:text-xl">सीखें · नेतृत्व करें · सेवा करें</p>
            <p className="max-w-xl text-[15px] leading-relaxed text-white/90 md:text-lg">
              स्वास्तिक सृजन फाउंडेशन समिति में इंटर्नशिप — असली ज़मीनी काम, मार्गदर्शन और अनुभव-प्रमाण-पत्र।
              <span className="mt-1 block text-[14px] text-white/70 md:text-[15px]">
                Gain practical experience while contributing to meaningful social change.
              </span>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {["15 दिन – 6 माह", "पूरे भारत से", "Online · फील्ड · Hybrid", "निःशुल्क — कोई फीस नहीं"].map((chip) => (
                <span key={chip} className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[13px] font-bold text-white/90">
                  {chip}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={() => openForm()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-7 py-3.5 text-base font-black text-white shadow-lg transition hover:bg-white hover:text-[#12345A]"
              >
                आवेदन करें · Apply <FaArrowRight />
              </button>
              <button
                type="button"
                onClick={() => jumpTo("policy")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white/10"
              >
                नीति पढ़ें
              </button>
              <a
                href="/forms/SSF-Internship-Application-Form.pdf"
                download
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white/20"
              >
                फॉर्म डाउनलोड (PDF)
              </a>
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="w-full rounded-3xl border border-white/15 bg-white/[0.08] p-5 shadow-2xl backdrop-blur-md sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[10.5px] font-black tracking-[.22em] text-[#F7C66B] uppercase">एक नज़र में · At a glance</p>
              <p className="text-[10.5px] font-bold text-white/50">आवेदन सतत खुले</p>
            </div>
            <ul className="mt-3 divide-y divide-white/10">
              {HERO_FACTS.map((fact) => (
                <li key={fact.label} className="flex items-start gap-3 py-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#F7C66B]">
                    {fact.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-black tracking-[.14em] text-white/55 uppercase">{fact.label}</span>
                    <span className="block text-[14.5px] leading-snug font-bold text-white">{fact.value}</span>
                    <span className="block text-[11.5px] leading-snug text-white/60">{fact.en}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#176447]/25 px-3 py-2 text-[12.5px] font-bold text-white/90">
              <FaCertificate className="shrink-0 text-[#F7C66B]" /> प्रमाण-पत्र पूर्णता पर · Certificate on completion
            </p>
            <SupportNote tone="dark" className="mt-3 border-t border-white/10 pt-3" />
          </motion.aside>
        </div>
      </section>

      <nav aria-label="Page sections" className="sticky z-30 border-y border-zinc-200 bg-white/95 backdrop-blur" style={{ top: "var(--ssf-header-h)" }}>
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className="shrink-0 rounded-full border border-zinc-200 px-4 py-2 text-[13.5px] font-bold text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <FormsHubLinks current="internship" />

      <section id="overview" className="scroll-mt-32 px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Programme overview · कार्यक्रम परिचय"
            title="कार्यक्रम क्या है, और क्या अपेक्षित है"
            lede="स्वास्तिक सृजन फाउंडेशन समिति में इंटर्नशिप एक supervised learning engagement है — आवेदन की समीक्षा उपलब्ध कार्य, मार्गदर्शक की उपलब्धता और संस्था की स्वीकृति के आधार पर होती है। आवेदन करना चयन या Internship की गारंटी नहीं है।"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AT_A_GLANCE.map((item) => (
              <div key={item.label} className="rounded-2xl border border-zinc-200 bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176447]/10 text-[#176447]">{item.icon}</span>
                <p className="mt-4 text-[10px] font-black tracking-[.18em] text-zinc-400 uppercase">{item.label}</p>
                <p className="mt-1 text-lg leading-tight font-black text-[#12345A]">{item.value}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-600">{item.note}</p>
              </div>
            ))}
          </div>

          <SupportNote className="mt-5 rounded-2xl border border-[#B89B62]/40 bg-[#FDF9F0] px-5 py-4" />

          <p className="mt-6 rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-[15px] leading-relaxed text-zinc-700">
            ऑनलाइन आवेदन में किसी कारण दिक्कत हो तो{" "}
            <a className="font-bold text-[#176447] underline" href="/forms/SSF-Internship-Application-Form.pdf" download>यही फॉर्म PDF में डाउनलोड</a>
            {" "}करके भरें और <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> या WhatsApp{" "}
            <a className="font-bold text-[#176447] underline" href="https://wa.me/919718346691" target="_blank" rel="noreferrer">+91 97183 46691</a> पर भेजें। हार्ड कॉपी संस्था के कार्यालय पर भी जमा की जा सकती है।
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {WHY.map((item) => (
              <div key={item.title} className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
                <span className="text-2xl text-[#176447]">{item.icon}</span>
                <h3 className="mt-3 text-base font-black text-[#12345A]">{item.title}</h3>
                <p className="text-[10px] font-black tracking-[.18em] text-zinc-400 uppercase">{item.en}</p>
                <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-700 md:text-base">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="programmes" className="scroll-mt-32 border-y border-zinc-200 bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Programmes · कार्यक्रम"
            title="एक मंच, चार तरह के अवसर"
            lede="ये चारों एक ही कार्यक्रम-व्यवस्था के अंतर्गत हैं, लेकिन इनकी अवधि, जिम्मेदारी और प्रमाण अलग-अलग होते हैं।"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {PROGRAMMES.map((item, i) => (
              <article key={item.en} className="flex flex-col rounded-2xl border border-zinc-200 bg-[#FCFCFB] p-5">
                <p className="text-[10px] font-black tracking-[.18em] text-zinc-400 uppercase">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-lg leading-tight font-black text-[#12345A]">{item.hi}</h3>
                <p className="text-[13px] font-bold tracking-[.09em] text-zinc-500 uppercase">{item.en}</p>
                <p className="mt-3 inline-flex w-fit rounded-full bg-[#176447]/10 px-3 py-1 text-[11px] font-black text-[#176447]">{item.when}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-zinc-700 md:text-base">{item.text}</p>
                <p className="mt-4 border-t border-zinc-100 pt-3 text-[13.5px] font-bold leading-relaxed text-[#12345A]">{item.out}</p>
                <button
                  type="button"
                  onClick={() => openForm({ programme: item.code })}
                  className="mt-3 inline-flex items-center gap-1.5 self-start text-[13.5px] font-black text-[#176447] hover:underline"
                >
                  आवेदन करें <FaArrowRight className="text-[10px]" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="departments" className="scroll-mt-32 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Departments · कार्य-विभाग"
            title="14 विभाग — हर विषय के लिए जगह"
            lede="ये विभाग संस्था के पंजीकृत उद्देश्यों 1–7 के अनुसार काम के प्रबंधन के लिए बनाए गए हैं। किसी भी विषय के विद्यार्थी या युवा आवेदन कर सकते हैं — विभाग योग्यता, रुचि और उपलब्ध कार्य के अनुसार तय होगा।"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEPARTMENTS.map((dept, i) => (
              <article key={dept.code} className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-[#176447]/40 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#12345A] text-[11px] font-black text-[#F7C66B]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[15px] leading-tight font-black text-[#12345A]">{dept.hi}</h3>
                    <p className="text-[10px] font-bold tracking-[.08em] text-zinc-400 uppercase">{dept.en}</p>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5 text-[13.5px] leading-relaxed text-zinc-700">
                  {dept.work.map((w) => (
                    <li key={w} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#176447]" />
                      {w}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openForm({ department: dept.code })}
                  className="mt-4 inline-flex items-center gap-1.5 self-start text-[13.5px] font-black text-[#176447] hover:underline"
                >
                  इस विभाग में आवेदन <FaArrowRight className="text-[10px]" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="duration" className="scroll-mt-32 border-y border-zinc-200 bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Duration & modes · अवधि व माध्यम"
            title="कितने दिन का, और कहाँ से"
            lede="इंटर्नशिप 15 दिन से 6 माह तक हो सकती है; वास्तविक अवधि चयन के बाद Offer Letter में लिखी जाती है। स्वयंसेवा एक दिन के अभियान से लेकर निरंतर सहयोग तक हो सकती है।"
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-zinc-200">
              <table className="w-full text-left text-[15px]">
                <thead className="bg-[#12345A] text-white">
                  <tr>
                    <th className="px-4 py-3 text-xs font-black tracking-[.14em] uppercase">अवधि</th>
                    <th className="px-4 py-3 text-xs font-black tracking-[.14em] uppercase">स्वरूप</th>
                    <th className="px-4 py-3 text-xs font-black tracking-[.14em] uppercase">उपयोग</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {DURATIONS.map((d) => (
                    <tr key={d.en}>
                      <td className="px-4 py-3 font-black text-[#12345A]">{d.hi}</td>
                      <td className="px-4 py-3 text-zinc-500">{d.en}</td>
                      <td className="px-4 py-3 text-zinc-600">{d.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {MODES.map((mode) => (
                <div key={mode.hi} className="rounded-2xl border border-zinc-200 bg-[#FCFCFB] p-5">
                  <span className="text-xl text-[#176447]">{mode.icon}</span>
                  <h3 className="mt-2 text-base font-black text-[#12345A]">{mode.hi}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-700">{mode.text}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-5 rounded-2xl border border-[#176447]/25 bg-[#176447]/5 px-5 py-4 text-sm leading-relaxed text-[#12345A]">
            <strong>संस्था का कार्यक्षेत्र सम्पूर्ण भारत है।</strong> किसी भी राज्य, जिले या गाँव से काम शुरू किया जा सकता है — अधिकांश कार्य ऑनलाइन, फील्डवर्क अपने क्षेत्र में संस्था की सहमति से, और कार्यालय/परियोजना स्थल पर कार्य केवल आवश्यकता तथा आपसी सहमति पर। पंजीकृत कार्यालय रीवा (मध्य प्रदेश) में है, पर कार्य देशभर में चलता है; किसी भी स्थान से आवेदन करने पर कोई स्थानीय सीमा नहीं है।
          </p>
        </div>
      </section>

      <section id="process" className="scroll-mt-32 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Process · चयन प्रक्रिया"
            title="आवेदन से प्रमाण-पत्र तक"
            lede="हर चरण की सूचना ईमेल या फोन पर दी जाती है। चयन उपलब्ध कार्य और मार्गदर्शक की उपलब्धता पर निर्भर है।"
          />
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative rounded-2xl border border-zinc-200 bg-white p-5">
                <span className="absolute -top-3 left-5 rounded-full bg-[#12345A] px-2.5 py-0.5 text-[11px] font-black text-white">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-base font-black text-[#12345A]">{step.title}</h3>
                <p className="text-[10px] font-black tracking-[.18em] text-zinc-400 uppercase">{step.en}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-zinc-700 md:text-base">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="kit" className="scroll-mt-32 border-t border-zinc-200 bg-[#FAF9F5] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Joining kit · जॉइनिंग किट"
            title="चयन के बाद हर इंटर्न को चार दस्तावेज़"
            lede="पहचान, जिम्मेदारी और प्रमाण — तीनों लिखित। ये चारों दस्तावेज़ कार्यालय (IMS) से जारी होते हैं और जारी होने के बाद ही आपके अपने लॉगिन में दिखते हैं। हर दस्तावेज़ का एक क्रमांक होता है जो आपके इंटर्न रिकॉर्ड से जुड़ा रहता है।"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {KIT.map((k, i) => {
              const Icon = k.icon;
              return (
                <article key={k.en} className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#12345A]/8 text-[#12345A]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-black text-zinc-300">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-3 text-[17px] font-black leading-snug text-[#12345A]">{k.hi}</h3>
                  <p className="text-[10px] font-black tracking-[.14em] text-zinc-400 uppercase">{k.en}</p>
                  <p className="mt-1 text-[12px] font-bold text-[#176447]">{k.when}</p>
                  <p className="mt-2 flex-1 text-[14px] leading-relaxed text-zinc-600">{k.text}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg bg-[#176447]/10 px-3 py-2 text-[12px] font-black text-[#176447]">
                    <FaLock className="h-3 w-3" /> कार्यालय से जारी होने पर लॉगिन में मिलेगा
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 rounded-2xl border border-[#176447]/25 bg-white p-5 md:grid-cols-3">
            <div>
              <p className="text-[11px] font-black tracking-[.18em] text-[#176447] uppercase">क्रमांक व्यवस्था</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-700">
                आवेदन <strong className="text-[#12345A]">SSF/APP/YY/NNNN</strong> · इंटर्न आईडी <strong className="text-[#12345A]">SSF-INT-YYYY-NNNN</strong> · चयन पत्र <strong className="text-[#12345A]">SSF-ILTR-…</strong> · कार्य आवंटन <strong className="text-[#12345A]">SSF-IASG-…</strong> · प्रमाण-पत्र <strong className="text-[#12345A]">SSF-ICERT-…</strong>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-black tracking-[.18em] text-[#176447] uppercase">डिजिटल अभिलेख</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-700">
                आवेदन, फोटो, चयन, कार्य आवंटन और प्रमाण-पत्र — सब एक ही इंटर्न रिकॉर्ड में। कार्यालय जो दस्तावेज़ जारी करता है, वही इंटर्न के लॉगिन में दिखता है और वहीं से डाउनलोड होता है; जारी न हुआ दस्तावेज़ किसी को नहीं दिखता।
              </p>
            </div>
            <div>
              <p className="text-[11px] font-black tracking-[.18em] text-[#176447] uppercase">सुरक्षा</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-700">
                कार्ड पर स्पष्ट है कि व्यक्ति <strong className="text-[#12345A]">प्रशिक्षु (Intern)</strong> है — कर्मचारी या संस्था का अधिकृत प्रतिनिधि नहीं। कार्यकाल समाप्त होते ही कार्ड स्वतः अमान्य हो जाता है।
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="benefits" className="scroll-mt-32 border-y border-zinc-200 bg-[#0E2C4C] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[11px] font-black tracking-[.22em] text-[#F7C66B] uppercase">Benefits & expectations · लाभ व अपेक्षाएँ</p>
          <h2 className="mt-3 font-display text-3xl font-black md:text-4xl">जो मिलता है, और जो निभाना होता है</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-6">
              <h3 className="flex items-center gap-2 text-lg font-black"><FaCheckCircle className="text-[#7BD6A8]" /> आपको क्या मिलेगा</h3>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-white/90">
                {GETS.map((g) => (
                  <li key={g} className="flex gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F7C66B]" />{g}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-6">
              <h3 className="flex items-center gap-2 text-lg font-black"><FaShieldAlt className="text-[#F7C66B]" /> आपसे अपेक्षित</h3>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-white/90">
                {EXPECTS.map((g) => (
                  <li key={g} className="flex gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7BD6A8]" />{g}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-white/60">विस्तृत शर्तें नीति में दी गई हैं; किसी विशेष Internship की शर्तें उसके Offer Letter में होंगी।</p>
            </div>
          </div>
        </div>
      </section>

      <section id="eligibility" className="scroll-mt-32 px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl font-black text-[#12345A] md:text-3xl">कौन आवेदन कर सकता है</h2>
            <p className="mt-2 text-[11px] font-black tracking-[.18em] text-zinc-400 uppercase">Eligibility</p>
            <ul className={bulletList + " mt-4"}>
              {ELIGIBILITY.map((e) => <li key={e}>{e}</li>)}
            </ul>
            <div className="mt-5 overflow-hidden rounded-xl border border-zinc-200">
              <table className="w-full text-left text-[13.5px]">
                <thead className="bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 font-black tracking-[.1em] uppercase">पृष्ठभूमि</th>
                    <th className="px-3 py-2 font-black tracking-[.1em] uppercase">संभावित कार्य</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {BACKGROUNDS.map(([bg, work]) => (
                    <tr key={bg}>
                      <td className="px-3 py-2 font-bold text-[#12345A]">{bg}</td>
                      <td className="px-3 py-2 text-zinc-600">{work}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl font-black text-[#12345A] md:text-3xl">दस्तावेज़</h2>
            <p className="mt-2 text-[11px] font-black tracking-[.18em] text-zinc-400 uppercase">Documents</p>
            <ul className="mt-4 divide-y divide-zinc-100">
              {DOCUMENTS.map((d) => (
                <li key={d.label} className="py-3">
                  <p className="text-sm font-black text-[#12345A]">{d.label}</p>
                  <p className="text-xs leading-relaxed text-zinc-500">{d.note}</p>
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-xl border border-[#d3e0d9] bg-[#f4f7f5] p-4">
              <p className="text-[13px] font-black uppercase tracking-[.14em] text-[#176447]">ऑनलाइन सत्यापन · Online verification</p>
              <p className="mt-2 text-[14px] leading-relaxed text-zinc-700">
                ऑनलाइन जॉइनिंग में भी पहचान सत्यापन होता है — किसी कॉपी की ज़रूरत नहीं:
              </p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-zinc-700">
                <li>संस्था का अधिकृत सत्यापनकर्ता (Programme Coordinator / HR) वीडियो कॉल पर नाम, फोटो और आयु मिलाता है।</li>
                <li>आवेदक मूल पहचान-पत्र कैमरे के सामने दिखाता है; कॉपी, स्क्रीनशॉट या फोटो नहीं ली जाती।</li>
                <li>सत्यापन पर्ची में सिर्फ प्रकार और अंतिम 4 अंक दर्ज होते हैं, साथ में सत्यापन क्रमांक <span className="font-mono">SSF/VER/YY/NNNN</span>।</li>
                <li>वही क्रमांक आपके ईमेल/WhatsApp पर भेजा जाता है और IMS में आवेदन के साथ जुड़ जाता है — यही आपका प्रमाण है।</li>
              </ol>
              <a href="/forms/SSF-Identity-Verification-Slip.pdf" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#12345A] px-4 py-2 text-[13.5px] font-black text-white hover:bg-[#0d2740]">
                सत्यापन पर्ची डाउनलोड (A5)
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="policy" className="scroll-mt-32 border-t border-zinc-200 bg-[#FAF9F5] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionHead
            eyebrow="Policy · Eligibility · Safeguarding"
            title="Internship Policy & Guidelines"
            lede="यह सार्वजनिक नीति सामान्य संस्थागत दिशानिर्देश है। किसी विशेष Internship की शर्तें उसके Offer Letter / लिखित स्वीकृति में दी जाएँगी।"
          />

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: <FaRupeeSign />, t: "निःशुल्क", s: "किसी भी चरण पर शुल्क नहीं" },
              { icon: <FaBriefcase />, t: "अवैतनिक", s: "कोई stipend, वेतन या भत्ता नहीं" },
              { icon: <FaExclamationTriangle />, t: "सतर्कता", s: "पैसे की मांग होने पर 1930 पर शिकायत" },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl border border-[#176447]/25 bg-[#176447]/5 p-4">
                <span className="text-lg text-[#176447]">{c.icon}</span>
                <p className="mt-2 text-sm font-black text-[#12345A]">{c.t}</p>
                <p className="text-xs leading-relaxed text-zinc-600">{c.s}</p>
              </div>
            ))}
            <a
              href="/Donate"
              className="group rounded-2xl border border-[#B89B62]/45 bg-[#FDF9F0] p-4 transition hover:border-[#B89B62] hover:shadow-sm"
            >
              <span className="text-lg text-[#B8860B]"><FaHandsHelping /></span>
              <p className="mt-2 text-sm font-black text-[#12345A]">स्वैच्छिक सहयोग · Voluntary</p>
              <p className="text-xs leading-relaxed text-zinc-600">
                चाहें तो संस्था के सामाजिक कार्यों को सहयोग दें — चयन से कोई संबंध नहीं{" "}
                <span className="font-black text-[#B8860B] group-hover:underline">/Donate →</span>
              </p>
            </a>
          </div>

          <div className="mt-8 space-y-3">
            <Accordion title="1. Eligibility & Selection | पात्रता" defaultOpen>
              <ul className={bulletList}>
                <li>मान्यता प्राप्त स्कूल, कॉलेज, विश्वविद्यालय या प्रशिक्षण संस्थान के विद्यार्थी तथा उपयुक्त मामलों में अन्य आवेदक आवेदन कर सकते हैं।</li>
                <li>चयन योग्यता, रुचि, उपलब्धता, कार्य-क्षेत्र और संस्था की आवश्यकताओं पर निर्भर होगा।</li>
                <li>नाबालिग आवेदक के लिए अभिभावक की लिखित सहमति और विशेष सुरक्षा व्यवस्था आवश्यक होगी; उपयुक्त व्यवस्था न होने पर आवेदन स्वीकार नहीं किया जा सकता।</li>
                <li>Foundation अतिरिक्त जानकारी, साक्षात्कार या विश्वविद्यालय का परिचय-पत्र/NOC मांग सकता है।</li>
              </ul>
            </Accordion>

            <Accordion title="2. Duration & Mode | अवधि और माध्यम">
              <ul className={bulletList}>
                <li>अवधि सामान्यतः 4–8 सप्ताह हो सकती है; वास्तविक अवधि Offer Letter में लिखी जाएगी।</li>
                <li>कार्य की प्रकृति के अनुसार Online, Offline या Hybrid व्यवस्था दी जा सकती है।</li>
                <li>कार्य-समय, स्थान, reporting और supervisor की जानकारी joining से पहले दी जाएगी।</li>
                <li>अवधि में बदलाव केवल Foundation की लिखित स्वीकृति से होगा।</li>
              </ul>
            </Accordion>

            <Accordion title="3. No Fee • Unpaid • Expenses Borne by the Intern | निःशुल्क • अवैतनिक • खर्च स्वयं" highlight>
              <ul className={bulletList}>
                <li>स्वास्तिक सृजन फाउंडेशन समिति एक गैर-लाभकारी (non-profit) संस्था है। Internship कार्यक्रम पूर्णतः निःशुल्क है — आवेदन, चयन, प्रशिक्षण, पहचान-पत्र, प्रमाण-पत्र या किसी भी अन्य चरण पर Internship के संबंध में किसी व्यक्ति से शुल्क, security deposit, caution money या किसी अन्य नाम से कोई राशि नहीं ली जाती। संस्था के सामाजिक कार्यों को स्वैच्छिक सहयोग देना इससे अलग और पूर्णतः वैकल्पिक बात है (अगला बिंदु)।</li>
                <li>Internship अवैतनिक (unpaid) है। कोई stipend, वेतन, मानदेय, allowance, यात्रा भत्ता, DA, बोनस या किसी प्रकार का आर्थिक लाभ देय नहीं है। आवेदन, चयन, joining या प्रमाण-पत्र किसी भी भुगतान का अधिकार या वादा उत्पन्न नहीं करते।</li>
                <li>यात्रा, भोजन, आवास, इंटरनेट/डेटा, मोबाइल या लैपटॉप, दस्तावेज़, छपाई, बीमा, चिकित्सा तथा अन्य सभी खर्च स्वयं Intern वहन करेगा। Foundation किसी खर्च की प्रतिपूर्ति (reimbursement), अग्रिम (advance) या भत्ता नहीं देगा; किसी भी स्थिति में Internship से Foundation पर कोई आर्थिक दायित्व नहीं बनेगा।</li>
                <li>इससे अलग, कोई भी व्यक्ति अपनी इच्छा से संस्था के सामाजिक कार्यों को सहयोग दे सकता है — केवल आधिकारिक माध्यम से: वेबसाइट का <a className="font-bold text-[#176447] underline" href="/Donate">/Donate</a> पेज (Razorpay/UPI) या संस्था का लिखित बैंक विवरण। यह सहयोग शुल्क नहीं है, Internship से जोड़ा नहीं जाता, चयन/रैंकिंग/प्रमाण-पत्र को प्रभावित नहीं करता और इससे किसी सेवा या लाभ का दावा नहीं बनता। नीति: <a className="font-bold text-[#176447] underline" href="/DonationRefundPolicy">दान एवं वापसी नीति</a>। विदेश से सहयोग भेजने से पहले संस्था की FCRA स्थिति अवश्य जाँच लें।</li>
                <li>Foundation किसी व्यक्तिगत बैंक खाते, UPI, QR कोड, Paytm/PhonePe/Google Pay या किसी अन्य माध्यम से शुल्क या दान नहीं मांगता। यदि कोई व्यक्ति SSF के नाम पर &quot;सीट पक्की करने&quot;, &quot;प्रमाण-पत्र&quot;, &quot;ID कार्ड&quot; या चयन के नाम पर पैसा मांगे तो वह अनधिकृत है — तुरंत swastiksrijanfoundation@gmail.com पर सूचित करें तथा साइबर क्राइम हेल्पलाइन 1930 या स्थानीय पुलिस में शिकायत करें। ऐसे भुगतान की Foundation कोई ज़िम्मेदारी नहीं लेती और वह वापस नहीं मिलेगा।</li>
                <li>यह एक अवैतनिक शैक्षणिक/स्वयंसेवी शिक्षण-अनुभव है, रोज़गार या नियुक्ति नहीं। इससे नियोक्ता-कर्मचारी संबंध या सेवा-अनुबंध उत्पन्न नहीं होता; वेतन, न्यूनतम मजदूरी, PF/ESI, ग्रेच्युटी, अवकाश या सेवा-लाभ का कोई दावा नहीं बनता। प्रमाण-पत्र अनुभव का प्रमाण है, भुगतान या नौकरी की गारंटी नहीं।</li>
                <li>आवेदन से पहले आवेदक को यह स्वीकार करना अनिवार्य है कि उसने ऊपर की निःशुल्क, अवैतनिक और स्वयं-खर्च शर्तें पढ़कर स्वीकार की हैं; बिना सहमति आवेदन जमा नहीं होगा और सहमति की तिथि अभिलेख में सुरक्षित रहेगी।</li>
              </ul>
            </Accordion>

            <Accordion title="4. Attendance & Assessment | उपस्थिति और मूल्यांकन">
              <ul className={bulletList}>
                <li>Intern को निर्धारित उपस्थिति, समय-सीमा, कार्य-निर्देश और reporting का पालन करना होगा।</li>
                <li>साप्ताहिक प्रगति, आवश्यक कार्य-अभिलेख और अंतिम रिपोर्ट/प्रस्तुति मांगी जा सकती है।</li>
                <li>मूल्यांकन कार्य की गुणवत्ता, अनुशासन, सहभागिता, सीखने और समय पर कार्य पूरा करने के आधार पर होगा।</li>
                <li>अनधिकृत अनुपस्थिति या लगातार कार्य न करने पर Internship रोकी या समाप्त की जा सकती है।</li>
              </ul>
            </Accordion>

            <Accordion title="5. Conduct & Authority | आचरण और अधिकार">
              <ul className={bulletList}>
                <li>Intern संस्था के कर्मचारियों, स्वयंसेवकों, समुदाय और लाभार्थियों के साथ सम्मानजनक, निष्पक्ष और भेदभाव-रहित व्यवहार करेगा।</li>
                <li>लिखित प्राधिकरण के बिना Intern Foundation का प्रतिनिधित्व, सरकारी/कॉर्पोरेट संवाद, fundraising, वादा, अनुबंध, खरीद या वित्तीय लेन-देन नहीं करेगा।</li>
                <li>लोगो, लेटरहेड, पहचान-पत्र, आधिकारिक ईमेल और सोशल मीडिया का उपयोग केवल स्वीकृत उद्देश्य के लिए होगा।</li>
                <li>उत्पीड़न, धमकी, भेदभाव, धोखाधड़ी, डेटा दुरुपयोग या असुरक्षित व्यवहार स्वीकार्य नहीं है।</li>
              </ul>
            </Accordion>

            <Accordion title="6. Confidentiality & Personal Data | गोपनीयता और व्यक्तिगत डेटा">
              <ul className={bulletList}>
                <li>आवेदन में केवल चयन/संपर्क के लिए आवश्यक जानकारी मांगी जाएगी। प्रारंभिक आवेदन के लिए Aadhaar, PAN या अन्य सरकारी ID नंबर/कॉपी आवश्यक नहीं हैं; इन्हें इस फॉर्म से न भेजें।</li>
                <li>आवेदक का नाम, संपर्क, शैक्षणिक विवरण और CV केवल आवेदन की समीक्षा, संपर्क, चयन तथा आवश्यक प्रशासनिक अभिलेख के लिए अधिकृत टीम द्वारा उपयोग किए जाएंगे। इन्हें बेचा नहीं जाएगा; अनधिकृत साझा करना निषिद्ध है।</li>
                <li>डेटा तक पहुंच सीमित रखी जाएगी। आवेदन असफल होने पर जानकारी केवल आवश्यक/उचित अवधि तक रखी जाएगी और लागू कानूनी/लेखा/विवाद संबंधी दायित्वों के अधीन सुरक्षित रूप से हटाई जा सकती है।</li>
                <li>अपने आवेदन की जानकारी/सुधार या हटाने के अनुरोध के लिए <a className="text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर लिखें। वैधानिक अधिकार और लागू कानून प्रभावी commencement के अनुसार लागू होंगे।</li>
                <li>लाभार्थियों/बच्चों की फोटो, वीडियो, कहानी, संपर्क या पहचान-संबंधी जानकारी साझा/प्रकाशित करने से पहले संस्था की अनुमति और जहां आवश्यक हो, वैध सहमति जरूरी है। Intern बिना अनुमति डेटा की कॉपी, निजी डिवाइस/क्लाउड पर संग्रह या तीसरे पक्ष को हस्तांतरण नहीं करेगा।</li>
              </ul>
            </Accordion>

            <Accordion title="7. Child & Community Safeguarding | बाल एवं समुदाय सुरक्षा">
              <ul className={bulletList}>
                <li>बच्चों या संवेदनशील समुदायों के साथ काम केवल नियुक्त supervisor के निर्देश और स्वीकृत safeguarding प्रक्रिया के अंतर्गत होगा।</li>
                <li>बच्चे के साथ अकेले/बिना निगरानी संपर्क, निजी संदेश, निजी मुलाकात, उपहार या व्यक्तिगत परिवहन की व्यवस्था निषिद्ध है, जब तक संस्था की लिखित safeguarding स्वीकृति और उचित सुरक्षा न हो।</li>
                <li>किसी भी सुरक्षा चिंता, दुर्व्यवहार या संभावित अपराध की सूचना तुरंत supervisor/नामित अधिकारी को दें; लागू कानून के तहत आवश्यक रिपोर्टिंग में सहयोग करें।</li>
                <li>POCSO सहित बाल संरक्षण संबंधी लागू कानूनों का पालन अनिवार्य है।</li>
              </ul>
            </Accordion>

            <Accordion title="8. Workplace Safety & Complaints | सुरक्षा और शिकायत">
              <ul className={bulletList}>
                <li>सभी Interns को सुरक्षित, गरिमापूर्ण और उत्पीड़न-मुक्त वातावरण का अधिकार है। प्रतिशोध, धमकी या शिकायत दबाने का प्रयास स्वीकार्य नहीं है।</li>
                <li>शिकायत/सुरक्षा चिंता लिखित रूप में <a className="text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर भेजी जा सकती है। विषय में “Internship – Confidential Complaint” लिखें। इसे संस्था का सामान्य संपर्क माध्यम समझें, वैधानिक Internal Committee का विकल्प नहीं।</li>
                <li>POSH Act, 2013 के तहत जहां कार्यस्थल पर 10 या अधिक कर्मचारी हों वहां विधि अनुसार Internal Committee गठित करना आवश्यक है। 10 से कम कर्मचारियों वाले कार्यस्थल या नियोक्ता के विरुद्ध शिकायत के लिए संबंधित जिले की Local Committee का वैधानिक मार्ग उपलब्ध है। Foundation किसी समिति के गठन का दावा तभी करता है जब उसका विधिवत लिखित गठन किया गया हो।</li>
                <li>शिकायतकर्ता संबंधित District Officer/Local Committee, पुलिस या अन्य सक्षम प्राधिकरण से सीधे भी संपर्क कर सकता है। आपात स्थिति में 112 पर संपर्क करें। गोपनीयता और निष्पक्ष प्रक्रिया का सम्मान किया जाएगा।</li>
              </ul>
            </Accordion>

            <Accordion title="9. Work Product & Public Communication | कार्य और प्रकाशन">
              <ul className={bulletList}>
                <li>Intern द्वारा तैयार सामग्री, रिपोर्ट, डिजाइन, कोड या अन्य कार्य के उपयोग/स्वामित्व की शर्तें नियुक्ति-पत्र या अलग लिखित समझौते में स्पष्ट की जाएंगी; लागू कानून के अधीन।</li>
                <li>संस्था की ओर से प्रेस वक्तव्य, पोस्ट, प्रकाशन या सार्वजनिक दावा करने से पहले लिखित स्वीकृति आवश्यक है।</li>
                <li>किसी भी प्रकाशित सामग्री में तथ्य-जांच, सहमति, गोपनीयता और संस्था के संचार मानकों का पालन होगा।</li>
              </ul>
            </Accordion>

            <Accordion title="10. Completion Certificate | प्रमाण-पत्र">
              <ul className={bulletList}>
                <li>Offer/Joining Letter चयन और शर्तें लिखित रूप में पुष्टि होने के बाद जारी होगा।</li>
                <li>Completion Certificate केवल वास्तविक अवधि पूरी करने, आवश्यक कार्य/रिपोर्ट जमा करने और संतोषजनक मूल्यांकन के बाद जारी होगा।</li>
                <li>Certificate में नाम, कार्यक्रम/क्षेत्र, अवधि और संस्था द्वारा सत्यापित विवरण होंगे; यह नौकरी, वेतन, शैक्षणिक क्रेडिट या भविष्य के चयन की गारंटी नहीं है।</li>
                <li>University-specific format/requirements पहले उपलब्ध कराना Intern की जिम्मेदारी है; अंतिम स्वीकृति संबंधित विश्वविद्यालय की होगी।</li>
              </ul>
            </Accordion>

            <Accordion title="11. Withdrawal & Termination | वापसी और समाप्ति">
              <ul className={bulletList}>
                <li>Intern उचित पूर्व सूचना देकर Internship छोड़ने का अनुरोध कर सकता है।</li>
                <li>गंभीर कदाचार, सुरक्षा जोखिम, गोपनीयता उल्लंघन, गलत जानकारी या बार-बार नियम उल्लंघन पर कारणानुसार Internship निलंबित/समाप्त की जा सकती है।</li>
                <li>समाप्ति पर पहचान-पत्र, उपकरण, दस्तावेज और संस्था की संपत्ति लौटानी होगी तथा गोपनीयता दायित्व जारी रहेगा।</li>
                <li>जहां उचित हो, Intern को अपना पक्ष रखने का अवसर दिया जाएगा।</li>
              </ul>
            </Accordion>

            <Accordion title="Applicable Laws & Institutional Compliance | लागू कानून">
              <p className="text-sm leading-relaxed text-zinc-600">
                Internship गतिविधियां, कार्यस्थल और संबंधित व्यक्तियों पर लागू सीमा तक भारत के प्रासंगिक केंद्रीय/राज्य कानूनों, विश्वविद्यालय/संस्थान के नियमों तथा Foundation की स्वीकृत नीतियों के अधीन होंगी। इनमें Protection of Children from Sexual Offences Act, 2012 (POCSO), Sexual Harassment of Women at Workplace Act, 2013 (POSH), Digital Personal Data Protection Act, 2023 तथा Digital Personal Data Protection Rules, 2025 और अन्य लागू श्रम, सुरक्षा, सूचना-प्रौद्योगिकी एवं आपराधिक कानून शामिल हो सकते हैं। POCSO Act की धारा 19 के अनुसार जिस व्यक्ति को इस अधिनियम के अपराध के घटित होने या होने की आशंका की जानकारी हो, उसे Special Juvenile Police Unit या स्थानीय पुलिस को सूचना देनी होगी; केवल संस्था के भीतर शिकायत करना इसका विकल्प नहीं है। DPDP Act/Rules का commencement चरणबद्ध है। 13 नवम्बर 2025 की अधिसूचना के अनुसार कुछ संस्थागत/परिभाषात्मक प्रावधान तत्काल, धारा 6(9) और धारा 27(1)(d) के निर्दिष्ट प्रावधान एक वर्ष बाद, तथा मुख्य डेटा-प्रसंस्करण दायित्व 18 महीने बाद (13 मई 2027) प्रभावी होने के लिए निर्धारित हैं। इसलिए सभी प्रावधानों को अभी से लागू बताना सही नहीं होगा; Foundation प्रत्येक समय पर प्रभावी प्रावधानों और अन्य लागू गोपनीयता कानूनों का पालन करेगा। अधिकृत पाठ/सूचना:
                <a className="text-[#176447] underline" href="https://www.indiacode.nic.in/bitstream/123456789/15303/1/pocso_act%2C_2012.pdf" target="_blank" rel="noreferrer"> POCSO Act</a> ·
                <a className="text-[#176447] underline" href="https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=157323&lang=1&reg=22" target="_blank" rel="noreferrer"> POSH Act guidance</a> ·
                <a className="text-[#176447] underline" href="https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf" target="_blank" rel="noreferrer"> DPDP commencement notification</a>। किसी कानून का उल्लेख उसकी प्रयोज्यता या संस्था के वैधानिक अनुपालन का स्वतः प्रमाण नहीं है। यह कार्यक्रम अवैतनिक शैक्षणिक सहभागिता है, इसलिए कर्मचारी-वेतन/सेवा-शर्तें लागू नहीं मानी जातीं; परंतु कार्यस्थल सुरक्षा, POCSO, POSH, DPDP तथा अन्य लागू कानून पूर्णतः लागू रहते हैं।
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                यह सार्वजनिक Internship Policy सामान्य संस्थागत दिशानिर्देश है; किसी विशेष Internship की शर्तें उसके Offer Letter/लिखित स्वीकृति में दी जाएंगी। कानून में बदलाव या संस्था की स्वीकृत नीति के अनुसार इसे अद्यतन किया जा सकता है। किसी भी प्रावधान का अर्थ लागू कानून के तहत प्राप्त अधिकारों को सीमित करना नहीं है।
              </p>
            </Accordion>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-zinc-500">
            <strong className="text-[#12345A]">Policy administration:</strong> Swastik Srijan Foundation Samiti · Rewa, Madhya Pradesh, India ·{" "}
            <a className="text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a>
          </p>
        </div>
      </section>

      <section id="faq" className="scroll-mt-32 border-t border-zinc-200 bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <SectionHead eyebrow="FAQ · सामान्य प्रश्न" title="आम प्रश्नों के उत्तर" lede="शुल्क, अवधि, माध्यम और प्रमाण-पत्र से जुड़े प्रश्न।" />
          <div className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200">
            {FAQS.map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  aria-expanded={openFaq === i}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-black text-[#12345A] md:text-base">{f.q}</span>
                  <FaChevronDown className={`mt-1 shrink-0 text-xs text-[#176447] transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && <p className="px-5 pb-5 text-sm leading-relaxed text-zinc-600">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-to-apply" className="scroll-mt-32 px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionHead
            eyebrow="आवेदन कैसे करें · How to apply"
            title="दो रास्ते — ऑनलाइन फॉर्म या हार्ड कॉपी"
            lede="जो ऑनलाइन भर सकते हैं, वे फॉर्म जमा करते ही अपनी भरी हुई आवेदन PDF डाउनलोड कर सकते हैं। जो ऑनलाइन नहीं भरना चाहते, वे खाली फॉर्म डाउनलोड करके हाथ से भरकर ईमेल कर सकते हैं। दोनों रास्तों से आए आवेदन एक ही संस्था रिकॉर्ड (IMS) में दर्ज होते हैं।"
          />

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#176447]/25 bg-white p-6 shadow-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#176447]/10 px-3 py-1 text-[10px] font-black tracking-[.18em] text-[#176447] uppercase">
                <FaClipboardList /> ऑनलाइन · Online
              </span>
              <h3 className="mt-3 text-xl font-black text-[#12345A]">वेबसाइट पर फॉर्म भरें</h3>
              <ol className="mt-3 space-y-2 text-[15px] leading-relaxed text-zinc-700">
                <li><strong className="text-[#12345A]">1.</strong> नीचे “आवेदन करें” दबाकर फॉर्म भरें और Submit करें।</li>
                <li><strong className="text-[#12345A]">2.</strong> सफल होते ही आपको <strong>आवेदन क्रमांक</strong> मिलेगा (जैसे SSF/APP/26/0001) — उसे संभाल कर रखें।</li>
                <li><strong className="text-[#12345A]">3.</strong> उसी स्क्रीन से <strong>“आवेदन PDF डाउनलोड करें”</strong> — आपकी भरी हुई जानकारी की PDF मिलेगी। चाहें तो प्रिंट भी कर लें।</li>
                <li><strong className="text-[#12345A]">4.</strong> वही PDF <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर ईमेल कर दें — दोबारा कुछ भरने की ज़रूरत नहीं।</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF0F6] px-3 py-1 text-[10px] font-black tracking-[.18em] text-[#12345A] uppercase">
                <FaRegFilePdf /> हार्ड कॉपी · Offline
              </span>
              <h3 className="mt-3 text-xl font-black text-[#12345A]">फॉर्म डाउनलोड करके भरें</h3>
              <ol className="mt-3 space-y-2 text-[15px] leading-relaxed text-zinc-700">
                <li><strong className="text-[#12345A]">1.</strong> <a className="font-bold text-[#176447] underline" href="/forms/SSF-Internship-Application-Form.pdf" download>खाली आवेदन फॉर्म (PDF) डाउनलोड</a> करें।</li>
                <li><strong className="text-[#12345A]">2.</strong> हाथ से भरें और हस्ताक्षर करें।</li>
                <li><strong className="text-[#12345A]">3.</strong> साफ स्कैन या फोटो <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर भेजें।</li>
                <li><strong className="text-[#12345A]">4.</strong> ईमेल के विषय (Subject) में अपना नाम और “Internship Application” लिखें, और मोबाइल नंबर अवश्य लिखें।</li>
              </ol>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border-l-4 border-[#B89B62] bg-[#FDF9F0] p-5 text-[15px] leading-relaxed text-[#3B3122]">
            <strong className="text-[#7A5C1E]">ज़रूरी:</strong> ऑनलाइन आवेदन जमा करने के बाद अपनी भरी हुई Application PDF डाउनलोड करके{" "}
            <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर ईमेल करें। ऑफलाइन आवेदन कर रहे हैं तो डाउनलोड किए गए फॉर्म को भरकर हस्ताक्षर सहित स्कैन कॉपी ईमेल करें। किसी भी चरण पर कोई शुल्क नहीं है — किसी व्यक्ति द्वारा पैसे मांगे जाने पर तुरंत सूचित करें। संस्था के सामाजिक कार्यों को सहयोग देना चाहें तो वह अलग, पूर्णतः स्वैच्छिक विकल्प है — <a className="font-bold text-[#176447] underline" href="/Donate">/Donate</a>।
          </div>
        </div>
      </section>

      <section id="apply" className="scroll-mt-32 px-5 pt-4 pb-20 sm:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] bg-[#12345A] p-8 text-white shadow-2xl md:p-12">
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-black tracking-[.22em] text-[#F7C66B] uppercase">Verified NGO internship · निःशुल्क</p>
              <h2 className="mt-3 font-display text-3xl font-black md:text-4xl">आवेदन करें · Apply for an internship</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80">
                एक फॉर्म, एक CV — बाकी प्रक्रिया ईमेल पर। आवेदन से पहले नीति की निःशुल्क और अवैतनिक शर्तें अवश्य पढ़ें। प्रश्न हों तो{" "}
                <a className="underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a> पर लिखें।
              </p>
              <SupportNote tone="dark" className="mt-4 max-w-xl" />
            </div>
            <div className="flex shrink-0 flex-col gap-3">
              <button
                type="button"
                onClick={() => openForm()}
                className="inline-flex items-center justify-center gap-3 rounded-2xl bg-[#176447] px-8 py-4 text-base font-black transition hover:bg-white hover:text-[#12345A]"
              >
                आवेदन करें <FaArrowRight />
              </button>
              <a
                href="/forms/SSF-Internship-Application-Form.pdf"
                download
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                हार्ड कॉपी फॉर्म डाउनलोड (PDF)
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 px-3 py-2.5 pr-[76px] backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => jumpTo("policy")} className="shrink-0 rounded-xl border border-zinc-300 px-3.5 py-3 text-sm font-bold text-[#12345A]">
            नीति
          </button>
          <button type="button" onClick={() => openForm()} className="flex-1 truncate rounded-xl bg-[#176447] px-4 py-3 text-sm font-black text-white">
            आवेदन करें
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-[#12345A]/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 16 }}
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            >
              <button
                onClick={() => setIsFormOpen(false)}
                aria-label="Close"
                className="sticky top-4 z-20 mr-4 ml-auto flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-lg hover:text-red-600"
              >
                <FaTimes />
              </button>
              <div className="-mt-11">
                <InternshipForm
                  onClose={() => setIsFormOpen(false)}
                  defaultRole={formDefaults.department}
                  defaultProgramme={formDefaults.programme}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <FormsHubLinks current="internship" />
    </div>
  );
}
