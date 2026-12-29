import { useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaClock, FaUsers } from "react-icons/fa";
import { API_BASE_URL } from "../config/api";
import { CONTACT_INFO } from "../config/contact";
import { CAMPAIGN_FALLBACK, DONATION_PURPOSE, findCampaign } from "../data/campaigns";

const RAZORPAY_PAGE = CONTACT_INFO.social.razorpay;
const PRESETS = [500, 1000, 2500];

const inr = (value) =>
  Number(value || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const timeAgo = (iso) => {
  if (!iso) return null;
  const stamp = new Date(iso);
  if (Number.isNaN(stamp.getTime())) return null;
  return stamp.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

/**
 * Live campaign collection panel. Figures come from /api/public/campaigns, which
 * sums only payments an administrator has marked confirmed, so the bar moves on
 * its own as the donor register is updated.
 */
export default function CampaignLiveProgress({ slug = "education-dadar-pilot", title = "इस अभियान को सहयोग दें" }) {
  const [data, setData] = useState(CAMPAIGN_FALLBACK);
  const [state, setState] = useState("loading");
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/public/campaigns`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Campaign progress request failed (${response.status}).`);
        const payload = await response.json();
        if (!Array.isArray(payload?.campaigns)) throw new Error("Campaign progress response is invalid.");
        if (!mounted.current) return;
        setData(payload);
        setState("ready");
      } catch (error) {
        if (error.name === "AbortError" || !mounted.current) return;
        console.error("Campaign progress unavailable:", error);
        setState((current) => (current === "ready" ? "stale" : "unavailable"));
      }
    };

    load();
    const timer = setInterval(load, 60000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      mounted.current = false;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const campaign = findCampaign(data, slug) || CAMPAIGN_FALLBACK.campaigns[0];
  const percent = campaign.goalPublished ? Math.min(Math.max(Number(campaign.percent) || 0, 0), 100) : 0;
  const started = Number(campaign.raised) > 0;
  const purpose = encodeURIComponent(DONATION_PURPOSE[slug] || "General Donation");
  const donorLink = (amount) => `/Donor?purpose=${purpose}${amount ? `&amount=${amount}` : ""}`;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#DCE5EC] bg-white p-6 shadow-xl shadow-[#12345A]/10 sm:p-8">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#176447] via-[#2E9E6B] to-[#F7A814]" aria-hidden="true" />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#176447]">{title}</p>
          <h3 className="mt-2 font-serif text-lg font-bold leading-7 text-[#12345A] sm:text-xl">{campaign.titleHi}</h3>
          <p className="text-sm font-semibold text-[#52616D]">{campaign.titleEn}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF5EF] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#176447]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#176447]/60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#176447]" />
          </span>
          लाइव
        </span>
      </div>

      <p className="mt-5 text-3xl font-black tabular-nums text-[#12345A] sm:text-4xl" aria-live="polite">
        {state === "ready" || started ? inr(campaign.raised) : inr(campaign.goalAmount)}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#52616D]">
        {state === "ready" || started ? (
          campaign.goalPublished ? (
            <>
              का सहयोग प्राप्त · लक्ष्य <span className="font-black text-[#12345A]">{inr(campaign.goalAmount)}</span>
            </>
          ) : (
            "का सहयोग प्राप्त · बजट स्वीकृति के बाद लक्ष्य प्रकाशित होगा"
          )
        ) : (
          <>
            पहले चरण का लक्ष्य · 3 महीने का बजट
          </>
        )}
      </p>

      {state === "ready" || started ? (
        <div className="mt-4">
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-[#EDF2F6]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
            aria-label="अभियान की प्रगति"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#176447] via-[#2E9E6B] to-[#F7A814] transition-[width] duration-1000 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="font-black text-[#12345A]">
              {campaign.goalPublished ? `${percent}% पूरा` : "लक्ष्य की प्रतीक्षा"}
            </span>
            <span className="font-semibold text-[#52616D]">
              {campaign.goalPublished && campaign.remaining !== null ? `अभी ${inr(campaign.remaining)} बाकी` : "—"}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#EDF2F6]">
          <div className="h-full w-0 rounded-full bg-gradient-to-r from-[#176447] to-[#F7A814]" />
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#F4F7FA] px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#52616D]">
            <FaUsers aria-hidden="true" /> सहयोगी
          </p>
          <p className="mt-1 text-lg font-black tabular-nums text-[#12345A]">{campaign.donors}</p>
        </div>
        <div className="rounded-2xl bg-[#F4F7FA] px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#52616D]">
            <FaClock aria-hidden="true" /> अंतिम अपडेट
          </p>
          <p className="mt-1 text-sm font-bold text-[#12345A]">
            {state === "ready" ? timeAgo(data.generatedAt) || "अभी" : state === "loading" ? "लोड हो रहा है…" : "उपलब्ध नहीं"}
          </p>
        </div>
      </div>

      {state !== "ready" && (
        <p className="mt-3 rounded-xl bg-[#FFF7E8] px-3 py-2 text-xs font-semibold leading-5 text-[#8A5B00]">
          लाइव आँकड़े अभी लोड नहीं हो पाए — कृपया पेज रीफ़्रेश करें। आपका सहयोग फिर भी दर्ज होगा।
        </p>
      )}

      <p className="mt-5 text-xs leading-5 text-[#52616D]">
        {started
          ? "आपका योगदान जुड़ते ही यह प्रगति अपने आप बढ़ती है — केवल पुष्टि किए गए भुगतान ही जोड़े जाते हैं।"
          : "अभी पहला सहयोग बाकी है — इस अभियान की शुरुआत आपके योगदान से हो सकती है।"}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {PRESETS.map((amount) => (
          <a
            key={amount}
            href={`${RAZORPAY_PAGE}?amount=${amount}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#DCE5EC] bg-white px-2 py-3 text-center text-sm font-black text-[#12345A] transition hover:border-[#176447] hover:bg-[#EAF5EF]"
            aria-label={`₹${amount} का सहयोग करें`}
          >
            ₹{amount.toLocaleString("en-IN")}
          </a>
        ))}
      </div>

      <a
        href={donorLink()}
        className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#176447] px-5 py-3 font-black text-white transition hover:bg-[#12345A]"
      >
        <FaCheckCircle aria-hidden="true" /> रसीद व दान रजिस्टर में दर्ज करें
      </a>
      <p className="mt-2 text-center text-[11px] font-semibold leading-4 text-[#52616D]">
        Razorpay से भुगतान के बाद विवरण भरें — इससे आपका दान इस अभियान में गिना जाएगा और रसीद बनेगी।
      </p>
    </div>
  );
}
