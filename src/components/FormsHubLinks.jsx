import { Link } from "@tanstack/react-router";

// Every stream has exactly one form, and one page that opens all of them:
// /GetInvolved. This band puts that page at the top and the bottom of each
// single-form page so a visitor never has to hunt for the right form.
const FORMS = [
  { id: "volunteer", label: "स्वयंसेवक", en: "Volunteer" },
  { id: "member", label: "सदस्यता", en: "Membership" },
  { id: "internship", label: "इंटर्नशिप", en: "Internship" },
  { id: "donor", label: "दान / दाता", en: "Donation" },
  { id: "partner", label: "साझेदारी / CSR", en: "Partnership" },
  { id: "movement", label: "आंदोलन से जुड़ें", en: "Movement" },
];

export default function FormsHubLinks({ current, tone = "light" }) {
  const onDark = tone === "dark";
  return (
    <section
      aria-label="All forms"
      className={onDark ? "border-y border-white/15 bg-[#0B2942] px-4 py-4 sm:px-6" : "border-y border-[#EAF0F6] bg-[#F7FAFC] px-4 py-4 sm:px-6"}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 sm:gap-3">
        <span className={`w-full text-center text-[11px] font-black uppercase tracking-[0.18em] sm:w-auto sm:text-left ${onDark ? "text-[#F7A814]" : "text-[#176447]"}`}>
          सभी फॉर्म एक जगह
        </span>
        {FORMS.map((form) => (
          <Link
            key={form.id}
            to="/GetInvolved"
            hash={form.id}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition ${
              form.id === current
                ? onDark
                  ? "border-[#F7A814] bg-[#F7A814] text-[#0B2942]"
                  : "border-[#176447] bg-[#176447] text-white"
                : onDark
                  ? "border-white/20 bg-white/10 text-white hover:border-[#F7A814] hover:text-[#F7A814]"
                  : "border-[#12345A]/15 bg-white text-[#12345A] hover:border-[#176447] hover:text-[#176447]"
            }`}
          >
            {form.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
