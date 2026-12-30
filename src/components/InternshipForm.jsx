import { useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { ENDPOINTS } from "../config/api";
import { Alert, Field, FileField, FormHead, FormNote, Input, Select, SubmitButton, Textarea } from "./forms/FormUI";
import InternshipApplicationReceipt from "./InternshipApplicationReceipt";

const INITIAL = {
  fullName: "", email: "", countryCode: "+91", phone: "", college: "", course: "",
  programmeType: "internship", internshipType: "", mode: "", duration: "",
  state: "", district: "", availability: "", skills: "", portfolio: "", startDate: "", message: ""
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

const POLICY_VERSION = "internship-policy-2026-11-26";

export default function InternshipForm({ onClose, defaultRole = "", defaultProgramme = "" }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    internshipType: defaultRole,
    programmeType: defaultProgramme || INITIAL.programmeType,
  }));
  const [resume, setResume] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [unpaidAck, setUnpaidAck] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const update = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.fullName.trim().length < 3) return setError("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid mobile number.");
    const academic = form.programmeType === "internship" || form.programmeType === "fellowship";
    if (academic && !form.college.trim()) return setError("Please enter your college / institution.");
    if (academic && !form.course.trim()) return setError("Please enter your course / qualification.");
    if (!form.programmeType) return setError("Please select the programme you are applying for.");
    if (!form.internshipType) return setError("Please select the department you want to work with.");
    if (!form.mode) return setError("Please select how you would like to work — online, field, on-site or hybrid.");
    if (!form.duration) return setError("Please select your preferred duration.");
    if (form.programmeType !== "volunteering" && !resume) return setError("Please upload your resume — a PDF, or a clear photo of it from your phone.");
    if (resume && resume.size > 5 * 1024 * 1024) return setError("Resume must be 5 MB or smaller.");
    if (profilePhoto && profilePhoto.size > 2 * 1024 * 1024) return setError("Profile photo must be 2 MB or smaller.");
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
      if (resume) data.append("resume", resume);
      if (profilePhoto) data.append("profile_photo", profilePhoto);
      data.append("policy_ack", "true");
      data.append("policy_version", POLICY_VERSION);
      const response = await fetch(ENDPOINTS.INTERNSHIP, { method: "POST", body: data, signal: controller.signal });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to submit right now. Please try again.");
      setReceipt({
        applicationNo: result?.data?.applicationNo || "",
        submittedAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        data: { ...form },
        resumeName: resume?.name || "",
        photoName: profilePhoto?.name || "",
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
      <p className="mt-1">SSF किसी भी चरण पर कोई शुल्क नहीं लेता और कोई stipend, वेतन या भत्ता नहीं देता। यात्रा, भोजन, आवास, इंटरनेट और अन्य खर्च आप स्वयं वहन करेंगे। किसी व्यक्तिगत खाते/UPI पर पैसा न भेजें — SSF कभी पैसे नहीं मांगता; ऐसी मांग होने पर swastiksrijanfoundation@gmail.com पर सूचित करें।</p>
    </div>
    <form onSubmit={submit} className="ssf-form mt-6" noValidate>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Full Name" required><Input value={form.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Your full name" autoComplete="name" /></Field>
        <Field label="Email Address" required><Input type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
      </div>
      <Field label="Mobile Number" required>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-2">
          <Select value={form.countryCode} onChange={e => update("countryCode", e.target.value)}><option>+91</option><option>+1</option><option>+44</option><option>+61</option><option>+971</option></Select>
          <Input type="tel" inputMode="numeric" value={form.phone} onChange={e => update("phone", e.target.value.replace(/\D/g, ""))} placeholder="Enter mobile number" autoComplete="tel-national" />
        </div>
      </Field>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Applying For" required><Select value={form.programmeType} onChange={e => update("programmeType", e.target.value)}>{programmes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
        <Field label="Department / कार्य-विभाग" required><Select value={form.internshipType} onChange={e => update("internshipType", e.target.value)}><option value="">Select department</option>{departments.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="College / Institution (internship & fellowship)" required={form.programmeType === "internship" || form.programmeType === "fellowship"}><Input value={form.college} onChange={e => update("college", e.target.value)} placeholder="College / university / institution (if applicable)" /></Field>
        <Field label="Course / Qualification (internship & fellowship)" required={form.programmeType === "internship" || form.programmeType === "fellowship"}><Input value={form.course} onChange={e => update("course", e.target.value)} placeholder="e.g. BCA, MBA, B.Tech" /></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="State / राज्य" required><Input value={form.state} onChange={e => update("state", e.target.value)} placeholder="e.g. Madhya Pradesh" autoComplete="address-level1" /></Field>
        <Field label="District / City"><Input value={form.district} onChange={e => update("district", e.target.value)} placeholder="e.g. Rewa / Prayagraj / Patna" autoComplete="address-level2" /></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="How will you work?" required><Select value={form.mode} onChange={e => update("mode", e.target.value)}><option value="">Select mode</option>{modes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Select></Field>
        <Field label="Preferred Duration" required><Select value={form.duration} onChange={e => update("duration", e.target.value)}><option value="">Select duration</option><option>15 days</option><option>30 days</option><option>45–60 days</option><option>3 months</option><option>6 months</option><option>Flexible</option></Select></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Time available each week"><Select value={form.availability} onChange={e => update("availability", e.target.value)}><option value="">Select availability</option><option>Up to 5 hours</option><option>5–10 hours</option><option>10–20 hours</option><option>20–30 hours</option><option>Full time</option></Select></Field>
        <Field label="Preferred Start Date"><Input type="date" value={form.startDate} onChange={e => update("startDate", e.target.value)} /></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <Field label="Skills / कौशल"><Input value={form.skills} onChange={e => update("skills", e.target.value)} placeholder="e.g. writing, design, data, computer, fieldwork" /></Field>
        <Field label="Portfolio / Work Link"><Input value={form.portfolio} onChange={e => update("portfolio", e.target.value)} placeholder="Optional — Drive, GitHub, LinkedIn or blog link" /></Field>
      </div>
      <div className="ssf-form-grid ssf-form-grid-2">
        <FileField label="Resume / CV (not required for volunteering)" required={form.programmeType !== "volunteering"} accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hint="PDF, DOC or DOCX — or a clear photo of your CV from the phone · maximum 5 MB" onChange={e => setResume(e.target.files?.[0] || null)} />
        <FileField label="Profile Photo" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hint="Optional · JPG, PNG or WebP · max 2MB · requested only if needed after selection for an ID card" onChange={e => setProfilePhoto(e.target.files?.[0] || null)} />
      </div>
      <Field label="Why do you want to work with SSF? / आप SSF के साथ क्यों जुड़ना चाहते हैं?"><Textarea rows={4} value={form.message} onChange={e => update("message", e.target.value)} placeholder="अपनी रुचि, कौशल और अपेक्षाएँ लिखें।" /></Field>
      <FormNote>We use your name, contact details, education information and CV to review and administer this application. Access is restricted to authorised team members; data is not sold. A profile photo is optional and may be requested separately after selection if an ID card is needed. Do not upload Aadhaar, PAN or any government identity document here. For privacy questions, correction or deletion requests, write to info@swastiksrijan.org. Applicants under 18 must arrange written parent/guardian consent before any internship activity.</FormNote>
      <label className="flex items-start gap-3 text-sm text-zinc-600 leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#176447]" checked={privacyConsent} onChange={e => setPrivacyConsent(e.target.checked)} /><span>I have read the application privacy notice above and agree that SSF may use the information I submit to assess and respond to this internship application. <strong className="text-red-600">*</strong></span></label>
      <label className="flex items-start gap-3 text-sm text-zinc-600 leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#176447]" checked={unpaidAck} onChange={e => setUnpaidAck(e.target.checked)} /><span>मैं समझता/समझती हूँ कि यह Internship निःशुल्क और अवैतनिक है — SSF कोई शुल्क नहीं लेता, कोई stipend/वेतन/भत्ता नहीं देता, और यात्रा, भोजन, आवास तथा अन्य खर्च मैं स्वयं वहन करूँगा/करूँगी। <strong className="text-red-600">*</strong></span></label>
      {status === "error" && <Alert tone="error">{error}</Alert>}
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
