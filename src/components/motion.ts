import { useSyncExternalStore, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const MOTION = "(prefers-reduced-motion: no-preference)";

export const useMedia = (query: string) =>
  useSyncExternalStore(
    (notify) => {
      const list = matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => matchMedia(query).matches
  );

/** The handwriting is written from left to right while the capitals drop in letter by letter. */
export const titleIn = (title: Element) => {
  const words = title.querySelector("[data-words]")!;
  const script = title.querySelector("[data-script]");
  // The split lives only while it moves, so assistive tech always finds whole words.
  const split = SplitText.create(words, { type: "words,chars", aria: "none" });
  const tl = gsap.timeline({ onComplete: () => split.revert() });
  tl.from(split.chars, { yPercent: 55, rotation: 7, autoAlpha: 0, duration: 0.45, ease: "back.out(1.8)", stagger: { amount: 0.28 } });
  if (script)
    tl.fromTo(script, { clipPath: "inset(-40% 100% -40% -5%)" }, { clipPath: "inset(-40% -8% -40% -5%)", duration: 0.5, ease: "power2.inOut", clearProps: "clipPath" }, 0.12);
  return tl;
};

/** Headlines and groups below the opening arrive once, as they come into view. */
export const useReveals = (scope: RefObject<HTMLElement>) =>
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-title]", scope.current).forEach((title) => {
          if (title.getBoundingClientRect().top < innerHeight) return;
          ScrollTrigger.create({ trigger: title, start: "top 86%", once: true, onEnter: () => titleIn(title) });
        });
        gsap.utils.toArray<HTMLElement>("[data-rise]", scope.current).forEach((group) => {
          if (group.getBoundingClientRect().top < innerHeight) return;
          ScrollTrigger.create({
            trigger: group, start: "top 90%", once: true,
            onEnter: () => gsap.from(group.children, { y: 46, duration: 0.5, ease: "power3.out", stagger: 0.06, clearProps: "transform" }),
          });
        });
      });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope }
  );
