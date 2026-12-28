import { Link } from "@tanstack/react-router";
import {
  FaArrowRight,
  FaBookOpen,
  FaBuilding,
  FaCalendarAlt,
  FaHandsHelping,
  FaLeaf,
  FaMapMarkerAlt,
  FaQuoteLeft,
  FaSeedling,
  FaShieldAlt,
  FaUserTie,
  FaYoutube,
} from "react-icons/fa";
import OptimizedImage from "../components/OptimizedImage";

const FOUNDER_NAME = "Mr. Ramesh Pandey";
const FOUNDER_ROLE = "Founder & President";
const ORGANISATION = "Swastik Srijan Foundation Samiti";
const PORTRAIT = "/Teams_Images/founder-ramesh-pandey.jpg?v=2";

const facts = [
  { label: "Role", value: FOUNDER_ROLE, icon: FaUserTie },
  { label: "Born", value: "Dadar, Rewa, Madhya Pradesh", icon: FaMapMarkerAlt },
  { label: "Founded", value: "December 2013", icon: FaCalendarAlt },
  { label: "Service reach", value: "Across India", icon: FaBuilding },
];

const chapters = [
  {
    id: "journey",
    no: "01",
    title: "A Journey Rooted in Values and Social Responsibility",
    hindi: "मूल्यों और सामाजिक उत्तरदायित्व में जड़ें",
    paragraphs: [
      "Mr. Ramesh Pandey comes from an agricultural family with a longstanding tradition of compassion, social responsibility and helping others without expecting anything in return.",
      "Growing up in a rural environment, he developed an understanding of agriculture, community relationships and the everyday realities of ordinary people.",
      "A graduate by education, he has also been associated with agricultural work. His experiences across different environments, including Delhi and Mumbai, broadened his understanding of society, people and the challenges faced by communities.",
      "His outlook has been shaped by personal experiences, independent thinking, respect for human dignity and a belief in contributing positively to society.",
    ],
  },
  {
    id: "outlook",
    no: "02",
    title: "Life Experiences and Independent Outlook",
    hindi: "जीवन अनुभव और स्वतंत्र दृष्टिकोण",
    paragraphs: [
      "Rather than pursuing a conventional path centred on positions or recognition, Mr. Pandey has preferred to maintain an independent approach to life and social contribution.",
      "His interest in public affairs and social issues has remained, while his decision has been to work outside active electoral politics.",
      "He believes that respect should extend to everyone, regardless of background, position, opinion or circumstances.",
    ],
  },
  {
    id: "mission",
    no: "03",
    title: "The Beginning of a Social Mission",
    hindi: "सामाजिक मिशन की शुरुआत",
    paragraphs: [
      "In December 2013, these values and experiences contributed to the establishment of Swastik Srijan Foundation Samiti.",
      "The idea was simple: to create an independent institutional platform through which people could come together, understand genuine social needs and contribute according to their abilities and available resources.",
      "The Foundation was not conceived around personal recognition or exaggerated promises, but around practical efforts, collective participation and a commitment to meaningful social development.",
    ],
  },
];

const philosophy = [
  {
    title: "Humanity and Compassion",
    hindi: "मानवता एवं करुणा",
    text: "Recognising the difficulties of others and extending support wherever reasonably possible.",
    icon: FaHandsHelping,
  },
  {
    title: "Integrity and Independence",
    hindi: "सत्यनिष्ठा एवं स्वतंत्रता",
    text: "Maintaining personal principles, independent decisions and ethical conduct.",
    icon: FaShieldAlt,
  },
  {
    title: "Respect and Dignity",
    hindi: "सम्मान एवं गरिमा",
    text: "Respecting every individual regardless of social, economic or personal differences.",
    icon: FaUserTie,
  },
  {
    title: "Simplicity and Contentment",
    hindi: "सादगी एवं संतोष",
    text: "Valuing meaningful living over material recognition and unnecessary display.",
    icon: FaLeaf,
  },
  {
    title: "Collective Responsibility",
    hindi: "सामूहिक उत्तरदायित्व",
    text: "Encouraging cooperation, shared responsibility and participation.",
    icon: FaSeedling,
  },
  {
    title: "Continuous Learning",
    hindi: "निरंतर सीखना",
    text: "Remaining open to knowledge, experience and different perspectives.",
    icon: FaBookOpen,
  },
];

const closingChapters = [
  {
    id: "institutional-leadership",
    no: "05",
    title: "Institutional Leadership and Responsibilities",
    hindi: "संस्थागत नेतृत्व एवं उत्तरदायित्व",
    paragraphs: [
      "As Founder and President, Mr. Pandey provides leadership and direction to Swastik Srijan Foundation Samiti.",
      "His institutional focus includes education, digital learning, rural development, youth skill development, women and child welfare, sustainable livelihoods, agriculture, environmental protection and social awareness.",
      "The Foundation's activities are guided by its institutional objectives, available resources, community needs and opportunities for meaningful collaboration.",
    ],
  },
  {
    id: "vision",
    no: "06",
    title: "Vision for the Future",
    hindi: "भविष्य की दृष्टि",
    paragraphs: [
      "His vision is to contribute towards an inclusive and self-reliant society where people have access to opportunities, knowledge, dignity and the ability to participate in their own development.",
      "He believes that lasting progress requires awareness, mutual respect, responsible participation and consistent collective effort.",
    ],
  },
  {
    id: "personal-belief",
    no: "07",
    title: "A Personal Belief",
    hindi: "एक व्यक्तिगत विश्वास",
    paragraphs: [
      "Life is temporary, and positions, possessions and recognition do not remain forever. What matters is how we live, how we treat others and what positive contribution we make during our lifetime.",
      "For Mr. Pandey, respecting others, remaining true to one's principles and making sincere efforts for the common good are values worth preserving.",
    ],
  },
];

const sectionNav = [
  { id: "journey", label: "Journey" },
  { id: "outlook", label: "Outlook" },
  { id: "mission", label: "Mission" },
  { id: "philosophy", label: "Philosophy" },
  { id: "institutional-leadership", label: "Leadership" },
  { id: "vision", label: "Vision" },
  { id: "personal-belief", label: "Belief" },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: FOUNDER_NAME,
  jobTitle: FOUNDER_ROLE,
  description:
    "Founder and President of Swastik Srijan Foundation Samiti, a registered social development organisation established in December 2013 in Rewa, Madhya Pradesh.",
  image: `https://swastiksrijan.org${PORTRAIT}`,
  birthPlace: { "@type": "Place", name: "Dadar, Rewa District, Madhya Pradesh, India" },
  worksFor: {
    "@type": "NGO",
    name: ORGANISATION,
    url: "https://swastiksrijan.org/",
    foundingDate: "2013-12",
  },
  url: "https://swastiksrijan.org/Founder",
  knowsAbout: ["Education", "Rural development", "Youth skill development", "Women and child welfare", "Sustainable livelihoods"],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://swastiksrijan.org/" },
    { "@type": "ListItem", position: 2, name: "About", item: "https://swastiksrijan.org/About" },
    { "@type": "ListItem", position: 3, name: "Founder Profile", item: "https://swastiksrijan.org/Founder" },
  ],
};

const Chapter = ({ chapter }) => (
  <section id={chapter.id} className="scroll-mt-28 border-t border-[#E7EBEF] pt-10 first:border-0 first:pt-0">
    <div className="flex items-baseline gap-4">
      <span className="font-serif text-[13px] font-bold text-[#D5B66A]">{chapter.no}</span>
      <div>
        <h2 className="font-serif text-2xl font-bold leading-snug text-[#12345A] sm:text-[1.75rem]">{chapter.title}</h2>
        <p className="font-hindi mt-1.5 text-[14px] font-semibold text-[#8A96A0]">{chapter.hindi}</p>
      </div>
    </div>
    <div className="mt-5 space-y-4 text-[15.5px] leading-8 text-[#53616C] sm:text-base">
      {chapter.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
    </div>
  </section>
);

export default function FounderPage() {
  return (
    <div className="bg-[#FBFAF6]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Hero */}
      <section className="ssf-hero-offset relative isolate overflow-hidden bg-[#07192C] px-5 pb-16 text-white sm:px-8 md:pb-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(90%_100%_at_8%_8%,rgba(24,92,111,0.38)_0%,rgba(10,35,64,0.95)_46%,#07192C_100%)]" />
          <div className="absolute -right-36 -top-36 h-[30rem] w-[30rem] rounded-full border border-[#F7D88A]/10" />
          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border border-white/[0.07]" />
          <div className="absolute bottom-0 right-0 h-px w-[42%] bg-gradient-to-l from-[#F7D88A]/70 to-transparent" />
        </div>

        <div className="container mx-auto max-w-7xl pt-10 md:pt-14">
          <div className="flex flex-wrap items-center gap-3">
            <span className="h-px w-10 bg-[#D5B66A]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#F7D88A]">A life of public service</p>
            <span className="font-hindi text-[12px] font-semibold text-white/55">जनसेवा की यात्रा</span>
          </div>

          <div className="mt-9 grid items-center gap-12 lg:grid-cols-[1.18fr_0.82fr] lg:gap-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/50">Founder &amp; President · संस्थापक एवं अध्यक्ष</p>
              <h1 className="mt-4 max-w-3xl font-serif text-5xl font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.8rem]">
                Ramesh <span className="text-[#F7D88A]">Pandey</span>
              </h1>
              <div className="mt-5 flex items-center gap-3">
                <span className="h-px w-12 bg-[#F7D88A]" />
                <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#F7D88A]">{FOUNDER_ROLE}</p>
              </div>

              <blockquote className="mt-7 max-w-[620px] border-l border-[#F7D88A]/50 pl-5 text-[17px] leading-8 text-white/78 sm:text-[19px] sm:leading-9">
                “Meaningful progress begins when people come together with dignity,
                responsibility and a sincere desire to serve.”
              </blockquote>

              <p className="mt-6 max-w-[620px] text-[13.5px] font-semibold leading-6 text-white/55">
                Founded {ORGANISATION} in December 2013
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/"
                  hash="voice-of-thought"
                  className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#F7D88A] px-6 py-3 text-[13.5px] font-bold text-[#07192C] shadow-[0_12px_35px_-18px_rgba(247,216,138,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7D88A]"
                >
                  <FaYoutube className="text-lg text-[#C0360E]" aria-hidden="true" /> Watch his reflections
                  <FaArrowRight className="text-[12px] transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/About"
                  hash="founder-message"
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/20 px-6 py-3 text-[13.5px] font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F7D88A]/60 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  संस्थापक का संदेश
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[390px] lg:mx-0 lg:ml-auto">
              <div aria-hidden="true" className="absolute -left-5 top-8 h-[82%] w-px bg-gradient-to-b from-transparent via-[#F7D88A]/50 to-transparent" />
              <div aria-hidden="true" className="absolute -bottom-4 -right-4 h-28 w-28 rounded-br-[2.5rem] border-b border-r border-[#D5B66A]/60" />
              <div className="relative rounded-[2rem] border border-white/12 bg-white/[0.06] p-2.5 shadow-[0_35px_90px_-35px_rgba(0,0,0,0.85)] backdrop-blur-sm">
                <div className="relative aspect-[4/4.7] overflow-hidden rounded-[1.45rem] bg-[#12345A]">
                  <OptimizedImage
                    src={PORTRAIT}
                    alt={`${FOUNDER_NAME}, ${FOUNDER_ROLE} of ${ORGANISATION}`}
                    priority
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07192C]/90 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/75">Institutional leadership</p>
                    <span className="h-8 w-px bg-[#F7D88A]/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="border-b border-[#E7EBEF] bg-white px-5 py-8 sm:px-8">
        <div className="container mx-auto max-w-7xl">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex items-start gap-3 rounded-2xl border border-[#EDF1F3] bg-[#FBFAF6] px-4 py-3.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF3ED] text-[13px] text-[#176447]">
                  <fact.icon aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8A96A0]">{fact.label}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold leading-5 text-[#12345A]">{fact.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Contents */}
      <section className="sticky top-[var(--ssf-header-h)] z-20 border-b border-[#E7EBEF]/90 bg-[#FBFAF6]/95 px-5 py-3 backdrop-blur-md sm:px-8">
        <div className="container mx-auto max-w-7xl">
          <nav aria-label="Founder profile sections" className="scrollbar-hide flex gap-2 overflow-x-auto">
            {sectionNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="shrink-0 rounded-full border border-[#E1E6EA] bg-white px-3.5 py-2 text-[11.5px] font-bold text-[#53616C] transition hover:border-[#176447] hover:text-[#176447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Biography */}
      <section className="px-5 py-10 sm:px-8 md:py-14">
        <div className="container mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:gap-14">
            <article className="max-w-3xl space-y-10">
              {chapters.map((chapter) => (
                <Chapter key={chapter.id} chapter={chapter} />
              ))}

              {/* Philosophy */}
              <section id="philosophy" className="scroll-mt-28 border-t border-[#E7EBEF] pt-10">
                <div className="flex items-baseline gap-4">
                  <span className="font-serif text-[13px] font-bold text-[#D5B66A]">04</span>
                  <div>
                    <h2 className="font-serif text-2xl font-bold leading-snug text-[#12345A] sm:text-[1.75rem]">Leadership Philosophy</h2>
                    <p className="font-hindi mt-1.5 text-[14px] font-semibold text-[#8A96A0]">नेतृत्व दर्शन</p>
                  </div>
                </div>
                <p className="mt-5 text-[15.5px] leading-8 text-[#53616C]">His approach to life and institutional leadership is guided by:</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {philosophy.map((item) => (
                    <div key={item.title} className="rounded-2xl border border-[#E9EDF0] bg-white p-5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF3ED] text-[13px] text-[#176447]">
                        <item.icon aria-hidden="true" />
                      </span>
                      <h3 className="mt-3 text-[15px] font-bold text-[#12345A]">{item.title}</h3>
                      <p className="font-hindi mt-0.5 text-[12.5px] font-semibold text-[#176447]">{item.hindi}</p>
                      <p className="mt-2 text-[13.5px] leading-6 text-[#64727D]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </section>

              {closingChapters.map((chapter) => (
                <Chapter key={chapter.id} chapter={chapter} />
              ))}

              <div className="rounded-2xl border border-[#E7EBEF] border-l-[3px] border-l-[#D5B66A] bg-white px-6 py-6">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#8A96A0]">
                  Guiding belief · मार्गदर्शक विचार
                </p>
                <p className="mt-3 font-serif text-xl leading-relaxed text-[#12345A] sm:text-[1.4rem]">
                  The true value of life lies not merely in what we achieve for ourselves, but also in the
                  goodness we contribute to the lives of others.
                </p>
              </div>
            </article>

            <aside className="space-y-5">
              <div className="overflow-hidden rounded-2xl border border-[#E7EBEF] bg-white">
                <OptimizedImage
                  src={PORTRAIT}
                  alt={`Portrait of ${FOUNDER_NAME}, ${FOUNDER_ROLE}, ${ORGANISATION}`}
                  className="aspect-square w-full object-cover"
                />
                <div className="px-5 py-4">
                  <p className="text-[14px] font-bold text-[#12345A]">{FOUNDER_NAME}</p>
                  <p className="text-[12.5px] font-semibold text-[#176447]">{FOUNDER_ROLE}</p>
                  <p className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8A96A0]">
                    Institutional leadership · Since December 2013
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7EBEF] bg-white px-5 py-5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8A96A0]">Core values</p>
                <p className="mt-2 text-[13.5px] font-semibold leading-6 text-[#12345A]">
                  Service · Dignity · Integrity · Collective Progress
                </p>
              </div>

              <div className="rounded-2xl border border-[#E7EBEF] bg-[#FBFAF6] px-5 py-5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8A96A0]">Continue</p>
                <div className="mt-3 space-y-2.5 text-[13px] font-semibold">
                  <Link to="/About" hash="founder-message" className="flex items-center justify-between gap-3 text-[#12345A] hover:text-[#176447]">
                    A message from our Founder <FaArrowRight className="text-[10px]" aria-hidden="true" />
                  </Link>
                  <Link to="/" hash="voice-of-thought" className="flex items-center justify-between gap-3 text-[#12345A] hover:text-[#176447]">
                    Watch his reflections <FaArrowRight className="text-[10px]" aria-hidden="true" />
                  </Link>
                  <Link to="/Team" className="flex items-center justify-between gap-3 text-[#12345A] hover:text-[#176447]">
                    Leadership &amp; team <FaArrowRight className="text-[10px]" aria-hidden="true" />
                  </Link>
                  <Link to="/Journey" className="flex items-center justify-between gap-3 text-[#12345A] hover:text-[#176447]">
                    Institutional journey <FaArrowRight className="text-[10px]" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="border-t border-[#E7EBEF] bg-[linear-gradient(135deg,#FBFAF6_0%,#F3F6F3_55%,#F8F4EC_100%)] px-5 py-14 sm:px-8 md:py-16">
        <div className="container mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#176447]">Institutional record</p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#12345A] sm:text-3xl">
              The Foundation, its team and its journey
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] leading-7 text-[#53616C]">
              Governance, registered details, programme areas and the documented service timeline since
              December 2013.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/About"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#12345A] px-6 py-3 text-[14px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#176447]"
            >
              About the Foundation <FaArrowRight className="text-[12px]" aria-hidden="true" />
            </Link>
            <Link
              to="/Contact"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#12345A]/25 bg-white px-6 py-3 text-[14px] font-bold text-[#12345A] transition hover:-translate-y-0.5 hover:border-[#176447] hover:text-[#176447]"
            >
              Contact the Founder's office <FaArrowRight className="text-[12px]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
