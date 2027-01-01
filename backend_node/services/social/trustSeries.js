// Series — भरोसा एवं पारदर्शिता (Trust & Transparency) — रोज़ एक तथ्य.
//
// Objective (नियमावली): पारदर्शिता, उत्तरदायित्व एवं वैधानिक सहयोग।
//
// Written for the reader who is deciding whether to fund a project: a CSR head,
// a foundation, an officer, a journalist. Every chapter states ONE verifiable fact
// about the Foundation — registration, Darpan, CSR-1, 12AB, the true 80G position,
// how money and decisions are recorded, where the yearly report is public — and
// stops there. No "donate now", no praise of the organisation, no numbers that are
// not already on the website. The facts mirror services/ims/orgProfileSeed.js and
// data/annualReports.js, so a correction there is a correction here.
//
// Bilingual (EN + HI).

const { CH, T } = require('./seriesEngine');

const items = [
  CH(
    T('A registered society since 2013', '2013 से पंजीकृत समिति'),
    T('Before asking anyone to trust us, here is the paper that makes us a lawful organisation.', 'किसी से भरोसा माँगने से पहले, यह वह काग़ज़ है जो हमें वैध संस्था बनाता है।'),
    [
      T('Swastik Srijan Foundation Samiti is registered under the Madhya Pradesh Societies Registration Act, 1973.', 'स्वास्तिक सृजन फाउंडेशन समिति मध्य प्रदेश सोसाइटी पंजीकरण अधिनियम, 1973 के अंतर्गत पंजीकृत है।'),
      T('Registration number 05/22/03/11448/13, dated 30 December 2013, district Rewa.', 'पंजीकरण क्रमांक 05/22/03/11448/13, दिनांक 30 दिसंबर 2013, ज़िला रीवा।'),
      T('Office: Ward No. 1, Dadar, Post Rahat, District Rewa, Madhya Pradesh 486446.', 'कार्यालय: वार्ड नं. 1, ददर, पोस्ट राहत, ज़िला रीवा, मध्य प्रदेश 486446।'),
    ],
    T('Anyone can verify the number with the Registrar of Societies, Rewa — that is the point of publishing it.', 'कोई भी यह क्रमांक रीवा के सोसाइटी रजिस्ट्रार कार्यालय से जाँच सकता है — क्रमांक छापने का उद्देश्य यही है।'),
    T('If you are evaluating us, ask for the registration certificate and read the memorandum yourself.', 'यदि आप हमें परख रहे हैं, तो पंजीकरण प्रमाण-पत्र माँगिए और मेमोरेंडम स्वयं पढ़िए।'),
    T('A number on a poster proves nothing; a number you can verify does.', 'पोस्टर पर छपा नंबर कुछ सिद्ध नहीं करता; जो नंबर आप जाँच सकें, वही सिद्ध करता है।'),
    T('Do not treat a photograph of a certificate as verification — ask for the original record.', 'प्रमाण-पत्र की फोटो को सत्यापन न मानिए — मूल अभिलेख माँगिए।'),
  ),
  CH(
    T('NGO Darpan: the government knows us', 'NGO दर्पण: सरकारी पहचान'),
    T('A unique ID that lets any department or company check us in one step.', 'एक पहचान संख्या, जिससे कोई भी विभाग या कंपनी हमें एक कदम में जाँच सकती है।'),
    [
      T('NGO Darpan ID: MP/2017/0169529 — status active.', 'NGO दर्पण आईडी: MP/2017/0169529 — स्थिति सक्रिय।'),
      T('Darpan is the Government of India portal on which an NGO records its registration, leadership and projects.', 'दर्पण भारत सरकार का पोर्टल है जिस पर संस्था अपना पंजीकरण, नेतृत्व और परियोजनाएँ दर्ज करती है।'),
      T('A grant file that carries a Darpan ID moves faster, because the officer can verify it before the first meeting.', 'जिस प्रस्ताव पर दर्पण आईडी होती है, वह तेज़ चलता है — अधिकारी पहली बैठक से पहले ही जाँच सकता है।'),
    ],
    T('A district officer checking a proposal can open Darpan, see the same ID, and stop asking for basic papers.', 'प्रस्ताव जाँचते समय ज़िला अधिकारी दर्पण में वही आईडी देखकर बुनियादी काग़ज़ात माँगना बंद कर देता है।'),
    T('If you run any organisation, register on Darpan before you need it — not after a funder asks.', 'कोई भी संस्था चलाते हैं तो दर्पण पर पहले पंजीकरण कराइए — कोष देने वाले के पूछने के बाद नहीं।'),
    T('Keep the Darpan profile updated when office bearers change; an outdated profile raises questions.', 'पदाधिकारी बदलने पर दर्पण प्रोफ़ाइल तुरंत अद्यतन रखिए; पुरानी प्रोफ़ाइल सवाल खड़े करती है।'),
    T('Never quote a Darpan ID that does not match the entity applying — it is the first thing checked.', 'जिस संस्था का आवेदन है, उससे मेल न खाती दर्पण आईडी कभी न लिखिए — सबसे पहले वही जाँची जाती है।'),
  ),
  CH(
    T('CSR-1: a company can fund us', 'CSR-1: कंपनी हमें सहयोग दे सकती है'),
    T('Companies need one number before their CSR money can reach an NGO. Ours exists.', 'कंपनी का CSR पैसा किसी संस्था तक पहुँचने से पहले एक नंबर चाहिए। हमारा वह नंबर है।'),
    [
      T('CSR-1 registration number: CSR00093974 — registered on the MCA CSR portal.', 'CSR-1 पंजीकरण क्रमांक: CSR00093974 — MCA के CSR पोर्टल पर पंजीकृत।'),
      T('Without CSR-1, a company cannot legally route its CSR budget to an organisation, however good the work.', 'CSR-1 के बिना कंपनी अपना CSR बजट संस्था को कानूनी रूप से नहीं दे सकती — काम चाहे कितना भी अच्छा हो।'),
      T('CSR1, Darpan, 12AB and PAN together are the four papers a company asks for first.', 'CSR1, दर्पण, 12AB और पैन — कंपनी सबसे पहले यही चार काग़ज़ माँगती है।'),
    ],
    T('A CSR team that finds the CSR-1 number already in the proposal spends its meeting on the project, not on the paperwork.', 'जिस प्रस्ताव में CSR-1 नंबर पहले से लिखा हो, CSR टीम की बैठक काग़ज़ात पर नहीं, परियोजना पर लगती है।'),
    T('Before approaching a company, put CSR1, Darpan, PAN and 12AB on the first page of your proposal.', 'किसी कंपनी के पास जाने से पहले CSR1, दर्पण, पैन और 12AB प्रस्ताव के पहले पृष्ठ पर लिखिए।'),
    T('One page of verifiable numbers saves ten pages of description.', 'जाँचे जा सकने वाले आँकड़ों का एक पृष्ठ, दस पृष्ठों के विवरण से अधिक काम करता है।'),
    T('Do not promise a CSR receipt you cannot issue — the company will ask for the number, not the promise.', 'जो CSR रसीद आप जारी नहीं कर सकते, उसका वादा न कीजिए — कंपनी वादा नहीं, नंबर माँगेगी।'),
  ),
  CH(
    T('12AB: our income-tax status, stated plainly', '12AB: आयकर स्थिति, साफ़ शब्दों में'),
    T('We will state our exemptions exactly as they are — not one line more.', 'हम अपनी कर-छूट ठीक वैसी बताते हैं जैसी है — एक पंक्ति अधिक नहीं।'),
    [
      T('The Foundation holds 12AB registration (PAN AAKAS7123H, registration AAKAS7123H25BP01).', 'संस्था के पास 12AB पंजीकरण है (पैन AAKAS7123H, पंजीकरण AAKAS7123H25BP01)।'),
      T('It is applicable for assessment years 2024-25 to 2028-29.', 'यह निर्धारण वर्ष 2024-25 से 2028-29 तक लागू है।'),
      T('12AB is what lets a donor or funder treat the organisation as a charitable institution for income-tax purposes.', '12AB ही वह आधार है जिससे दानदाता या कोष संस्था को आयकर के लिए धर्मार्थ संस्था मान सकता है।'),
    ],
    T('A funder who sees an exact assessment-year range knows the status is real; a vague claim makes them ask for the certificate anyway.', 'जो कोष ठीक-ठीक निर्धारण वर्ष देखता है, वह स्थिति को सच्चा मानता है; धुँधला दावा उसे प्रमाण-पत्र फिर मँगवा देता है।'),
    T('Write the registration number and the period in your proposal — not just the words "12A registered".', 'प्रस्ताव में सिर्फ़ "12A पंजीकृत" न लिखिए — क्रमांक और अवधि लिखिए।'),
    T('Accuracy about your own tax status is the cheapest credibility you will ever buy.', 'अपनी कर-स्थिति के बारे में सटीकता सबसे सस्ता भरोसा है जो आप कभी खरीद सकते हैं।'),
    T('Never stretch an exemption period to look better; a wrong year in a proposal can end a partnership.', 'बेहतर दिखने के लिए छूट की अवधि न बढ़ाइए; प्रस्ताव में गलत वर्ष साझेदारी समाप्त कर सकता है।'),
  ),
  CH(
    T('80G: we say "provisional", because that is the truth', '80G: हम "अस्थायी" लिखते हैं, क्योंकि सच यही है'),
    T('This is the chapter most organisations would hide. We would rather be believed.', 'यह वह अध्याय है जिसे अधिकांश संस्थाएँ छिपाती हैं। हम भरोसा चुनते हैं।'),
    [
      T('The Foundation has provisional 80G approval (AAKAS7123HF20231), effective for AY 2024-25 to 2026-27.', 'संस्था के पास अस्थायी 80G स्वीकृति है (AAKAS7123HF20231), जो AY 2024-25 से 2026-27 तक लागू है।'),
      T('The application for final 80G approval was filed in July 2026 and is still pending.', 'अंतिम 80G स्वीकृति का आवेदन जुलाई 2026 में दाखिल हुआ है और अभी लंबित है।'),
      T('Until final approval arrives, we do not claim a confirmed 80G deduction for anyone on this website.', 'अंतिम स्वीकृति आने तक हम इस वेबसाइट पर किसी के लिए पक्की 80G छूट का दावा नहीं करते।'),
    ],
    T('A donor who is told "provisional, final pending" before giving is not disappointed later; a donor who is told "80G approved" and then finds it is not, never returns.', 'जिस दानदाता को देने से पहले "अस्थायी, अंतिम लंबित" बताया जाए, वह बाद में निराश नहीं होता; जिसे "80G स्वीकृत" बताकर ग़लत निकले, वह लौटकर नहीं आता।'),
    T('If you are donating for tax reasons, ask for the approval letter and check the assessment years yourself.', 'यदि आप कर-लाभ के लिए दान कर रहे हैं तो स्वीकृति पत्र माँगिए और निर्धारण वर्ष स्वयं जाँचिए।'),
    T('Honesty about a pending approval protects both the giver and the receiver.', 'लंबित स्वीकृति के बारे में सच बोलना दाता और प्राप्तकर्ता, दोनों की रक्षा करता है।'),
    T('Do not let a volunteer or agent promise a tax benefit that the paperwork does not yet support.', 'जिस कर-लाभ का काग़ज़ समर्थन नहीं करता, उसका वादा कार्यकर्ता या एजेंट को भी न करने दीजिए।'),
  ),
  CH(
    T('Where the money goes on paper', 'पैसा काग़ज़ पर कहाँ जाता है'),
    T('A donation is not a compliment — it is a transaction that must be traceable.', 'दान तारीफ़ नहीं, लेन-देन है — और लेन-देन का हिसाब होना चाहिए।'),
    [
      T('Every contribution the Foundation receives is entered in the register with a receipt number, not kept in an inbox.', 'संस्था को मिला हर योगदान रसीद क्रमांक के साथ रजिस्टर में दर्ज होता है, ईमेल में नहीं पड़ा रहता।'),
      T('The same register records date, mode, purpose and the person who received it.', 'उसी रजिस्टर में दिनांक, माध्यम, उद्देश्य और राशि लेने वाले का नाम दर्ज होता है।'),
      T('A donor can ask for their own entry at any time and see exactly what was recorded.', 'दानदाता कभी भी अपनी प्रविष्टि माँगकर देख सकता है कि दर्ज क्या हुआ है।'),
    ],
    T('A funder who can see one receipted entry, dated and numbered, trusts the next hundred more easily.', 'जो कोष एक रसीद-युक्त, दिनांकित और क्रमांकित प्रविष्टि देख लेता है, वह अगली सौ को सहज भरोसा करता है।'),
    T('Do not hand anyone cash without a receipt — insist on the receipt even when it feels awkward.', 'किसी को रसीद के बिना नकद न दीजिए — असहज लगे तब भी रसीद लीजिए।'),
    T('A receipt is not mistrust; it is the record that protects the giver and the worker alike.', 'रसीद अविश्वास नहीं; वह अभिलेख है जो दाता और कार्यकर्ता दोनों की रक्षा करता है।'),
    T('Do not accept a donation "for a purpose" without writing that purpose down — it becomes a dispute later.', '"किसी काम के लिए" दान लेकर उस काम को लिखे बिना न छोड़िए — बाद में वही विवाद बनता है।'),
  ),
  CH(
    T('Twelve years of yearly reports, open to read', 'बारह साल की वार्षिक रिपोर्ट, पढ़ने के लिए खुली'),
    T('A claim about the past is only worth the document behind it.', 'अतीत का दावा उतना ही मूल्यवान है जितना उसके पीछे का दस्तावेज़।'),
    [
      T('The Foundation keeps an annual progress report for each year since 2013-14, recording the programmes and activities of that year.', 'संस्था 2013-14 से हर वर्ष की वार्षिक प्रगति रिपोर्ट रखती है, जिसमें उस वर्ष के कार्यक्रम और गतिविधियाँ दर्ज हैं।'),
      T('The reports are kept together in one public folder, so a reader can follow the work year by year.', 'रिपोर्टें एक सार्वजनिक फ़ोल्डर में रखी हैं, ताकि पाठक साल-दर-साल काम देख सके।'),
      T('Each report is linked to the projects and programmes it describes, not kept as a loose file.', 'हर रिपोर्ट उन परियोजनाओं और कार्यक्रमों से जुड़ी है जिनका वह वर्णन करती है — अलग पड़ी फाइल नहीं।'),
    ],
    T('A funder reading three consecutive yearly reports can see whether the work grew, repeated or stopped — that is due diligence.', 'लगातार तीन वार्षिक रिपोर्ट पढ़ने वाला कोष देख सकता है कि काम बढ़ा, दोहराया गया या रुका — यही उचित जाँच है।'),
    T('If you are assessing any organisation, ask for the last three yearly reports — not the last brochure.', 'किसी भी संस्था को परख रहे हैं तो पिछले तीन साल की रिपोर्ट माँगिए — ताज़ा ब्रोशर नहीं।'),
    T('A report that admits a failed activity is more useful than one that lists only successes.', 'जो रिपोर्ट असफल गतिविधि भी लिखती है, वह केवल सफलताएँ गिनाने वाली रिपोर्ट से अधिक उपयोगी है।'),
    T('Do not publish a report you cannot stand behind line by line.', 'जिस रिपोर्ट की हर पंक्ति के पीछे आप खड़े न हों, उसे प्रकाशित न कीजिए।'),
  ),
  CH(
    T('Who decides, and how', 'फैसला कौन लेता है, और कैसे'),
    T('An organisation without a decision trail is a person, not an institution.', 'जिस संस्था में निर्णय का रास्ता दर्ज न हो, वह व्यक्ति है, संस्था नहीं।'),
    [
      T('The general body of members is the base; the managing committee carries the day-to-day responsibility.', 'सदस्यों की सामान्य सभा आधार है; कार्यकारिणी समिति दैनिक ज़िम्मेदारी उठाती है।'),
      T('The president, secretary and treasurer hold defined roles — the work does not depend on one person being present.', 'अध्यक्ष, सचिव और कोषाध्यक्ष की भूमिकाएँ निश्चित हैं — काम किसी एक व्यक्ति की उपस्थिति पर नहीं टिकता।'),
      T('Every office bearer and member is listed publicly with their designation, so anyone can see who is answerable for what.', 'प्रत्येक पदाधिकारी और सदस्य अपने पद के साथ सार्वजनिक रूप से सूचीबद्ध है, ताकि सब देख सकें कि किसका उत्तरदायित्व क्या है।'),
    ],
    T('A funder who knows who signs the cheque and who signs the report can raise a question to the right person a year later.', 'जो कोष जानता है कि चेक कौन करता है और रिपोर्ट कौन हस्ताक्षर करता है, वह साल बाद सही व्यक्ति से सवाल कर सकता है।'),
    T('If you are evaluating us, ask for the resolution or minute in which a project was approved.', 'यदि आप हमें परख रहे हैं तो पूछिए कि किसी परियोजना को किस प्रस्ताव/कार्यवृत्त से स्वीकृत किया गया।'),
    T('A clear decision structure makes an organisation survive the departure of any single person.', 'स्पष्ट निर्णय-संरचना संस्था को किसी एक व्यक्ति के जाने पर भी जीवित रखती है।'),
    T('Do not run an institution out of one mobile phone; write the decision down where others can find it.', 'संस्था को एक मोबाइल से मत चलाइए; निर्णय वहाँ लिखिए जहाँ दूसरे उसे पा सकें।'),
  ),
  CH(
    T('Every change leaves a trace', 'हर बदलाव का निशान रहता है'),
    T('The Foundation runs a digital office, so a correction is visible as a correction — not as a quiet edit.', 'संस्था डिजिटल दफ़्तर चलाती है, इसलिए सुधार सुधार की तरह दिखता है — चुपचाप बदली गई बात की तरह नहीं।'),
    [
      T('Records — members, donations, volunteers, interns, documents — are kept in one system, not in separate notebooks.', 'अभिलेख — सदस्य, दान, स्वयंसेवक, प्रशिक्षु, दस्तावेज़ — एक ही प्रणाली में रखे जाते हैं, अलग-अलग कॉपियों में नहीं।'),
      T('When a record is changed, the system notes what changed, when, and by whom.', 'जब कोई अभिलेख बदलता है, तो प्रणाली दर्ज करती है कि क्या बदला, कब और किसने।'),
      T('Documents are issued from the same record that holds the person, so a certificate number and a register entry cannot disagree.', 'दस्तावेज़ उसी अभिलेख से जारी होते हैं जिसमें व्यक्ति दर्ज है, इसलिए प्रमाण-पत्र क्रमांक और रजिस्टर की प्रविष्टि अलग नहीं हो सकते।'),
    ],
    T('A funder who is shown one person\'s full trail — application, approval, work, certificate — usually stops asking for separate proof for the rest.', 'जिस कोष को एक व्यक्ति का पूरा रास्ता — आवेदन, स्वीकृति, कार्य, प्रमाण-पत्र — दिखा दिया जाए, वह बाकी के लिए अलग प्रमाण माँगना बंद कर देता है।'),
    T('Ask any organisation for one complete case file, start to finish — it tells you more than any presentation.', 'किसी भी संस्था से एक पूरा केस फाइल माँगिए — शुरू से अंत तक; यह किसी प्रस्तुति से अधिक बताता है।'),
    T('Records kept for one person also protect that person if a question is raised later.', 'एक व्यक्ति का रखा गया अभिलेख बाद में सवाल उठने पर उसी व्यक्ति की रक्षा करता है।'),
    T('Never delete a record to make a report look cleaner — an erased entry is the one thing a reviewer will find.', 'रिपोर्ट साफ़ दिखाने के लिए अभिलेख मिटाइए नहीं — मिटाई गई प्रविष्टि ही जाँचकर्ता को मिलती है।'),
  ),
  CH(
    T('Progress you can check, not progress you are told', 'प्रगति जो आप जाँच सकें, जो बताई जाए उतनी ही नहीं'),
    T('An update is worth something only if a stranger can verify it.', 'अपडेट तभी मूल्यवान है जब कोई अजनबी उसे जाँच सके।'),
    [
      T('Campaign pages show the work as it happens — what was done, with photographs and recorded entries.', 'अभियान के पृष्ठ काम चलते-चलते दिखाते हैं — क्या हुआ, तस्वीरों और दर्ज प्रविष्टियों के साथ।'),
      T('Support given to a campaign is recorded against that campaign, so the total and the entries agree.', 'किसी अभियान को मिला सहयोग उसी अभियान के खाते में दर्ज होता है, इसलिए कुल राशि और प्रविष्टियाँ मेल खाती हैं।'),
      T('Volunteers and interns work on dated assignments, so their contribution has a start, an end and an output.', 'स्वयंसेवक और प्रशिक्षु दिनांकित कार्यों पर काम करते हैं, इसलिए उनके योगदान का आरंभ, अंत और परिणाम तीनों दर्ज है।'),
    ],
    T('A campaign that shows the 40th tree, not the 1st, is the one a funder believes.', 'जो अभियान पहला पेड़ नहीं, चालीसवाँ पेड़ दिखाता है — कोष उसी पर भरोसा करता है।'),
    T('When you support any cause, ask to see the middle of the work, not only the launch day.', 'किसी भी काम में सहयोग करें तो बीच का हिस्सा देखिए, केवल उद्घाटन दिवस नहीं।'),
    T('Photographs with dates and places are evidence; photographs alone are decoration.', 'दिनांक और स्थान सहित तस्वीरें प्रमाण हैं; केवल तस्वीरें सजावट।'),
    T('Do not publish a progress number that the register cannot support the same day.', 'ऐसा प्रगति-आँकड़ा प्रकाशित न कीजिए जिसे उसी दिन रजिस्टर समर्थन न दे सके।'),
  ),
  CH(
    T('A complaint is a test, and we keep the answer', 'शिकायत एक परीक्षा है, और उसका उत्तर हम रखते हैं'),
    T('How an organisation treats a complaint shows more than how it treats a donor.', 'संस्था शिकायत के साथ कैसा व्यवहार करती है, यह दानदाता के व्यवहार से अधिक बताता है।'),
    [
      T('Anyone can write to info@swastiksrijan.org or call +91 97183 46691 with a complaint or a suggestion.', 'कोई भी व्यक्ति info@swastiksrijan.org पर लिखकर या +91 97183 46691 पर फोन करके शिकायत या सुझाव दे सकता है।'),
      T('Complaints are recorded, given a number, and kept with the answer given — not closed in a phone call.', 'शिकायत दर्ज होती है, क्रमांक मिलता है, और दिए गए उत्तर के साथ रखी जाती है — फोन पर बात करके बंद नहीं होती।'),
      T('A complaint about a volunteer, an intern or a member goes to the office, and the record of that person shows the outcome.', 'स्वयंसेवक, प्रशिक्षु या सदस्य के बारे में शिकायत दफ़्तर तक जाती है, और उस व्यक्ति के अभिलेख में नतीजा दर्ज होता है।'),
    ],
    T('A funder who knows a complaint will be recorded and answered takes less risk in funding the work.', 'जो कोष जानता है कि शिकायत दर्ज होगी और उत्तर मिलेगा, वह सहयोग में कम जोखिम लेता है।'),
    T('If something went wrong with us, write it down and send it — a written complaint is how a system improves.', 'हमसे कोई बात ग़लत हुई हो तो लिखकर भेजिए — लिखित शिकायत से ही व्यवस्था सुधरती है।'),
    T('Thanking a complainant for reporting honestly costs nothing and prevents the same error twice.', 'ईमानदारी से शिकायत करने वाले का आभार मानना मुफ़्त है और वही गलती दोबारा होने से बचाता है।'),
    T('Never let a serious complaint die quietly because the person is known to the office.', 'गंभीर शिकायत को इसलिए चुपचाप खत्म न होने दीजिए कि शिकायतकर्ता दफ़्तर में जाना-पहचाना है।'),
  ),
  CH(
    T('Before any partnership, we hand over the file', 'किसी भी साझेदारी से पहले हम पूरी फाइल सौंपते हैं'),
    T('Trust is not requested in a meeting; it is handed over in documents.', 'भरोसा बैठक में माँगा नहीं जाता; काग़ज़ात में सौंपा जाता है।'),
    [
      T('Registration certificate, PAN, 12AB, 80G position, Darpan ID, CSR-1, bank details and the last yearly reports — we share these before a project begins.', 'पंजीकरण प्रमाण-पत्र, पैन, 12AB, 80G की स्थिति, दर्पण आईडी, CSR-1, बैंक विवरण और पिछली वार्षिक रिपोर्ट — परियोजना शुरू होने से पहले हम ये देते हैं।'),
      T('A project proposal states the problem, the work, the cost, the timeline, and how progress will be reported — in that order.', 'कोई प्रस्ताव समस्या, कार्य, लागत, समय-सीमा और प्रगति-रिपोर्टिंग का क्रम इसी क्रम में लिखता है।'),
      T('Reporting is agreed before the money moves: what will be sent, how often, and to whom.', 'पैसा आगे बढ़ने से पहले रिपोर्टिंग तय होती है: क्या भेजा जाएगा, कितनी बार, और किसे।'),
    ],
    T('A partner who receives the file before the meeting arrives at the meeting with questions about the work, not about the organisation.', 'जिस साझेदार को बैठक से पहले फाइल मिल जाती है, वह बैठक में संस्था के बारे में नहीं, काम के बारे में सवाल लेकर आता है।'),
    T('If you are considering supporting us, ask for the file first — and read the 80G line carefully.', 'यदि आप हमें सहयोग देने पर विचार कर रहे हैं तो पहले फाइल माँगिए — और 80G वाली पंक्ति ध्यान से पढ़िए।'),
    T('An organisation that hands over its papers quickly has usually nothing to hide in them.', 'जो संस्था अपने काग़ज़ जल्दी सौंप देती है, उनमें छिपाने को आमतौर पर कुछ नहीं होता।'),
    T('Do not ask for trust before you have shown the documents that deserve it.', 'जिन काग़ज़ात के योग्य आप भरोसा पाते हैं, उन्हें दिखाने से पहले भरोसा न माँगिए।'),
  ),
  CH(
    T('Where we work, and for whom', 'हम कहाँ काम करते हैं, और किसके लिए'),
    T('A funder needs to know the ground before hearing the idea.', 'कोष को विचार सुनने से पहले ज़मीन देखनी होती है।'),
    [
      T('The memorandum lists nine areas: education and skills, health and nutrition, women and child welfare, rural livelihood, agriculture and animal welfare, environment, disability support, youth and community development, and social awareness.', 'नियमावली में नौ क्षेत्र दर्ज हैं: शिक्षा एवं कौशल, स्वास्थ्य एवं पोषण, महिला एवं बाल कल्याण, ग्रामीण आजीविका, कृषि एवं पशु कल्याण, पर्यावरण, दिव्यांगजन सहयोग, युवा एवं सामुदायिक विकास, तथा सामाजिक जागरूकता।'),
      T('The people named in the memorandum are children, women, elderly persons, persons with disabilities, farmers, and rural or tribal families who are economically or geographically left out.', 'नियमावली में नामित लोग हैं: बच्चे, महिलाएँ, बुजुर्ग, दिव्यांगजन, किसान, तथा आर्थिक या भौगोलिक रूप से वंचित ग्रामीण एवं जनजातीय परिवार।'),
      T('The registered office is in Rewa, Madhya Pradesh; the scope recorded in the memorandum is pan-India.', 'पंजीकृत कार्यालय रीवा, मध्य प्रदेश में है; नियमावली में दर्ज कार्यक्षेत्र सम्पूर्ण भारत है।'),
    ],
    T('A proposal that names its district, block and village is read differently from one that only says "rural India".', 'जो प्रस्ताव ज़िला, ब्लॉक और गाँव का नाम लिखता है, वह "ग्रामीण भारत" लिखने वाले प्रस्ताव से अलग पढ़ा जाता है।'),
    T('Before funding any organisation, ask which of its listed objectives the project actually serves.', 'किसी भी संस्था को सहयोग देने से पहले पूछिए कि परियोजना उसके किन दर्ज उद्देश्यों की सेवा करती है।'),
    T('A narrow, honest geography is stronger than a map coloured in everywhere.', 'सीमित पर सच्चा कार्यक्षेत्र, चारों तरफ़ रंगे नक्शे से अधिक मज़बूत है।'),
    T('Do not claim a district where you have no worker and no record.', 'जहाँ कोई कार्यकर्ता और कोई अभिलेख नहीं, वहाँ के लिए दावा न कीजिए।'),
  ),
  CH(
    T('How a volunteer or an intern actually joins', 'स्वयंसेवक या प्रशिक्षु असल में कैसे जुड़ता है'),
    T('Not a phone call and a promise — a numbered record from application to certificate.', 'फोन और वादा नहीं — आवेदन से प्रमाण-पत्र तक क्रमांकित अभिलेख।'),
    [
      T('An application is filed online and given an application number the same day; nothing is kept only on someone\'s phone.', 'आवेदन ऑनलाइन भरा जाता है और उसी दिन आवेदन क्रमांक मिलता है; कुछ भी केवल किसी के फोन में नहीं रखा जाता।'),
      T('The office verifies the identity, issues a selection letter, assigns the work, and only then issues a temporary identity card carrying its validity dates.', 'दफ़्तर पहचान सत्यापित करता है, चयन पत्र जारी करता है, कार्य आवंटित करता है, और उसके बाद ही अवधि लिखा अस्थायी पहचान पत्र देता है।'),
      T('Attendance and daily work reports are recorded against that number, and the completion certificate at the end is tied to the same record.', 'उपस्थिति और दैनिक कार्य रिपोर्ट उसी क्रमांक पर दर्ज होती हैं, और अंत का प्रमाण-पत्र भी उसी अभिलेख से जुड़ा होता है।'),
    ],
    T('A funder who can trace one intern from application number to certificate can see that the programme is a system, not a season.', 'जो कोष एक प्रशिक्षु को आवेदन क्रमांक से प्रमाण-पत्र तक देख लेता है, वह समझ जाता है कि कार्यक्रम एक व्यवस्था है, कोई मौसम नहीं।'),
    T('Before joining any organisation, ask for your application number and keep every paper it gives you.', 'किसी भी संस्था से जुड़ने से पहले अपना आवेदन क्रमांक माँगिए और उसके दिए हर काग़ज़ को संभालिए।'),
    T('A dated identity card protects the person holding it as much as the organisation issuing it.', 'दिनांकित पहचान पत्र धारक की उतनी ही रक्षा करता है जितनी जारी करने वाली संस्था की।'),
    T('Do not let anyone work in the Foundation\'s name without a record — goodwill is not a substitute for a register.', 'किसी को संस्था के नाम पर बिना अभिलेख काम न करने दीजिए — सद्भावना रजिस्टर का विकल्प नहीं है।'),
  ),
];

module.exports = {
  key: 'vishwas',
  emoji: '📄',
  category: 'transparency',
  title: T('Trust & Transparency — One Verifiable Fact a Day', 'भरोसा एवं पारदर्शिता — रोज़ एक जाँचा जा सकने वाला तथ्य'),
  note: T('Registration, Darpan, CSR-1, 12AB, the true 80G position, records, decisions and complaints — stated plainly, with no sales talk.',
    'पंजीकरण, दर्पण, CSR-1, 12AB, 80G की सही स्थिति, अभिलेख, निर्णय और शिकायत — सीधे शब्दों में, किसी बिकाऊ अंदाज़ के बिना।'),
  cta: T('Every fact here can be checked with the Foundation office — ask for the record, not the assurance.',
    'यहाँ का हर तथ्य संस्था के दफ़्तर से जाँचा जा सकता है — भरोसा नहीं, अभिलेख माँगिए।'),
  verified: '2027-01',
  items,
};
