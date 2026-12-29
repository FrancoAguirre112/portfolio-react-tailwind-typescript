import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ACCESSORIES, type Prop } from "./accessories";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A nod or a head shake. `at` changes every time, so the same gesture can repeat. */
export type Gesture = { kind: "yes" | "no"; at: number };

const MOTION = "(prefers-reduced-motion: no-preference)";
const NECK = "303 520";
const clamp = gsap.utils.clamp(-1, 1);

/** Where each kind of accessory comes in from, in SVG units. */
const ENTRY = {
  top: { x: 0, y: -170 },
  face: { x: 0, y: -90 },
  ear: { x: 90, y: -110 },
};

/**
 * Moves the character: each part turns a different distance towards the pointer,
 * the long hair swings on a spring, and accessories land with weight.
 * With reduced motion nothing here runs and the drawing changes at once.
 */
export function useCharacterRig(svg: RefObject<SVGSVGElement>, prop: Prop, gesture?: Gesture) {
  const worn = useRef(prop);
  const kick = useRef<(impulse: number) => void>(() => undefined);
  const part = (name: string) => svg.current!.querySelector(`[data-part="${name}"]`)!;

  const blink = () =>
    gsap.fromTo(part("lids"), { scaleY: 1, svgOrigin: "303 316" }, { scaleY: 0.08, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" });

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const move = (name: string, prop: "x" | "y" | "rotation") =>
          gsap.quickTo(part(name), prop, { duration: 0.5, ease: "power3" });

        gsap.set(part("head"), { svgOrigin: NECK });
        const turn = {
          headX: move("head", "x"), headY: move("head", "y"), tilt: move("head", "rotation"),
          faceX: move("face", "x"), faceY: move("face", "y"),
          eyesX: move("eyes", "x"), eyesY: move("eyes", "y"),
          noseX: move("nose", "x"), noseY: move("nose", "y"),
          mouthX: move("mouth", "x"), mouthY: move("mouth", "y"),
          earsX: move("ears", "x"), crownX: move("crown", "x"),
        };

        // The hair is a damped spring: it lags behind the head, overshoots and settles.
        gsap.set(part("back"), { svgOrigin: "303 210" });
        gsap.set(part("lock"), { svgOrigin: "456 320" });
        const setBack = gsap.quickSetter(part("back"), "rotation", "deg");
        const setLock = gsap.quickSetter(part("lock"), "rotation", "deg");
        const hair = { angle: 0, speed: 0, rest: 0 };
        const swing = (_time: number, delta: number) => {
          const dt = Math.min(delta, 32) / 1000;
          hair.speed += ((hair.rest - hair.angle) * 85 - hair.speed * 6.5) * dt;
          hair.angle += hair.speed * dt;
          setBack(hair.angle);
          setLock(hair.angle * 1.7);
          if (Math.abs(hair.speed) < 0.02 && Math.abs(hair.rest - hair.angle) < 0.02) gsap.ticker.remove(swing);
        };
        kick.current = (impulse) => {
          hair.speed = gsap.utils.clamp(-60, 60, hair.speed + impulse);
          gsap.ticker.add(swing);
        };

        const lookAt = (clientX: number, clientY: number) => {
          const box = svg.current!.getBoundingClientRect();
          const x = clamp((clientX - box.left - box.width / 2) / (innerWidth * 0.45));
          const y = clamp((clientY - box.top - box.height * 0.5) / (innerHeight * 0.6));
          turn.headX(x * 7); turn.headY(y * 5); turn.tilt(x * 2.2);
          turn.faceX(x * 9); turn.faceY(y * 7);
          turn.eyesX(x * 8); turn.eyesY(y * 5);
          turn.noseX(x * 6); turn.noseY(y * 4);
          turn.mouthX(x * 8); turn.mouthY(y * 5);
          turn.earsX(x * -6); turn.crownX(x * -3);
          hair.rest = x * -2.4;
          gsap.ticker.add(swing);
        };

        let visible = false;
        const onMove = (e: PointerEvent) => visible && lookAt(e.clientX, e.clientY);
        const onFocus = (e: FocusEvent) => {
          const el = e.target as HTMLElement;
          if (!visible || !el.matches("input, textarea, button, a")) return;
          const r = el.getBoundingClientRect();
          lookAt(r.left + r.width / 2, r.top + r.height / 2);
        };
        addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("focusin", onFocus);

        ScrollTrigger.create({
          trigger: svg.current!.closest("section, header"),
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (visible = self.isActive),
          onUpdate: (self) => kick.current(clamp(self.getVelocity() / 3500) * 3.2),
        });

        return () => {
          removeEventListener("pointermove", onMove);
          document.removeEventListener("focusin", onFocus);
          gsap.ticker.remove(swing);
          kick.current = () => undefined;
        };
      });
    },
    { scope: svg }
  );

  useGSAP(
    () => {
      const from = worn.current;
      worn.current = prop;
      if (from === prop || !matchMedia(MOTION).matches) return;

      const all = svg.current!.querySelectorAll(".character-prop, .character-crown");
      gsap.killTweensOf(all);
      gsap.set(".character-prop", { clearProps: "all" });
      gsap.set(".character-crown", { clearProps: "visibility,scaleY" });

      const find = (name: Prop) => svg.current!.querySelector(`[data-prop="${name}"]`);
      const wasHat = from !== "none" && ACCESSORIES[from].hat;
      const isHat = prop !== "none" && ACCESSORIES[prop].hat;
      const side = Math.random() < 0.5 ? -1 : 1;
      const tl = gsap.timeline();

      if (from !== "none")
        tl.fromTo(find(from),
          { autoAlpha: 1, x: 0, y: 0, rotation: 0, transformOrigin: "50% 50%" },
          { autoAlpha: 0, x: side * 110, y: -170, rotation: side * 40, duration: 0.26, ease: "power2.in", clearProps: "all" }, 0);

      // The hair on top stays until the hat lands on it, and springs back when one leaves.
      if (isHat && !wasHat) tl.set(".character-crown", { visibility: "visible" }, 0);
      if (wasHat && !isHat)
        tl.fromTo(".character-crown", { scaleY: 0.72, svgOrigin: "303 262" }, { scaleY: 1, duration: 0.42, ease: "back.out(2.6)", clearProps: "scaleY" }, 0.1);

      if (prop !== "none") {
        const { slot } = ACCESSORIES[prop];
        const land = 0.34;
        tl.fromTo(find(prop),
          { autoAlpha: 0, ...ENTRY[slot], rotation: side * -16, transformOrigin: "50% 100%" },
          { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: 0.28, ease: "power2.in", clearProps: "all" }, land - 0.28);
        if (isHat) tl.set(".character-crown", { clearProps: "visibility" }, land);
        if (slot === "top")
          tl.fromTo(part("bounce"), { scaleY: 1, scaleX: 1, svgOrigin: NECK }, { scaleY: 0.955, scaleX: 1.018, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" }, land);
        tl.call(() => { kick.current(side * 22); blink(); }, undefined, land);
      }
    },
    { scope: svg, dependencies: [prop] }
  );

  useGSAP(
    () => {
      if (!gesture || !matchMedia(MOTION).matches) return;
      kick.current(26);
      gsap.fromTo(part("bounce"), { x: 0, y: 0 }, {
        keyframes: gesture.kind === "no" ? { x: [0, -16, 14, -8, 0] } : { y: [0, -26, 0, -9, 0] },
        duration: gesture.kind === "no" ? 0.45 : 0.55,
        ease: "power1.inOut",
      });
    },
    { scope: svg, dependencies: [gesture?.at] }
  );
}
