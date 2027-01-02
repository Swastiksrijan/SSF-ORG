import { useState } from "react";
import { Play } from "lucide-react";

/**
 * Click-to-play YouTube embed. The poster is served from our own images so the
 * page makes no request to Google until the visitor presses play, and the player
 * itself is the no-cookie host.
 */
export default function VideoEmbed({ id, poster, title, caption, className = "" }) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className={`overflow-hidden rounded-2xl border border-slate-200 bg-[#04101d] ${className}`}>
      <div className="relative aspect-video">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Play video: ${title}`}
          >
            <img src={poster} alt="" className="h-full w-full object-cover" loading="lazy" />
            <span aria-hidden="true" className="absolute inset-0 bg-[#04101d]/30 transition-colors group-hover:bg-[#04101d]/15" />
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F7A814] text-[#0b1b2b] shadow-2xl transition-transform group-hover:scale-105">
                <Play size={26} fill="currentColor" />
              </span>
            </span>
          </button>
        )}
      </div>
      {caption && <figcaption className="px-4 py-3 text-xs leading-5 text-slate-300">{caption}</figcaption>}
    </figure>
  );
}
