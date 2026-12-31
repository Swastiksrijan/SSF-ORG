import { useState } from "react";
import { FaArrowRight, FaPlus, FaTrash } from "react-icons/fa";
import { ENDPOINTS } from "../config/api";
import { accountContact } from "../utils/accountPrefill";
import { Alert, Field, FileField, FormHead, FormNote, Input, Select, SubmitButton, Textarea } from "./forms/FormUI";
import InternshipApplicationReceipt from "./InternshipApplicationReceipt";

const INITIAL = {
  fullName: "", email: "", countryCode: "+91", phone: "", college: "", course: "",
  programmeType: "internship", internshipType: "", mode: "", duration: "",
  state: "", district: "", availability: "", skills: "", portfolio: "", startDate: "", message: "",
  dateOfBirth: "", gender: "", guardianName: "", addressLine: "", pincode: "",
  currentSemester: "", collegeAddress: "", otherDepartment: "", languages: "",
  referenceName: "", referencePhone: "", sourceChannel: "", priorExperience: "",
  guardianConsentName: "", guardianConsentRelation: "", guardianConsentPhone: "",
  signedName: "", signedPlace: "",
};

const programmes = [
  ["internship", "Internship / इंटर्नशिप"],
  ["volunteering", "Volunteering / स्वयंसेवा"],
  ["fellowship", "Project Fellowship / परियोजना फेलोशिप"],
  ["research", "Research / शोध सहयोग"]
];

const departments = [
  ["rural_dev", "Rural & Community Development / ग्रामीण एवं सामुदायिक विकास"],
  ["women_child", "Women & Child Development / महिला एवं बाल विकास"],
  ["agri_livestock", "Agriculture, Animal Husbandry & Livelihoods / कृषि, पशुपालन एवं आजीविका"],
  ["education_skill", "Education, Training & Skill Development / शिक्षा, प्रशिक्षण एवं कौशल"],
  ["health_nutrition", "Health, Nutrition & Awareness / स्वास्थ्य, पोषण एवं जागरूकता"],
  ["environment", "Environment, Forestry & Biodiversity / पर्यावरण, वन एवं जैव विविधता"],
  ["renewable_energy", "Renewable Energy & Sustainability / नवीकरणीय ऊर्जा एवं स्थिरता"],
  ["govt_schemes", "Government Schemes & Public Policy / सरकारी योजनाएँ एवं नीति"],
  ["social_justice", "Social Justice & Inclusion / सामाजिक न्याय एवं समावेशन"],
  ["entrepreneurship", "Entrepreneurship & Social Enterprise / उद्यमिता एवं सामाजिक उद्यम"],
  ["research_me", "Research, Monitoring & Evaluation / शोध, अनुश्रवण एवं मूल्यांकन"],
  ["media_digital", "Media, Communication & Digital / मीडिया, संचार एवं डिजिटल"],
  ["ngo_management", "NGO Management, HR & Administration / संस्था प्रबंधन, HR एवं प्रशासन"],
  ["culture_ethics", "Culture, Ethics & National Awareness / संस्कृति, नैतिकता एवं राष्ट्रीय जागरूकता"]
];

const modes = [
  ["online", "Online / Remote — अपने स्थान से"],
  ["local", "Local Fieldwork — अपने गाँव / शहर / जिले में"],
  ["onsite", "On-site / Office — संस्था कार्यालय या परियोजना स्थल"],
  ["hybrid", "Hybrid — ऑनलाइन + फील्ड / ऑन-साइट"]
];

const genders = [
  ["female", "महिला / Female"],
  ["male", "पुरुष / Male"],
  ["other", "अन्य / Other"],
  ["skip", "नहीं बताना / Prefer not to say"],
];

const sources = [
  ["website", "वेबसाइट / Website"],
  ["whatsapp", "WhatsApp / सोशल मीडिया"],
  ["friend", "मित्र / साथी"],
  ["college", "कॉलेज / विश्वविद्यालय"],
  ["event", "संस्था का कार्यक्रम"],
  ["other", "अन्य"],
];

const POLICY_VERSION = "internship-policy-2026-11-26";
const EMPTY_QUALIFICATION = { exam: "", institution: "", subject: "", year: "", marks: "" };

function ageInYears(dob) {
  if (!dob) return null;
  const date = new Date(dob);
  if (Number.isNaN(date.getTime())) return null;
  return (Date.now() - date.getTime()) / 31557600000;
}

function Section({ n, hi, en }) {
  return (
    <div className="mb-3 mt-7 flex items-center gap-2.5 border-b border-zinc-200 pb-2">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#12345A] text-[11px] font-black text-white">{n}</span>
      <p className="text-sm font-black text-[#12345A]">{hi} <span className="font-semibold text-zinc-500">· {en}</span></p>
    </div>
  );
}

export default function InternshipForm({ onClose, defaultRole = "", defaultProgramme = "" }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    ...accountContact(),
    internshipType: defaultRole,
    programmeType: defaultProgramme || INITIAL.programmeType,
  }));
  const [qualifications, setQualifications] = useState([{ ...EMPTY_QUALIFICATION }]);
  const [resume, setResume] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [noc, setNoc] = useState(null);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [unpaidAck, setUnpaidAck] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const update = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const age = ageInYears(form.dateOfBirth);
  const minor = age !== null && age < 18;
  const academicRequired = form.programmeType === "internship" || form.programmeType === "fellowship";
  const filledQualifications = qualifications.filter((q) => Object.values(q).some((v) => v.trim()));

  const updateQualification = (index, name, value) =>
    setQualifications((rows) => rows.map((row, i) => (i === index ? { ...row, [name]: value } : row)));

  const submit = async (e) => {
    e.preventDefault();
    if (form.fullName.trim().length < 3) return setError("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid mobile number.");
    if (academicRequired && !form.college.trim()) return setError("Please enter your college / institution.");
    if (academicRequired && !form.course.trim()) return setError("Please enter your course / qualification.");
    if (!form.programmeType) return setError("Please select the programme you are applying for.");
    if (!form.internshipType) return setError("Please select the department you want to work with.");
    if (!form.mode) return setError("Please select how you would like to work — online, field, on-site or hybrid.");
    if (!form.duration) return setError("Please select your preferred duration.");
    if (form.pincode.trim() && !/^\d{4,8}$/.test(form.pincode.trim())) return setError("PIN code should be 4–8 digits.");
    if (minor && (!form.guardianConsentName.trim() || !form.guardianConsentPhone.trim())) {
      return setError("आपकी आयु 18 वर्ष से कम है — अभिभावक/संरक्षक का नाम और मोबाइल नंबर भरना ज़रूरी है।");
    }
    if (form.signedName.trim().length < 3) return setError("अपना पूरा नाम लिखें (कम से कम 3 अक्षर)।");
    if (form.programmeType !== "volunteering" && !resume) return setError("Please upload your resume — a PDF, or a clear photo of it from your phone.");
    if (resume && resume.size > 5 * 1024 * 1024) return setError("Resume must be 5 MB or smaller.");
    if (profilePhoto && profilePhoto.size > 2 * 1024 * 1024) return setError("Profile photo must be 2 MB or smaller.");
    if (noc && noc.size > 5 * 1024 * 1024) return setError("The NOC / recommendation letter must be 5 MB or smaller.");
    if (!privacyConsent) return setError("Please confirm that you have read the application privacy notice.");
    if (!unpaidAck) return setError("Please confirm that you understand this is an unpaid internship with no fee and no expenses paid by SSF.");
    setStatus("submitting"); setError("");
    const controller = new AbortController();
    // A phone on a weak network can hang for minutes behind a cold server; a
    // clear failure the applicant can act on beats a spinner that never ends.
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      data.set("phone", `${form.countryCode} ${form.phone}`);
      data.set("educationHistory", JSON.stringify(filledQualifications));
      if (resume) data.append("resume", resume);
      if (profilePhoto) data.append("profile_photo", profilePhoto);
      if (noc) data.append("noc", noc);
      data.append("policy_ack", "true");
      data.append("policy_version", POLICY_VERSION);
      const response = await fetch(ENDPOINTS.INTERNSHIP, { method: "POST", body: data, signal: controller.signal });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to submit right now. Please try again.");
      setReceipt({
        applicationNo: result?.data?.applicationNo || "",
        portalUrl: result?.data?.portalUrl || "",
        submittedAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        data: { ...form, educationHistory: JSON.stringify(filledQualifications) },
        resumeName: resume?.name || "",
        photoName: profilePhoto?.name || "",
        nocName: noc?.name || "",
      });
      setStatus("success");
    } catch (err) {
      console.error("Internship submission error:", err);
      setStatus("error");
      setError(err?.name === "AbortError"
        ? "सर्वर ने समय पर उत्तर नहीं दिया। इंटरनेट जाँचकर दोबारा कोशिश करें — या नीचे दिए फॉर्म की कॉपी भरकर info@swastiksrijan.org पर भेज दें।"
        : err instanceof TypeError
          ? "सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट जाँचें और दोबारा कोशिश करें — या नीचे दिए फॉर्म की कॉपी भरकर info@swastiksrijan.org पर भेज दें।"
          : (err.message || "Unable to submit right now. Please try again."));
    } finally {
      clearTimeout(timeout);
    }
  };

  if (status === "success" && receipt) return <InternshipApplicationReceipt {...receipt} onClose={onClose} />;

  return <div className="p-6 md:p-10">
    <FormHead eyebrow="Internship Application" title="Apply for an Internship" subtitle="इंटर्नशिप के लिए आवेदन करें" />
    <div className="mt-5 rounded-2xl border border-[#176447]/30 bg-[#176447]/5 p-4 text-sm leading-relaxed text-zinc-700">
      <p className="font-black text-[#12345A]">निःशुल्क और अवैतनिक | Free and unpaid internship</p>
      <p className="mt-1">SSF किसी भी चरण पर कोई शुल्क नहीं लेता और कोई stipend, वेतन या भत्ता नहीं देता। यात्रा, भोजन, आवास, इंटरनेट और अन्य खर्च आप स्वयं वहन करेंगे। किसी व्यक्तिगत खाते/UPI पर पैसा न भेजें — SSF कभी पैसे नहीं मांगता; ऐसी मांग होने पर info@swastiksrijan.org पर सूचित करें।</p>
    </div>
    <form onSubmit={submit} className="ssf-form mt-6" noValidate>
      <Section n="1" hi="व्यक्तिगत जानकारी" en="Personal details" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Full Name / पूरा नाम" required><Input value={form.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Your full name" autoComplete="name" /></Field>
        <Field label="Email Address" required><Input type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
      </div>
      <Field label="Mobile Number" required>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-2">
          <Select value={form.countryCode} onChange={e => update("countryCode", e.target.value)}><option>+91</option><option>+1</option><option>+44</option><option>+61</option><option>+971</option></Select>
          <Input type="tel" inputMode="numeric" value={form.phone} onChange={e => update("phone", e.target.value.replace(/\D/g, ""))} placeholder="Enter mobile number" autoComplete="tel-national" />
        </div>
      </Field>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Date of Birth / जन्म तिथि" hint="18 वर्ष से कम होने पर अभिभावक सहमति मांगी जाएगी"><Input type="date" value={form.dateOfBirth} onChange={e => update("dateOfBirth", e.target.value)} max={new Date().toISOString().slice(0, 10)} /></Field>
        <Field label="Gender / लिंग"><Select value={form.gender} onChange={e => update("gender", e.target.value)}><option value="">Select</option>{genders.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
      </div>
      <Field label="Father's / Mother's Name / पिता या माता का नाम"><Input value={form.guardianName} onChange={e => update("guardianName", e.target.value)} placeholder="Guardian's name" /></Field>
      <Field label="Full Address / पूरा पता" hint="गाँव / मोहल्ला / मकान नं., पोस्ट ऑफिस"><Textarea rows={2} value={form.addressLine} onChange={e => update("addressLine", e.target.value)} placeholder="House / village / mohalla, post office" autoComplete="street-address" /></Field>
      <div className="ssf-form-grid ssf-form-grid-3">
        <Field label="State / राज्य" required><Input value={form.state} onChange={e => update("state", e.target.value)} placeholder="e.g. Madhya Pradesh" autoComplete="address-level1" /></Field>
        <Field label="District / City"><Input value={form.district} onChange={e => update("district", e.target.value)} placeholder="e.g. Rewa / Prayagraj / Patna" autoComplete="address-level2" /></Field>
        <Field label="PIN Code / पिन कोड"><Input inputMode="numeric" maxLength={8} value={form.pincode} onChange={e => update("pincode", e.target.value.replace(/\D/g, ""))} placeholder="486446" autoComplete="postal-code" /></Field>
      </div>

      <Section n="2" hi="शैक्षणिक जानकारी" en="Education" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="College / Institution (internship & fellowship)" required={academicRequired}><Input value={form.college} onChange={e => update("college", e.target.value)} placeholder="College / university / institution (if applicable)" /></Field>
        <Field label="Course / Qualification (internship & fellowship)" required={academicRequired}><Input value={form.course} onChange={e => update("course", e.target.value)} placeholder="e.g. BCA, MBA, B.Tech" /></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Current Semester / Year / सेमेस्टर"><Input value={form.currentSemester} onChange={e => update("currentSemester", e.target.value)} placeholder="e.g. 4th semester / 2026" /></Field>
        <Field label="Institution Address / कॉलेज का पता"><Input value={form.collegeAddress} onChange={e => update("collegeAddress", e.target.value)} placeholder="City / district of the institution" /></Field>
      </div>
      <div className="mt-1">
        <p className="ssf-label">परीक्षाएँ / Qualifications <span className="ml-1 font-normal text-zinc-500">— जितनी लिखना चाहें (वैकल्पिक)</span></p>
        <div className="mt-2 space-y-3">
          {qualifications.map((row, i) => (
            <div key={i} className="rounded-xl border border-zinc-200 bg-white p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-black text-[#12345A]">परीक्षा / डिग्री {i + 1} · Exam / degree {i + 1}</p>
                {qualifications.length > 1 && (
                  <button type="button" onClick={() => setQualifications((rows) => rows.filter((_, j) => j !== i))} className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
                    <FaTrash className="h-3 w-3" /> हटाएँ
                  </button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input value={row.exam} onChange={e => updateQualification(i, "exam", e.target.value)} placeholder="परीक्षा / डिग्री — e.g. B.Com (final)" />
                <Input value={row.institution} onChange={e => updateQualification(i, "institution", e.target.value)} placeholder="संस्थान / विश्वविद्यालय" />
                <Input value={row.subject} onChange={e => updateQualification(i, "subject", e.target.value)} placeholder="विषय / subject" />
                <Input value={row.year} onChange={e => updateQualification(i, "year", e.target.value)} placeholder="वर्ष — e.g. 2025" />
                <Input value={row.marks} onChange={e => updateQualification(i, "marks", e.target.value)} placeholder="प्राप्तांक / % / CGPA" />
              </div>
            </div>
          ))}
        </div>
        {qualifications.length < 4 && (
          <button type="button" onClick={() => setQualifications((rows) => [...rows, { ...EMPTY_QUALIFICATION }])} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#176447]/40 px-3 py-2 text-xs font-bold text-[#176447]">
            <FaPlus className="h-3 w-3" /> एक और परीक्षा जोड़ें
          </button>
        )}
      </div>

      <Section n="3" hi="कार्यक्रम एवं विभाग" en="Programme & department" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Applying For" required><Select value={form.programmeType} onChange={e => update("programmeType", e.target.value)}>{programmes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
        <Field label="Department / कार्य-विभाग" required><Select value={form.internshipType} onChange={e => update("internshipType", e.target.value)}><option value="">Select department</option>{departments.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
      </div>
      <Field label="Other subject / field / कोई अन्य विषय" hint="सूची में न हो तो यहाँ लिखें"><Input value={form.otherDepartment} onChange={e => update("otherDepartment", e.target.value)} placeholder="e.g. Law, Pharmacy, Journalism" /></Field>

      <Section n="4" hi="कार्य व्यवस्था" en="Working arrangement" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="How will you work?" required><Select value={form.mode} onChange={e => update("mode", e.target.value)}><option value="">Select mode</option>{modes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
        <Field label="Preferred Duration" required><Select value={form.duration} onChange={e => update("duration", e.target.value)}><option value="">Select duration</option><option>15 days</option><option>30 days</option><option>45–60 days</option><option>3 months</option><option>6 months</option><option>Flexible</option></Select></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Time available each week"><Select value={form.availability} onChange={e => update("availability", e.target.value)}><option value="">Select availability</option><option>Up to 5 hours</option><option>5–10 hours</option><option>10–20 hours</option><option>20–30 hours</option><option>Full time</option></Select></Field>
        <Field label="Preferred Start Date"><Input type="date" value={form.startDate} onChange={e => update("startDate", e.target.value)} /></Field>
      </div>

      <Section n="5" hi="अतिरिक्त जानकारी" en="Additional details" />
      <Field label="Languages / भाषाएँ" hint="पढ़ना / लिखना / बोलना"><Input value={form.languages} onChange={e => update("languages", e.target.value)} placeholder="e.g. Hindi, English, Bundeli" /></Field>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Reference person / संदर्भ व्यक्ति" hint="Optional"><Input value={form.referenceName} onChange={e => update("referenceName", e.target.value)} placeholder="Name" /></Field>
        <Field label="Reference mobile"><Input type="tel" inputMode="numeric" value={form.referencePhone} onChange={e => update("referencePhone", e.target.value.replace(/[^\d+ ]/g, ""))} placeholder="Mobile number" /></Field>
      </div>
      <Field label="How did you hear about this programme? / कैसे पता चला?"><Select value={form.sourceChannel} onChange={e => update("sourceChannel", e.target.value)}><option value="">Select</option>{sources.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>

      <Section n="6" hi="कौशल एवं अनुभव" en="Skills & experience" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Skills / कौशल"><Input value={form.skills} onChange={e => update("skills", e.target.value)} placeholder="e.g. writing, design, data, computer, fieldwork" /></Field>
        <Field label="Portfolio / Work Link"><Input value={form.portfolio} onChange={e => update("portfolio", e.target.value)} placeholder="Optional — Drive, GitHub, LinkedIn or blog link" /></Field>
      </div>
      <Field label="Prior experience / पूर्व अनुभव"><Input value={form.priorExperience} onChange={e => update("priorExperience", e.target.value)} placeholder="Volunteering, internship or work — if any" /></Field>
      <Field label="Why do you want to work with SSF? / आप SSF के साथ क्यों जुड़ना चाहते हैं?"><Textarea rows={4} value={form.message} onChange={e => update("message", e.target.value)} placeholder="अपनी रुचि, कौशल और अपेक्षाएँ लिखें।" /></Field>

      <Section n="7" hi="संलग्न दस्तावेज़" en="Enclosures" />
      <div className="ssf-form-grid ssf-form-grid-2">
        <FileField label="Resume / CV (not required for volunteering)" required={form.programmeType !== "volunteering"} accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hint="PDF, DOC or DOCX — or a clear photo of your CV from the phone · maximum 5 MB" onChange={e => setResume(e.target.files?.[0] || null)} />
        <FileField label="Profile Photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hint="Optional · JPG, PNG or WebP · max 2MB · requested only if needed after selection for an ID card" onChange={e => setProfilePhoto(e.target.files?.[0] || null)} />
      </div>
      <FileField label="College NOC / recommendation letter / कॉलेज अनुशंसा" hint="Optional · only if your institution issues one · PDF, DOC or a clear photo · maximum 5 MB" accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e => setNoc(e.target.files?.[0] || null)} />

      {minor && (
        <>
          <Section n="9" hi="अभिभावक / संरक्षक सहमति" en="Guardian consent — under 18" />
          <p className="mb-2 text-xs leading-relaxed text-zinc-600">आपकी आयु 18 वर्ष से कम है, इसलिए अभिभावक/संरक्षक की सहमति आवश्यक है।</p>
          <div className="ssf-form-grid ssf-form-grid-3">
            <Field label="Guardian name" required><Input value={form.guardianConsentName} onChange={e => update("guardianConsentName", e.target.value)} placeholder="Parent / guardian name" /></Field>
            <Field label="Relation"><Input value={form.guardianConsentRelation} onChange={e => update("guardianConsentRelation", e.target.value)} placeholder="e.g. Father" /></Field>
            <Field label="Guardian mobile" required><Input type="tel" inputMode="numeric" value={form.guardianConsentPhone} onChange={e => update("guardianConsentPhone", e.target.value.replace(/\D/g, ""))} placeholder="Mobile number" /></Field>
          </div>
        </>
      )}

      <Section n="10" hi="घोषणा एवं हस्ताक्षर" en="Declaration & signature" />
      <p className="mb-2 text-xs leading-relaxed text-zinc-600">मैं घोषणा करता/करती हूँ कि ऊपर दी गई जानकारी सत्य है और मैंने इंटर्नशिप नीति पढ़ी है।</p>
      <p className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold leading-relaxed text-amber-900">
        ऑनलाइन नाम लिखना हस्ताक्षर नहीं माना जाता। हस्ताक्षर सिर्फ़ प्रिंट की गई प्रति पर ही मान्य है।
      </p>
      <ol className="mb-3 space-y-1.5 rounded-xl border border-[#DCE6F0] bg-[#F6FAFD] p-3 text-xs leading-relaxed text-[#12345A]">
        <li><strong>1.</strong> यह फॉर्म ऑनलाइन जमा करें — आवेदन क्रमांक और आपका निजी लिंक तुरंत मिलेगा।</li>
        <li><strong>2.</strong> आवेदन की प्रति <strong>डाउनलोड करें → प्रिंट करें → नीचे हाथ से हस्ताक्षर करें</strong>{" "}(<a className="font-bold text-[#176447] underline" href="/forms/SSF-Internship-Application-Form.pdf" download>खाली फॉर्म PDF</a>, जमा करने के बाद आपकी भरी हुई प्रति भी मिलेगी)।</li>
        <li><strong>3.</strong> हस्ताक्षर किया हुआ फॉर्म <strong>ईमेल पर भेजें</strong> — <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org?subject=Internship%20application%20-%20signed%20copy">info@swastiksrijan.org</a>{" "}(फोटो या स्कैन भी चलेगा, बस नाम और आवेदन क्रमांक साफ़ दिखे)। ईमेल न हो तो WhatsApp <a className="font-bold text-[#176447] underline" href="https://wa.me/919718346691" target="_blank" rel="noreferrer">+91 97183 46691</a> पर भेजें।</li>
      </ol>
      <p className="mb-2 text-xs leading-relaxed text-zinc-600">नीचे अपना नाम और स्थान उसी तरह लिखें जैसे प्रिंट की गई प्रति पर हस्ताक्षर के साथ लिखेंगे — यह प्रिंट प्रति पर छप जाएगा।</p>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Applicant name — as you will sign / आवेदक का नाम" required><Input value={form.signedName} onChange={e => update("signedName", e.target.value)} placeholder={form.fullName || "Your full name"} /></Field>
        <Field label="Place / स्थान"><Input value={form.signedPlace} onChange={e => update("signedPlace", e.target.value)} placeholder="City / village" /></Field>
      </div>

      <FormNote>We use your name, contact details, education information and CV to review and administer this application. Access is restricted to authorised team members; data is not sold. A profile photo is optional and may be requested separately after selection if an ID card is needed. Do not upload Aadhaar, PAN or any government identity document here. For privacy questions, correction or deletion requests, write to info@swastiksrijan.org. Applicants under 18 must provide parent/guardian consent — the fields appear once a date of birth under 18 is entered.</FormNote>
      <label className="flex items-start gap-3 text-sm text-zinc-600 leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#176447]" checked={privacyConsent} onChange={e => setPrivacyConsent(e.target.checked)} /><span>I have read the application privacy notice above and agree that SSF may use the information I submit to assess and respond to this internship application. <strong className="text-red-600">*</strong></span></label>
      <label className="flex items-start gap-3 text-sm text-zinc-600 leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#176447]" checked={unpaidAck} onChange={e => setUnpaidAck(e.target.checked)} /><span>मैं समझता/समझती हूँ कि यह Internship निःशुल्क और अवैतनिक है — SSF कोई शुल्क नहीं लेता, कोई stipend/वेतन/भत्ता नहीं देता, और यात्रा, भोजन, आवास तथा अन्य खर्च मैं स्वयं वहन करूँगा/करूँगी। <strong className="text-red-600">*</strong></span></label>
      {error && <Alert tone="error">{error}</Alert>}
      <p className="text-sm leading-relaxed text-zinc-600">
        ऑनलाइन आवेदन में दिक्कत हो तो यही फॉर्म भरकर भेजें:{" "}
        <a className="font-bold text-[#176447] underline" href="/forms/SSF-Internship-Application-Form.pdf" download>आवेदन फॉर्म (PDF) डाउनलोड करें</a>
        {" "}· ईमेल <a className="font-bold text-[#176447] underline" href="mailto:info@swastiksrijan.org">info@swastiksrijan.org</a>
        {" "}· WhatsApp <a className="font-bold text-[#176447] underline" href="https://wa.me/919718346691" target="_blank" rel="noreferrer">+91 97183 46691</a>
      </p>
      <SubmitButton busy={status === "submitting"} busyLabel="Submitting securely…">Submit Internship Application <FaArrowRight /></SubmitButton>
    </form>
  </div>;
}
