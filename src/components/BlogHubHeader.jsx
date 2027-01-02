import { useState } from "react";

function findAndScroll(queries) {
  if (typeof document === "undefined" || !queries?.length) return;
  const terms = Array.isArray(queries) ? queries : [queries];
  const elements = Array.from(document.querySelectorAll("h1,h2,h3,h4,p,article,section"));

  for (const term of terms) {
    const match = elements.find((el) => el.textContent?.toLowerCase().includes(term.toLowerCase()));
    if (match) {
      match.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
  }
}

export default function BlogHubHeader() {
  const [query, setQuery] = useState("");

  const submit = (event) => {
    event.preventDefault();
    findAndScroll(query.trim());
  };

  return (
    <section className="mx-auto mb-12 w-full max-w-7xl">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.11] via-white/[0.045] to-transparent p-4 shadow-2xl sm:rounded-[2rem] sm:p-7 lg:p-9">
        <div className="pointer-events-none absolute -left-20 -top-28 h-64 w-64 rounded-full bg-white/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full bg-white/[0.06] blur-3xl" />

        <div className="relative mx-auto w-full max-w-4xl text-center">
          <div className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/30 px-3.5 py-2 text-xs text-white/70 shadow-lg sm:px-4 sm:text-sm">
            <span className="h-2 w-2 shrink-0 rounded-full bg-white/80" />
            <span className="truncate">Swastik Srijan Foundation • Blog &amp; Knowledge Hub</span>
          </div>

          <h2 className="mt-5 text-3xl font-black leading-tight tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">ज्ञान • जागरूकता • सेवा • सृजन</h2>

          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-white/70 sm:mt-5 sm:text-lg sm:leading-8">
            <span className="font-semibold text-white">हर दिन कुछ नया सीखें</span> — उपयोगी जानकारी, डिजिटल सुरक्षा, शिक्षा, स्वास्थ्य, पर्यावरण और सामाजिक पहल से जुड़ी कहानियाँ एक जगह।
          </p>

          <form onSubmit={submit} className="mx-auto mt-6 w-full max-w-2xl sm:mt-8">
            <div className="flex min-h-14 w-full items-center gap-1.5 rounded-2xl border border-white/15 bg-black/45 p-1.5 shadow-xl backdrop-blur-sm focus-within:border-white/35 sm:gap-2">
              <span className="hidden pl-2 text-lg text-white/45 sm:block sm:pl-3">🔍</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Story खोजें… जैसे OTP, शिक्षा, पर्यावरण"
                aria-label="Blog story search"
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-white/40 sm:text-base"
              />
              <button type="submit" className="shrink-0 rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:bg-white/90 active:scale-[0.98] sm:px-5 sm:text-base">खोजें</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

