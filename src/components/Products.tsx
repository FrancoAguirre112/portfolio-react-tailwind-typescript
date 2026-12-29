import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "react-i18next";
import { image, products, sites } from "../data";
import { Title, Window } from "./Bits";
import { Film } from "./Film";
import { MOTION } from "./motion";

gsap.registerPlugin(useGSAP);

const PHONE = 5;

/** One product: what it does on one side, and the real screen for each thing on the other. */
export const Showcase = ({ product: { id, url, color, stage }, flip, inside }: {
  product: (typeof products)[number];
  flip?: boolean;
  /** Opened from a proposal: no way out to a platform that asks for an account. */
  inside?: boolean;
}) => {
  const [t] = useTranslation("global");
  const [open, setOpen] = useState(0);
  const before = useRef(0);
  const root = useRef<HTMLElement>(null);
  const { name } = sites[id];
  const shots = t(`products.items.${id}.shots`, { returnObjects: true }) as string[];
  const note = t(`products.items.${id}.note`, "");

  // The new screen slides over the old one, from the side it comes from.
  useGSAP(
    () => {
      const last = before.current;
      before.current = open;
      if (last === open || !matchMedia(MOTION).matches) return;
      const from = open > last ? 1 : -1;
      gsap.timeline()
        .set(`[data-shot="${last}"]`, { visibility: "visible", zIndex: 1 })
        .set(`[data-shot="${open}"]`, { zIndex: 2 })
        .fromTo(`[data-shot="${last}"]`, { xPercent: 0 }, { xPercent: from * -22, duration: 0.45, ease: "power3.inOut" }, 0)
        .fromTo(`[data-shot="${open}"]`, { xPercent: from * 100 }, { xPercent: 0, duration: 0.45, ease: "power3.inOut" }, 0)
        .fromTo(`[data-shot="${open}"] [data-phone]`, { yPercent: 40, rotation: 5 }, { yPercent: 0, rotation: 0, duration: 0.5, ease: "back.out(1.5)" }, 0.18)
        .set("[data-shot], [data-phone]", { clearProps: "transform,visibility,zIndex" });
    },
    { dependencies: [open], scope: root, revertOnUpdate: true }
  );

  return (
    <article ref={root} id={`producto-${id}`} className={`grid scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-7 lg:items-center ${flip ? "lg:grid-cols-[8fr_4fr]" : "lg:grid-cols-[4fr_8fr]"}`}>
      <div className={`contents lg:block ${flip ? "lg:order-2" : ""}`}>
        <div>
          <h3 className="display text-[2.5rem] lg:text-[3.25rem]">{name}</h3>
          <p className="mt-3 max-w-[42ch] text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{t(`products.items.${id}.line`)}</p>
        </div>
        <div role="group" aria-label={name} className="order-2 flex flex-wrap gap-2 lg:mt-7 lg:flex-col lg:items-start">
          {shots.map((label, i) => (
            <button
              key={i} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}
              className="shot min-h-[2.75rem] rounded-full border-[1.5px] border-ink bg-white px-4 py-1.5 text-left font-bold lg:px-5 lg:text-lg"
              style={i === open ? { background: color } : undefined}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="order-3 -mt-2 lg:mt-5">
          {!inside && <a className="link text-lg" href={url} target="_blank" rel="noopener noreferrer">{t("products.visit", { name })}</a>}
          {note && <p className="mt-2 text-soft">{note}</p>}
        </div>
      </div>
      <Window name={t("products.sample")} className="order-1 min-w-0 lg:order-none" body="overflow-hidden">
        <div className="relative aspect-[16/10] overflow-hidden" style={{ background: stage }}>
          {shots.map((label, i) => (
            <div key={i} data-shot={i} className={`absolute inset-0 ${i === open ? "" : "invisible"}`} style={{ background: stage }}>
              {i === 0 ? (
                <Film id={id} name={name} still={open !== 0} />
              ) : i === PHONE ? (
                <img
                  data-phone src={image(`${id}-celu`)} alt={`${name}: ${label}`} width={640} height={1385} loading="lazy"
                  className="absolute inset-x-0 top-[7%] mx-auto w-[34%] rounded-[1rem] border-[3px] border-ink sm:rounded-[2rem] sm:border-[7px]"
                />
              ) : (
                <img src={image(`${id}-${i}`)} alt={`${name}: ${label}`} width={1600} height={1000} loading="lazy" className="h-full w-full object-cover object-top" />
              )}
            </div>
          ))}
        </div>
      </Window>
    </article>
  );
};

export default function Products() {
  const [t] = useTranslation("global");
  return (
    <section id="productos" className="section bg-sky" aria-labelledby="products-title">
      <div className="wrap">
        <Title id="products-title" script={t("products.script")} under="#cfe3fa" className="mb-10 lg:mb-14">{t("products.title")}</Title>
        <div className="space-y-20 lg:space-y-28">
          {products.map((product, i) => <Showcase key={product.id} product={product} flip={i % 2 === 1} />)}
        </div>
      </div>
    </section>
  );
}
