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

/**
 * Plays an entrance when `box` comes into view. Until then `hide` waits out of sight (`data-wait`, in index.css):
 * hiding it only as the animation starts makes it show, vanish and come back. Whatever is on screen at load stays put.
 * It watches the element itself, so it also fires for the last thing on the page and after the page changes height.
 */
export const onArrival = (box: Element, play: () => void, hide: Iterable<Element> = [box]) => {
  if (box.getBoundingClientRect().top < innerHeight) return () => undefined;
  const waiting = [...hide];
  const show = () => waiting.forEach((el) => el.removeAttribute("data-wait"));
  waiting.forEach((el) => el.setAttribute("data-wait", ""));
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.14)) return;
      watch.disconnect();
      show();
      play();
    },
    { threshold: Array.from({ length: 51 }, (_, i) => i / 50) }
  );
  watch.observe(box);
  return () => { watch.disconnect(); show(); };
};

/** Headlines and groups below the opening arrive once, as they come into view. */
export const useReveals = (scope: RefObject<HTMLElement>) =>
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const titles = gsap.utils.toArray<HTMLElement>("[data-title]", scope.current).map((title) => onArrival(title, () => titleIn(title)));
        const groups = gsap.utils.toArray<HTMLElement>("[data-rise]", scope.current).map((group) =>
          onArrival(group, () => gsap.from(group.children, { y: 46, autoAlpha: 0, duration: 0.5, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity,visibility" }))
        );
        return () => [...titles, ...groups].forEach((stop) => stop());
      });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope }
  );
