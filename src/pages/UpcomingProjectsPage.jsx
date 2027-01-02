import { Link } from "@tanstack/react-router";
import { FaArrowRight, FaCheckCircle, FaHandshake, FaInfoCircle } from "react-icons/fa";
import { UPCOMING_PROJECTS } from "../data/upcomingProjects";

const STAGES = [
  ["01", "Announced", "The project is named publicly and its purpose is written down. Nothing is committed."],
  ["02", "Feasibility & permissions", "Site, demand, cost and statutory requirements are studied and a detailed project report is prepared."],
  ["03", "Funding & partnership", "Resources, written partnerships and a running-cost plan are secured before any work starts."],
  ["04", "Pilot", "A small version runs, is measured and is reviewed honestly."],
  ["05", "Running", "Only then does the project appear as current work on Our Initiatives and Impact."],
];

export default function UpcomingProjectsPage() {
  return (
    <main className="bg-white text-[#12345A]">
      <section className="relative overflow-hidden bg-[#071d33] px-5 pb-16 pt-28 text-white sm:px-8 sm:pb-20 sm:pt-36">
        <div className="absolute inset-0 opacity-[.12]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.2) 1px,transparent 1px)", backgroundSize: "42px 42px" }} />
        <div className="relative mx-auto max-w-5xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD27A]/40 bg-white/10 px-4 py-2 text-[10px] font-extrabold tracking-[.08em] text-[#FFD27A]">आगामी परियोजनाएँ · Announced, not started</span>
          <h1 className="mt-7 text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">Upcoming <span className="text-[#F7A814]">Projects</span></h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80 sm:text-xl">The register of what the Foundation has announced and has not started. What is running today is listed separately on <Link to="/OurInitiatives" className="font-bold text-[#FFD27A] underline underline-offset-4">Our Initiatives</Link>.</p>
          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#FFD27A]/30 bg-[#FFD27A]/10 p-5 text-sm leading-7 text-white/85">
            <FaInfoCircle className="mt-1 shrink-0 text-[#FFD27A]" />
            <p>Nothing on this page is running, funded or approved. No land, construction, permission, trainer, equipment or launch date is confirmed for any project below. Each card states what is still missing.</p>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-5 lg:grid-cols-3">
            {UPCOMING_PROJECTS.map((p) => (
              <article key={p.slug} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="w-fit rounded-full bg-[#fff6df] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a641c]">{p.status}</span>
                <h2 className="mt-4 text-lg font-black leading-snug text-[#12345A]">{p.title}</h2>
                <p className="mt-1 text-sm font-bold text-[#176447]">{p.hindi}</p>
                <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[.14em] text-slate-400">{p.area}</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">{p.text}</p>
                <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#176447]">Still needed</p>
                <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-600">
                  {p.needs.map((n) => (
                    <li key={n} className="flex gap-2"><FaCheckCircle className="mt-1 shrink-0 text-slate-300" />{n}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f5f8fb] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#176447]">How a project moves forward</p>
          <h2 className="mt-3 text-3xl font-black text-[#12345A] sm:text-4xl">Five stages, in this order</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">A project is only described as current work after it reaches the last stage. This is how a reader can tell a plan from a programme.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map(([n, title, text]) => (
              <article key={n} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="text-sm font-black text-[#F7A814]">{n}</span>
                <h3 className="mt-2 text-base font-extrabold text-[#12345A]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-black text-[#12345A]">Where this list comes from</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">Every project here is part of the Bharat Vikas Model — the Foundation’s long-term plan for education, skills, health, environment and rural development. This page is that plan’s project register.</p>
            <Link to="/BharatVikasModel" className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-[#176447] underline underline-offset-4">Read the full model <FaArrowRight className="text-[10px]" /></Link>
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-black text-[#12345A]">What is running instead</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">Learning support, health and awareness camps, digital help, internships and volunteer programmes are described programme by programme, with their real limits.</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-extrabold text-[#176447]">
              <Link to="/OurInitiatives" className="underline underline-offset-4">Our Initiatives</Link>
              <Link to="/Impact" className="underline underline-offset-4">Impact</Link>
            </div>
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-black text-[#12345A]">Support one of these</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">A CSR team or a donor can fund a defined stage — feasibility, equipment, a trainer or a pilot — instead of an open-ended promise.</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-extrabold text-[#176447]">
              <Link to="/CSRPartnership" className="underline underline-offset-4">CSR partnership</Link>
              <Link to="/Contact" className="underline underline-offset-4">Talk to us</Link>
            </div>
          </article>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center gap-3 rounded-2xl bg-[#eaf3ef] p-5 text-sm leading-7 text-slate-700">
          <FaHandshake className="text-[#176447]" />
          <p>Nothing here carries a date or a budget. Both follow the feasibility work and the funding that actually arrives.</p>
        </div>
      </section>
    </main>
  );
}
