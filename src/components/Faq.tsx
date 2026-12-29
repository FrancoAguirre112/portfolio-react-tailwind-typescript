import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "react-i18next";
import { pose, questions } from "../data";
import { Title } from "./Bits";
import { MOTION, onArrival } from "./motion";

gsap.registerPlugin(useGSAP);

/** Six questions, six poses: opening one brings Franco in with the answer. */
export default function Faq() {
  const [t] = useTranslation("global");
  const [open, setOpen] = useState(0);
  const before = useRef(0);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const from = before.current;
      before.current = open;
      if (from === open || !matchMedia(MOTION).matches) return;
      const side = open > from ? 1 : -1;
      const { color } = questions[open];
      const tl = gsap.timeline();

      // The new colour opens from the bottom like a spotlight, and the pose jumps in over it.
      tl.set("[data-spot]", { backgroundColor: color, clipPath: "circle(0% at 50% 100%)" })
        .to("[data-spot]", { clipPath: "circle(142% at 50% 100%)", duration: 0.45, ease: "power2.inOut" }, 0)
        .fromTo(`[data-pose="${from}"]`, { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: 40, duration: 0.18, ease: "power2.in", clearProps: "all" }, 0)
        .fromTo(`[data-pose="${open}"]`,
          { autoAlpha: 0, yPercent: 62, rotation: side * 7, transformOrigin: "50% 130%" },
          { autoAlpha: 1, yPercent: 0, duration: 0.36, ease: "power3.out" }, 0.14)
        .to(`[data-pose="${open}"]`, { rotation: 0, duration: 0.52, ease: "back.out(2.2)", clearProps: "all" }, 0.14)
        .fromTo(`#faq-${open} [data-word]`, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: "power3.out", stagger: { amount: 0.22 }, clearProps: "all" }, 0.08);
    },
    { scope: root, dependencies: [open] }
  );

  // On the way in, the questions slide to their place and the arch rises.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const list = root.current!.querySelector("[data-list]")!;
        const arch = root.current!.querySelector("[data-arch]")!;
        const stops = [
          onArrival(list, () => gsap.from(list.querySelectorAll("[data-question]"), { x: -60, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.06, clearProps: "all" })),
          onArrival(arch, () => {
            gsap.from(arch, { yPercent: 22, autoAlpha: 0, duration: 0.55, ease: "power3.out", clearProps: "all" });
            gsap.from(arch.querySelector("[data-pose][data-on]"), { yPercent: 60, duration: 0.5, delay: 0.2, ease: "power3.out", clearProps: "transform" });
          }),
        ];
        return () => stops.forEach((stop) => stop());
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="preguntas" className="section overflow-clip bg-[#fde5ee]" aria-labelledby="faq-title">
      <div className="wrap grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <Title id="faq-title" script={t("faq.script")} under="#fde5ee">{t("faq.title")}</Title>
          <div data-list className="mt-8 border-t-[1.5px] border-ink lg:mt-10">
            {questions.map(({ id, color }, i) => {
              const on = i === open;
              return (
                <div key={id} data-question className="border-b-[1.5px] border-ink">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`faq-${i}`}
                      onClick={() => setOpen(i)}
                      className="group flex min-h-[4.25rem] w-full items-center justify-between gap-5 py-4 text-left text-xl font-bold leading-snug transition-colors duration-200 hover:text-blue lg:text-2xl"
                    >
                      <span className="transition-transform duration-200 ease-out group-hover:translate-x-2">{t(`faq.items.${id}.q`)}</span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[1.5px] border-ink text-ink transition-[transform,background-color] duration-300 ease-out" style={{ background: on ? color : "#fff", transform: on ? "rotate(135deg)" : undefined }}>
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" aria-hidden><path d="M10 3v14M3 10h14" /></svg>
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-${i}`} className={`answer grid ${on ? "is-open" : ""}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-[56ch] pb-6 text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
                        {t(`faq.items.${id}.a`).split(" ").map((word, n) => <span key={n}><span data-word className="inline-block">{word}</span> </span>)}
                      </p>
                      <span className="relative mb-6 mt-3 block aspect-[6/5] max-h-80 w-full max-w-sm rounded-t-full border-[1.5px] border-ink lg:hidden" style={{ background: color }}>
                        <img src={pose(id)} alt="" width={1100} height={1010} loading="lazy" className="absolute inset-x-0 bottom-0 mx-auto h-[94%] w-full object-contain object-bottom" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div data-arch className="sticky top-[calc(var(--nav)+2rem)] hidden aspect-[8/9] max-h-[calc(100svh-var(--nav)-4rem)] w-full self-start lg:mt-32 lg:block" aria-hidden>
          <span className="absolute inset-0 overflow-hidden rounded-t-full border-[1.5px] border-ink" style={{ background: questions[before.current].color }}>
            <span data-spot className="absolute inset-0" style={{ background: questions[open].color }} />
          </span>
          <span className="absolute -inset-x-[8%] -top-[20%] bottom-[1.5px] overflow-hidden">
          {questions.map(({ id }, i) => (
            <img
              key={id} data-pose={i} data-on={i === open || undefined} src={pose(id)} alt="" width={1100} height={1010} loading="lazy"
              className={`absolute inset-x-0 bottom-0 h-auto w-full ${i === open ? "" : "invisible"}`}
            />
          ))}
          </span>
        </div>
      </div>
    </section>
  );
}
