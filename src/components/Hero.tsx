import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { useTranslation } from "react-i18next";
import { folders, image, sites, type FolderId, type Need } from "../data";
import type { Prop } from "./accessories";
import { FolderShape, Held, Window } from "./Bits";
import Character from "./Character";
import { MOTION, titleIn } from "./motion";

gsap.registerPlugin(useGSAP, Draggable);

const WARDROBE: Prop[] = ["sunglasses", "headphones", "butcher", "beret", "duck", "glasses", "leaves", "pencil", "apple"];

const FolderWindow = ({ id, from, onClose, onAsk }: { id: FolderId; from: DOMRect; onClose: () => void; onAsk: () => void }) => {
  const [t] = useTranslation("global");
  const dialog = useRef<HTMLDialogElement>(null);
  const folder = folders.find((f) => f.id === id)!;

  useEffect(() => {
    // Removing the dialog also closes it, so there is nothing to undo here.
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  // The window grows out of the folder that was opened.
  useGSAP(() => {
    if (!matchMedia(MOTION).matches) return;
    const box = dialog.current!.getBoundingClientRect();
    gsap.from(dialog.current, {
      x: from.left + from.width / 2 - box.left - box.width / 2,
      y: from.top + from.height / 2 - box.top - box.height / 2,
      scale: 0.12, autoAlpha: 0, duration: 0.38, ease: "power3.out", clearProps: "all",
    });
    gsap.from("[data-work]", { y: 30, duration: 0.4, ease: "back.out(1.7)", stagger: 0.06, delay: 0.14, clearProps: "transform" });
  }, { scope: dialog });

  return (
    <dialog
      ref={dialog}
      aria-labelledby="folder-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="m-auto max-h-[92svh] w-[min(58rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg bg-transparent p-0 text-ink backdrop:bg-ink/45"
    >
      <Window
        name={t(`folders.items.${id}.file`)}
        action={<button type="button" className="-mr-3 min-h-[2.75rem] px-4 underline-offset-4 hover:underline" onClick={() => dialog.current!.close()}>{t("folders.close")}</button>}
        body="p-5 sm:p-8"
      >
        <h2 id="folder-title" className="display display-md text-balance">{t(`folders.items.${id}.need`)}</h2>
        <p className="mt-3 max-w-[52ch] text-lg leading-snug sm:text-xl">{t(`folders.items.${id}.line`)}</p>
        <p className="pill mt-6">{t("folders.seen")}</p>
        <ul className={`mt-4 grid gap-4 ${folder.works.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {folder.works.map((w) => {
            const { name, url } = sites[w];
            const inside = url.startsWith("#");
            return (
              <li key={w} data-work>
                <a
                  href={url}
                  {...(inside ? { onClick: () => dialog.current!.close() } : { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex gap-4 sm:block"
                >
                  <span className="block w-[42%] shrink-0 overflow-hidden rounded-md border-[1.5px] border-ink sm:w-full">
                    <img src={image(w)} alt="" width={1600} height={1000} className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]" />
                  </span>
                  <span className="block sm:mt-2.5">
                    <strong className="block text-lg leading-tight underline decoration-2 underline-offset-4 group-hover:text-blue">{name}</strong>
                    <span className="mt-1 block leading-snug text-soft">{t(`folders.works.${w}`)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn mt-7 w-full sm:w-auto" onClick={onAsk}>{t("nav.action")}</button>
      </Window>
    </dialog>
  );
};

export default function Hero({ onNeed }: { onNeed: (need: Need) => void }) {
  const [t, i18n] = useTranslation("global");
  const root = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const [wearing, setWearing] = useState<Prop>("none");
  const [open, setOpen] = useState<{ id: FolderId; from: DOMRect } | null>(null);
  const title = t("hero.title");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        titleIn(root.current!.querySelector("[data-title]")!);
        gsap.from("[data-stage]", { y: 90, duration: 0.6, ease: "power3.out", clearProps: "transform" });
        gsap.from("[data-character]", { yPercent: 34, duration: 0.6, delay: 0.18, ease: "back.out(1.5)", clearProps: "transform" });
        gsap.from("[data-folder]", { scale: 0, rotation: () => gsap.utils.random(-30, 30), duration: 0.45, delay: 0.25, ease: "back.out(2)", stagger: 0.05, clearProps: "transform" });
      });
      // The folders are loose on the desk: a mouse can move them around.
      mm.add("(hover: hover) and (pointer: fine)", () => {
        Draggable.create("[data-folder]", {
          type: "x,y", bounds: root.current!, minimumMovement: 5, cursor: "pointer", activeCursor: "grabbing",
          onDragStart: () => { dragged.current = true; },
          onDragEnd: () => { setTimeout(() => (dragged.current = false)); },
        });
      });
    },
    { scope: root }
  );

  return (
    <header ref={root} className="overflow-hidden">
      <div className="wrap grid pb-14 pt-4 lg:min-h-[calc(100svh-var(--nav))] lg:grid-cols-[1fr_minmax(22rem,min(38rem,56svh,37vw))_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:pb-9 lg:pt-1">
        <h1
          data-title
          className="display hero-title lg:col-span-3 lg:text-center"
          // Average letter width of each headline: the English one has more narrow letters.
          style={{ "--glyph": i18n.language === "en" ? 0.39 : 0.445, "--all": title.length, "--line": Math.ceil(title.length / 2) + 1 } as React.CSSProperties}
        >
          <span data-script className="script lg:mx-auto">{t("hero.script")} </span>
          <span data-words key={title} className="block text-balance">{title}</span>
        </h1>

        <div className="mt-5 lg:mb-2 lg:mt-0 lg:self-end">
          <p className="max-w-[30ch] text-pretty text-xl leading-snug lg:text-[1.55rem] lg:leading-[1.3]">{t("hero.lead")}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Held><a href="#contacto" className="btn">{t("nav.action")}</a></Held>
            <a href="#trabajos" className="link text-lg">{t("hero.secondary")}</a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2">
            <li className="pill">{t("hero.proof.clients")}</li>
            <li className="pill !bg-folder-yellow">{t("hero.proof.products")}</li>
          </ul>
        </div>

        <div data-stage className="relative mt-20 lg:mt-4 lg:flex lg:flex-col lg:justify-end">
          <div className="rounded-lg border-[1.5px] border-ink bg-celeste">
            <div className="window-bar rounded-t-[6px]" aria-hidden>
              {["#ff6b5e", "#ffc53d", "#58c96b"].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
            </div>
            <button
              type="button"
              onClick={() => setWearing((now) => WARDROBE[(WARDROBE.indexOf(now) + 1) % WARDROBE.length])}
              className="block w-full [clip-path:inset(-20rem_0_0_0_round_0_0_6px_6px)] focus-visible:-outline-offset-8"
            >
              <span className="relative block h-[17rem] sm:h-[22rem] lg:h-[min(27rem,39svh)]">
                <span data-character className="absolute -inset-x-6 bottom-0 block h-[146%]">
                  <Character prop={wearing} label={t("hero.character")} className="h-full w-full" />
                </span>
              </span>
            </button>
          </div>
        </div>

        <div className="mt-10 lg:mb-2 lg:mt-0 lg:self-end">
          <h2 className="pill mx-auto text-lg lg:mx-0">{t("folders.label")}</h2>
          <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 sm:gap-x-6">
            {folders.map((f, i) => (
              <li key={f.id} style={{ rotate: `${[-3, 2, -1.5, 2.5, -2, 3][i]}deg` }}>
                <button
                  type="button"
                  data-folder={f.id}
                  aria-haspopup="dialog"
                  aria-label={t(`folders.items.${f.id}.need`)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setWearing(f.prop)}
                  onFocus={() => setWearing(f.prop)}
                  onClick={(e) => {
                    if (dragged.current) return;
                    setWearing(f.prop);
                    setOpen({ id: f.id, from: e.currentTarget.getBoundingClientRect() });
                  }}
                  className="folder block w-full text-center"
                >
                  <FolderShape color={f.color} className="mx-auto w-[min(100%,7.5rem)]" />
                  <span className="mt-1.5 block text-[.95rem] font-semibold leading-tight sm:text-base">{t(`folders.items.${f.id}.file`)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {open && <FolderWindow {...open} onClose={() => { document.querySelector<HTMLElement>(`[data-folder="${open.id}"]`)?.focus(); setOpen(null); }} onAsk={() => { const { id } = open; setOpen(null); onNeed(id); }} />}
    </header>
  );
}
