import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslation } from "react-i18next";
import { folders, links } from "../data";
import { MOTION } from "./motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const NAME = ["FRANCO", "AGUIRRE"];

/** The page ends signed: the name across the whole width, each letter hopping in a folder colour. */
export default function Footer({ nav }: { nav: string[][] }) {
  const [t] = useTranslation("global");
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        ScrollTrigger.create({
          trigger: "[data-name]", start: "top 96%", once: true,
          onEnter: () => {
            gsap.from("[data-letter]", { yPercent: 105, duration: 0.6, ease: "back.out(1.5)", stagger: 0.03, clearProps: "transform" });
          },
        });
      });
    },
    { scope: root }
  );

  const hop = contextSafe((el: HTMLElement, i: number) => {
    if (!matchMedia(MOTION).matches || gsap.isTweening(el)) return;
    gsap.timeline({ onComplete: () => { gsap.set(el, { clearProps: "all" }); } })
      .to(el, { yPercent: -11, rotation: i % 2 ? 4 : -4, color: folders[i % folders.length].color, duration: 0.18, ease: "power2.out" })
      .to(el, { yPercent: 0, rotation: 0, duration: 0.45, ease: "bounce.out" })
      .to(el, { color: "#91b2de", duration: 0.35 }, "+=.15");
  });

  const column = "flex flex-col items-start text-lg lg:text-xl";
  const link = "inline-flex min-h-[2.75rem] items-center font-bold decoration-2 underline-offset-[.3em] transition-colors duration-200 hover:text-folder-yellow hover:underline";

  return (
    <footer ref={root} className="overflow-hidden bg-ink text-white">
      <div className="wrap pt-14 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:gap-x-16 lg:grid-cols-[1fr_auto_auto]">
          <div className="col-span-2 lg:col-span-1">
            <p className="-rotate-2 font-script text-4xl leading-none text-folder-yellow lg:text-5xl">{t("footer.script")}</p>
            <a href={`mailto:${links.email}`} className="mt-2 flex min-h-[2.75rem] w-fit items-center font-display text-[min(6.3vw,2.6rem)] [overflow-wrap:anywhere] leading-tight transition-colors duration-200 hover:text-folder-yellow lg:text-[clamp(2rem,3.3vw,3.4rem)]">{links.email}</a>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(links.email).then(() => setCopied(true))}
              className="mt-4 min-h-[2.75rem] rounded-full border-[1.5px] border-white px-5 py-2 text-lg font-bold transition-colors duration-200 hover:bg-white hover:text-ink"
            >
              <span aria-live="polite">{t(copied ? "footer.copied" : "footer.copy")}</span>
            </button>
          </div>
          <nav aria-label={t("footer.sections")} className={column}>
            {nav.map(([id, key]) => <a key={id} href={`#${id}`} className={link}>{t(`nav.${key}`)}</a>)}
          </nav>
          <div className={column}>
            <a className={link} href={links.linkedin} target="_blank" rel="noopener noreferrer">{t("footer.linkedin")}</a>
            <a className={link} href={links.github} target="_blank" rel="noopener noreferrer">{t("footer.github")}</a>
            <a className={link} href="#top">{t("footer.top")}</a>
          </div>
        </div>
        <p className="mt-10 text-white/80">{t("footer.note")}</p>
        <div data-name className="footer-name mt-3 text-celeste" aria-hidden>
          {NAME.map((word, w) => (
            <span key={word} className="block overflow-hidden lg:inline-block">
              {[...word].map((letter, i) => (
                <span key={i} data-letter className="inline-block" onPointerEnter={(e) => hop(e.currentTarget, i + w * 6)}>{letter}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
