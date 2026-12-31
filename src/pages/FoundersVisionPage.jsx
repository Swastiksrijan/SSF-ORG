// The founder's vision as a normal site page: same header, footer and language
// toggle as every other page, so it no longer lives as a separate mini-site.
import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { FaArrowRight, FaHeart, FaQuoteLeft } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { FOUNDERS_VISION_SECTIONS, FOUNDER_QUOTE, VISION_CHIPS } from "../data/foundersVision";

const EYEBROW = {
  vision: "दृष्टि एवं उद्देश्य · Vision & Mission",
  model: "मॉडल · The Model",
  approach: "कार्यशैली · How We Work",
  livelihood: "आजीविका · Livelihood",
  rewa: "विस्तार · Reach",
  promise: "वचन · Our Promise",
  idea: "विचार · The Idea",
  participate: "अवसर · Ways to Participate",
  call: "आह्वान · A Call to Action",
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

export default function FoundersVisionPage() {
  return (
    <div className="bg-white">
      <PageHero
        image="/images/real/village-community-center.webp"
        title="Founder's Vision"
        subtitle="A resolve for self-reliant families, a prosperous society and an empowered India."
        hindiSubtitle="संस्थापक की दृष्टि"
      >
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-2.5">
          {VISION_CHIPS.map((chip) => (
            <span key={chip} className="rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-[11px] font-semibold tracking-wide text-white/90 backdrop-blur-sm">
              {chip}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="relative -mt-10 pb-4">
        <div className="mx-auto max-w-6xl px-5">
          <motion.figure
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="grid gap-0 overflow-hidden rounded-2xl border border-[#E4EAF0] bg-white shadow-[0_18px_50px_-30px_rgba(11,39,64,0.55)] md:grid-cols-[220px_1fr]"
          >
            <div className="relative min-h-[220px] bg-[#0B2740]">
              <img src="/Teams_Images/founder-ramesh-pandey.jpg" alt="Ramesh Pandey, Founder & President" className="h-full w-full object-cover object-top" loading="lazy" />
              <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#D6B56D] via-[#F7A814] to-[#174B3A]" />
            </div>
            <div className="p-6 sm:p-9">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#B8860B]">संस्थापक · The Founder</p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B2740]">रमेश पाण्डेय · Ramesh Pandey</h2>
              <p className="text-sm font-semibold text-[#174B3A]">{FOUNDER_QUOTE.role}</p>
              <FaQuoteLeft className="mt-5 text-[#D6B56D]" aria-hidden />
              <blockquote className="mt-3 space-y-2">
                <p className="text-[15px] leading-relaxed text-[#33465C]">{FOUNDER_QUOTE.hindi}</p>
                <p className="text-sm italic leading-relaxed text-[#5A6B7D]">{FOUNDER_QUOTE.english}</p>
              </blockquote>
            </div>
          </motion.figure>
        </div>
      </section>

      <nav aria-label="Sections of the founder's vision" className="sticky top-[var(--ssf-header-h)] z-20 border-y border-[#E4EAF0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
          {FOUNDERS_VISION_SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="whitespace-nowrap rounded-full border border-[#DCE4EC] px-3.5 py-1.5 text-xs font-semibold text-[#12345A] transition hover:border-[#174B3A] hover:text-[#174B3A]">
              {EYEBROW[section.id] || section.id}
            </a>
          ))}
        </div>
      </nav>

      {FOUNDERS_VISION_SECTIONS.map((section, index) => (
        <section key={section.id} id={section.id} className={`scroll-mt-[calc(var(--ssf-header-h)+60px)] ${index % 2 === 0 ? "bg-white py-14" : "bg-[#F6F9FB] py-14"}`}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} variants={fadeUp} className="mx-auto max-w-4xl px-5">
            <div className="flex items-center gap-3">
              <span className="h-8 w-1 rounded-full bg-gradient-to-b from-[#D6B56D] to-[#174B3A]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#B8860B]">{EYEBROW[section.id] || "दृष्टि"}</p>
            </div>
            <h2 className="mt-4 font-serif text-2xl font-bold leading-snug text-[#0B2740] sm:text-[28px]">{section.title}</h2>
            <div className="mt-5 space-y-4">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="text-[15px] leading-[1.85] text-[#3C4F63]">{paragraph}</p>
              ))}
            </div>

            {section.cards?.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {section.cards.map((card) => (
                  <article key={card.title} className="group rounded-xl border border-[#E4EAF0] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#C9B27A] hover:shadow-[0_16px_40px_-30px_rgba(11,39,64,0.6)]">
                    <h3 className="font-serif text-lg font-bold text-[#0B2740]">{card.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#5A6B7D]">{card.text}</p>
                  </article>
                ))}
              </div>
            )}
          </motion.div>
        </section>
      ))}

      <section className="bg-[#0B2740] py-16">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D6B56D]">सेवा • सृजन • सद्भाव</p>
          <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">इस संकल्प का हिस्सा बनिए · Be part of this resolve</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/75">
            Every form of support — time, skill, resources or partnership — carries this work forward.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/Members" className="inline-flex items-center gap-2 rounded-xl bg-[#F7A814] px-6 py-3 text-sm font-bold text-[#0B2740] transition hover:bg-[#ffb733]">
              Join SSF <FaArrowRight />
            </Link>
            <Link to="/Donate" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              <FaHeart /> Donate
            </Link>
            <Link to="/Founder" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              Founder's profile
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
