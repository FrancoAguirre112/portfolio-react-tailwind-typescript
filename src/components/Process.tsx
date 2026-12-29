import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslation } from "react-i18next";
import { Title } from "./Bits";
import { MOTION, useMedia } from "./motion";

const STEPS = ["idea", "design", "code", "live"] as const;
/** Frames live in public/proceso: `d` is the whole scene, `m` its middle, for phones. */
const SETS = { d: 144, m: 72 };
const WALL = "#92b1db";
const DESK = "#1e3754";
/** Height of the desk line, as a share of the frame. */
const HORIZON = 0.7694;

const frame = (set: keyof typeof SETS, i: number) => `/proceso/${set}/${String(i).padStart(3, "0")}.webp`;

/** Loads a few frames across the whole film first, then fills the gaps. */
const loadOrder = (count: number) => {
  const order = new Set<number>();
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += step) order.add(i);
  return [...order];
};

/** Four moments of a project, told by a film that follows the scroll. */
const Scroll = () => {
  const [t] = useTranslation("global");
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const set = useMedia("(min-width: 640px)") ? "d" : "m";
  const paint = useRef<(progress: number) => void>(() => undefined);
  const progress = useRef(0);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const count = SETS[set];
    const images: (HTMLImageElement | undefined)[] = Array(count);
    let last = -1;
    let stopped = false;

    paint.current = (p) => {
      progress.current = p;
      const want = Math.round(Math.min(1, Math.max(0, (p - 0.03) / 0.9)) * (count - 1));
      let at = want;
      while (at >= 0 && !images[at]) at--;
      if (at < 0 || at === last) return;
      last = at;
      const img = images[at]!;
      const { width: w, height: h } = el;
      // The headline keeps its own strip of wall; the film starts under it.
      const room = top.current!.offsetHeight * (h / el.clientHeight) * 0.86;
      const scale = Math.min((h - room) / img.naturalHeight, w / (img.naturalWidth * (set === "d" ? 0.84 : 1)));
      const iw = Math.ceil(img.naturalWidth * scale);
      const ih = Math.ceil(img.naturalHeight * scale);
      const x = Math.round((w - iw) / 2);
      const y = h - ih;
      const desk = Math.round(y + ih * HORIZON);
      ctx.drawImage(img, x, y, iw, ih);
      // The scene continues past its edges: the film melts into plain wall and desk.
      const melt = (color: string, left: number, up: number, width: number, height: number, from: [number, number], to: [number, number]) => {
        const g = ctx.createLinearGradient(...from, ...to);
        g.addColorStop(0, color);
        g.addColorStop(1, `${color}00`);
        ctx.fillStyle = g;
        ctx.fillRect(left, up, width, height);
      };
      const soft = Math.round(iw * 0.05);
      ctx.fillStyle = WALL;
      ctx.fillRect(0, 0, w, y);
      melt(WALL, 0, y, w, Math.round(ih * 0.07), [0, y], [0, y + ih * 0.07]);
      if (x > 0)
        for (const [color, up, down] of [[WALL, y, desk], [DESK, desk, h]] as const) {
          ctx.fillStyle = color;
          ctx.fillRect(0, up, x, down - up);
          ctx.fillRect(x + iw, up, w - x - iw, down - up);
          melt(color, x, up, soft, down - up, [x, 0], [x + soft, 0]);
          melt(color, x + iw - soft, up, soft, down - up, [x + iw, 0], [x + iw - soft, 0]);
        }
      melt(DESK, 0, h - Math.round(ih * 0.06), w, Math.round(ih * 0.06), [0, h], [0, h - ih * 0.06]);
    };

    const fit = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      last = -1;
      paint.current(progress.current);
    };
    const size = new ResizeObserver(fit);
    size.observe(el);

    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const queue = loadOrder(count);
      const next = () => {
        const i = queue.shift();
        if (i === undefined || stopped) return;
        const img = new Image();
        img.src = frame(set, i);
        img.decode().then(() => { images[i] = img; last = -1; paint.current(progress.current); }).catch(() => undefined).finally(next);
      };
      for (let n = 0; n < 6; n++) next();
    }, { rootMargin: "150% 0px" });
    near.observe(section.current!);

    return () => { stopped = true; near.disconnect(); size.disconnect(); };
  }, [set]);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: section.current, start: "top 64px", end: "bottom bottom", scrub: 0.25,
        onUpdate: ({ progress: p }) => {
          paint.current(p);
          setActive(p < 0.16 ? 0 : p < 0.46 ? 1 : p < 0.78 ? 2 : 3);
          bars.current.forEach((bar, i) => bar && (bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p * 4 - i))})`));
        },
      });
    },
    { scope: section }
  );

  return (
    <section ref={section} id="proceso" className="h-[340svh] lg:h-[400svh]" aria-labelledby="process-title">
      <div className="sticky top-[var(--nav)] flex h-[calc(100svh-var(--nav))] flex-col overflow-hidden" style={{ background: WALL }}>
        <canvas ref={canvas} className="absolute inset-x-0 top-0 h-[calc(100%-11rem)] w-full lg:h-[calc(100%-10.5rem)]" aria-hidden />
        <div ref={top} className="relative px-5 pt-4 lg:text-center">
          <Title id="process-title" script={t("process.script")} under={WALL} className="process-title mx-auto w-fit max-w-[6em] lg:max-w-none">{t("process.title")}</Title>
        </div>
        <div className="relative mt-auto h-44 text-white lg:h-[10.5rem]" style={{ background: DESK }}>
          <ol className="wrap grid h-full content-start gap-x-8 pt-5 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s}
                aria-current={i === active ? "step" : undefined}
                className={`col-start-1 row-start-1 transition-opacity duration-300 lg:col-start-auto ${i === active ? "" : "opacity-0 lg:opacity-60"}`}
              >
                <span className="mb-4 block h-1.5 overflow-hidden rounded-full bg-white/25">
                  <span ref={(el) => (bars.current[i] = el)} className="block h-full origin-left rounded-full bg-folder-yellow" style={{ transform: "scaleX(0)" }} />
                </span>
                <h3 className="text-2xl font-title leading-tight">{t(`process.steps.${s}.title`)}</h3>
                <p className="mt-1.5 text-pretty text-lg leading-snug">{t(`process.steps.${s}.line`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

/** Without motion, the same four moments side by side. */
const Stills = () => {
  const [t] = useTranslation("global");
  return (
    <section id="proceso" className="section bg-celeste" aria-labelledby="process-title">
      <div className="wrap">
        <Title id="process-title" script={t("process.script")} under="#91b2de">{t("process.title")}</Title>
        <ol className="mt-10 grid gap-8 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <img src={frame("d", Math.round((i / 3) * (SETS.d - 1)))} alt="" width={1280} height={720} loading="lazy" className="w-full rounded-lg border-[1.5px] border-ink" />
              <h3 className="mt-4 text-2xl font-title">{t(`process.steps.${s}.title`)}</h3>
              <p className="mt-1 text-lg">{t(`process.steps.${s}.line`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default function Process() {
  return useMedia(MOTION) ? <Scroll /> : <Stills />;
}
