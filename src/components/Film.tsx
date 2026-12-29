import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { film, type SiteId } from "../data";
import { MOTION, useMedia } from "./motion";

/** A site or a product in use. It loads near the screen and only plays while it is seen. */
export const Film = ({ id, name, tall, still }: {
  id: SiteId;
  name: string;
  /** A phone recording: it fills the height of its frame. */
  tall?: boolean;
  /** Another screen is covering it, so it waits. */
  still?: boolean;
}) => {
  const [t] = useTranslation("global");
  const video = useRef<HTMLVideoElement>(null);
  const moves = useMedia(MOTION);
  const [wanted, setWanted] = useState(moves);
  const [playing, setPlaying] = useState(false);
  const { src, poster } = film(id);

  useEffect(() => {
    const el = video.current!;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && wanted && !still) el.play().catch(() => undefined);
      else el.pause();
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, [wanted, still]);

  return (
    <div className={tall ? "h-full" : "relative"}>
      <video
        ref={video} src={src} poster={poster} width={tall ? 720 : 1200} height={tall ? 1280 : 750} muted loop playsInline preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        className={tall ? "h-full w-auto" : "aspect-[16/10] w-full object-cover"} aria-hidden tabIndex={-1}
      />
      <button
        type="button"
        onClick={() => { setWanted(!playing); if (playing) video.current!.pause(); else video.current!.play().catch(() => undefined); }}
        aria-label={playing ? t("cases.pause") : t("cases.play", { name })}
        className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-ink bg-white transition-colors duration-200 hover:bg-sky"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>{playing ? <path d="M4 3h4v14H4zM12 3h4v14h-4z" /> : <path d="M5 2.5v15l12-7.5z" />}</svg>
      </button>
    </div>
  );
};
