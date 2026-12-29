import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flip } from "gsap/Flip";
import { useTranslation } from "react-i18next";
import { FILTERS, gallery, image, sites, type Filter } from "../data";
import { Title } from "./Bits";
import { MOTION } from "./motion";

gsap.registerPlugin(useGSAP, Flip);

/** Rows of two and three, so every row closes on the same line for any filter. */
const isWide = (i: number, total: number) => total === 2 || (total >= 5 && i % 5 < 2);

export default function Gallery() {
  const [t] = useTranslation("global");
  const [filter, setFilter] = useState<Filter>("all");
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Flip.FlipState | null>(null);
  const shown = gallery.filter((g) => filter === "all" || g.group === filter);

  useGSAP(
    () => {
      if (!before.current) return;
      Flip.from(before.current, {
        targets: "[data-flip-id]", duration: 0.45, ease: "power3.out", scale: true,
        onEnter: (items) => gsap.fromTo(items, { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "power2.out", clearProps: "all" }),
      });
      before.current = null;
    },
    { scope: grid, dependencies: [filter] }
  );

  const pick = (f: Filter) => {
    if (matchMedia(MOTION).matches) before.current = Flip.getState(grid.current!.children);
    setFilter(f);
  };

  return (
    <section className="section !pt-0" aria-labelledby="gallery-title">
      <div className="wrap">
        <div className="flex flex-col gap-x-10 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
          <Title id="gallery-title" script={t("gallery.script")}>{t("gallery.title")}</Title>
          <div role="group" aria-label={t("gallery.filtersLabel")} className="flex flex-wrap gap-2 lg:pb-3">
            {FILTERS.map((f) => (
              <button
                key={f} type="button" aria-pressed={f === filter} onClick={() => pick(f)}
                className="min-h-[2.75rem] rounded-full border-[1.5px] border-ink bg-white px-4 font-bold transition-colors duration-200 hover:bg-sky aria-pressed:bg-ink aria-pressed:text-white"
              >
                {t(`gallery.filters.${f}`)}
              </button>
            ))}
          </div>
        </div>
        <ul ref={grid} className="mt-9 grid gap-6 sm:gap-y-10 md:grid-cols-6 lg:mt-12 lg:gap-x-8">
          {shown.map(({ id }, i) => (
            <li key={id} data-flip-id={id} className={isWide(i, shown.length) ? "md:col-span-3" : "md:col-span-2"}>
              <a href={sites[id].url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 md:block">
                <span className="block w-[44%] shrink-0 overflow-hidden rounded-lg border-[1.5px] border-ink md:w-full">
                  <img
                    src={image(id)} alt="" width={1600} height={1000} loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />
                </span>
                <span className="block md:mt-3.5">
                  <strong className="block text-xl leading-tight underline decoration-2 underline-offset-4 transition-colors duration-200 group-hover:text-blue lg:text-2xl">{t(`gallery.items.${id}.name`)}</strong>
                  <span className="mt-1 block max-w-[44ch] leading-snug text-soft md:mt-1.5 md:text-lg md:leading-snug">{t(`gallery.items.${id}.line`)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
