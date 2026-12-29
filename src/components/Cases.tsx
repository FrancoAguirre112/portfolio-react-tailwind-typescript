import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "react-i18next";
import { cases, film, image, sites, type SiteId } from "../data";
import { Title, Window } from "./Bits";
import { Film } from "./Film";
import { MOTION } from "./motion";

const PHONES: Partial<Record<SiteId, string>> = { carnes: "carnes-m0", tribeca: "tribeca-m1", chula: "chula-m0", vista: "vista-m0" };

/** A tall game gets its own stage: the match being played between its first and last screens. */
const Game = ({ name }: { name: string }) => (
  <div className="relative flex aspect-[5/6] items-center sm:aspect-[16/10] justify-center overflow-hidden rounded-xl border-[1.5px] border-ink bg-cover bg-center" style={{ backgroundImage: `url(${film("castillo").poster})` }}>
    {["mcdonalds-juego", "mcdonalds-fin"].map((shot, i) => (
      <img key={shot} src={film(shot).poster} alt="" width={720} height={1280} loading="lazy" className={`absolute h-[62%] w-auto sm:h-[72%] rounded-[.9rem] border-[3px] border-ink sm:rounded-[1.3rem] sm:border-[5px] ${i ? "right-[-6%] rotate-6 sm:right-[8%]" : "left-[-6%] -rotate-6 sm:left-[8%]"}`} />
    ))}
    <div className="z-[1] h-[92%] overflow-hidden rounded-[1rem] border-[3px] border-ink sm:rounded-[1.6rem] sm:border-[5px]">
      <Film id="mcdonalds" name={name} tall />
    </div>
  </div>
);

export default function Cases() {
  const [t] = useTranslation("global");
  const list = useRef<HTMLOListElement>(null);

  // Cards pile up: the one underneath steps back as the next covers it.
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION} and (min-width: 1024px) and (min-height: 760px)`, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-case]");
        cards.slice(0, -1).forEach((card, i) =>
          gsap.to(card.firstElementChild, {
            scale: 0.93, ease: "none",
            scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 15%", scrub: true },
          })
        );
      });
    },
    { scope: list }
  );

  return (
    <section id="trabajos" className="section" aria-labelledby="cases-title">
      <div className="wrap">
        <Title id="cases-title" script={t("cases.script")}>{t("cases.title")}</Title>
        <ol ref={list} className="mt-10 space-y-8 lg:mt-14 tall:space-y-[12svh]">
          {cases.map(({ id, color }, i) => {
            const { name, url, tags } = sites[id];
            const at = `cases.items.${id}`;
            const date = t(`${at}.date`, "");
            return (
              <li key={id} id={`caso-${id}`} data-case className="scroll-mt-4 tall:sticky tall:top-[calc(var(--nav)+1rem)]">
                <article
                  aria-labelledby={`case-${id}`}
                  className="grid origin-top grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-7 rounded-2xl border-[1.5px] border-ink p-5 sm:p-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:p-10 tall:min-h-[min(calc(100svh-var(--nav)-2rem),46rem)]"
                  style={{ background: color }}
                >
                  <div className="contents lg:flex lg:flex-col">
                    <div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="pill">{t("cases.number", { n: i + 1 })}</span>
                        <strong className="text-lg">{name}</strong>
                        {date && <span className="text-lg">{date}</span>}
                      </p>
                      <Title as="h3" id={`case-${id}`} size="md" script={t(`${at}.script`)} under={color} className={`mt-7 ${id === "mcdonalds" ? "script-clear" : ""}`}>{t(`${at}.title`)}</Title>
                    </div>
                    <dl className="order-3 space-y-5 text-lg leading-snug lg:mt-8 xl:text-xl xl:leading-snug">
                      {(["challenge", "did"] as const).map((k) => (
                        <div key={k}>
                          <dt className="font-bold">{t(`cases.${k}Label`)}</dt>
                          <dd className="mt-1 max-w-[42ch] text-pretty">{t(`${at}.${k}`)}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="order-5 lg:mt-auto lg:pt-7">
                      {!url.startsWith("#") && <a className="btn mb-3 w-full sm:w-auto" href={url} target="_blank" rel="noopener noreferrer">{t("cases.visit", { name })}</a>}
                      <p className="font-semibold">{tags.join(", ")}</p>
                    </div>
                  </div>
                  <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-6">
                    <div className={`relative order-2 w-full tall:max-w-[calc((100svh-22.5rem)*1.6)] ${id === "mcdonalds" ? "lg:ml-auto" : "pb-5 pr-6 sm:pb-6 sm:pr-10"}`}>
                      {id === "mcdonalds" ? <Game name={name} /> : (
                        <>
                          <Window name={new URL(url).host.replace("www.", "")}><Film id={id} name={name} /></Window>
                          <img
                            src={image(PHONES[id]!)} alt="" width={390} height={844} loading="lazy"
                            className="absolute bottom-0 right-0 w-[20%] rounded-[.9rem] border-[3px] border-ink bg-white sm:rounded-[1.3rem] sm:border-[5px]"
                          />
                        </>
                      )}
                    </div>
                    <div className="order-4">
                      <p className="font-bold">{t("cases.resultLabel")}</p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {(t(`${at}.results`, { returnObjects: true }) as string[]).map((r) => <li key={r} className="pill !bg-white">{r}</li>)}
                      </ul>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
