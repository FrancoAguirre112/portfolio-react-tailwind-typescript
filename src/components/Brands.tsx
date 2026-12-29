import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslation } from "react-i18next";
import { brand, brands, sites } from "../data";
import { Title } from "./Bits";
import { MOTION } from "./motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Every client on a tile of their own colour; the tiles drop into place like blocks. */
export default function Brands() {
  const [t] = useTranslation("global");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        if (root.current!.getBoundingClientRect().top < innerHeight * 0.6) return;
        ScrollTrigger.create({
          trigger: "ul", start: "top 88%", once: true,
          onEnter: () => {
            gsap.from("[data-brand]", {
              yPercent: -120, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, duration: 0.5, ease: "bounce.out",
              stagger: { amount: 0.4, from: "random" }, clearProps: "all",
            });
          },
        });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="wrap pb-4 pt-16 lg:pt-20" aria-labelledby="brands-title">
      <Title id="brands-title" script={t("brands.script")} className="script-clear">{t("brands.title")}</Title>
      <ul className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 lg:mt-10 lg:grid-cols-5 lg:gap-4">
        {brands.map(({ id, color, size, ...tile }) => {
          const { name, url } = sites[id];
          return (
            <li key={id} data-brand className={"wide" in tile ? "col-span-2" : ""}>
              <a
                href={url} {...(url.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })} aria-label={name}
                className="brand flex h-24 items-center justify-center rounded-xl border-[1.5px] border-ink sm:h-32 lg:h-[clamp(8rem,10.5vw,11rem)] lg:rounded-2xl"
                style={{ background: color }}
              >
                <img src={brand(id)} alt="" loading="lazy" className={`${size} max-h-[78%] max-w-[84%] object-contain`} />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
