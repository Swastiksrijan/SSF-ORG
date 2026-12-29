import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { CAMPAIGN_FALLBACK } from "../data/campaigns";

/**
 * Live campaign figures from /api/public/campaigns, refreshed every 60 seconds
 * and whenever the tab regains focus. Falls back to the static goals so the page
 * still reads correctly before the API answers (or if it never does).
 */
export default function useCampaignProgress() {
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

  return { data, state };
}
