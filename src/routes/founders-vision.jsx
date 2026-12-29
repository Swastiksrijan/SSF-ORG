import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

function FounderVisionPage() {
  const frameRef = useRef(null);
  const [frameHeight, setFrameHeight] = useState(1800);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "ssf-founders-vision-height") return;

      const nextHeight = Number(event.data.height);
      if (Number.isFinite(nextHeight) && nextHeight > 0) {
        setFrameHeight(Math.max(1200, nextHeight));
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <section className="w-full bg-[#fbf6ec]">
      <iframe
        ref={frameRef}
        title="Founder’s Vision — Swastik Srijan Foundation Samiti"
        src="/founders-vision.html?embed=1"
        onLoad={() => {
          frameRef.current?.contentWindow?.postMessage(
            { type: "ssf-founders-vision-request-height" },
            window.location.origin
          );
        }}
        style={{ display: "block", width: "100%", height: `${frameHeight}px`, border: 0 }}
        scrolling="no"
      />
    </section>
  );
}

export const Route = createFileRoute("/founders-vision")({
  component: FounderVisionPage,
});
