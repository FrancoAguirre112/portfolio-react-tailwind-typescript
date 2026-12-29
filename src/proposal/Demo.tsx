import { useEffect, useRef } from "react";
import i18next from "i18next";
import { I18nextProvider } from "react-i18next";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MOTION } from "../components/motion";
import { Showcase } from "../components/Products";
import { products, sites } from "../data";
import global from "../translations/es/global.json";

// Proposals are always in Spanish, whatever language the visitor picked on the portfolio.
const i18n = i18next.createInstance();
i18n.init({ lng: "es", interpolation: { escapeValue: false }, resources: { es: { global } } });

export type Product = (typeof products)[number];

/** A product working, with the films and screens of the portfolio: a client has no account to go in and look. */
export default function Demo({ product, why, onClose }: { product: Product; why: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  useGSAP(() => {
    if (matchMedia(MOTION).matches) gsap.from(dialog.current, { y: 40, autoAlpha: 0, duration: 0.3, ease: "power3.out", clearProps: "all" });
  });

  return (
    <dialog
      ref={dialog}
      aria-label={`${sites[product.id].name}: ${why}`}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="m-auto max-h-[94svh] w-[min(80rem,calc(100vw-1.5rem))] overflow-y-auto border-[1.5px] border-ink bg-sky p-0 text-ink backdrop:bg-ink/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-ink pl-5 text-white sm:pl-8">
        <span className="min-w-0 truncate font-semibold">{why}</span>
        <button type="button" className="min-h-[3rem] shrink-0 px-5 font-bold underline-offset-4 hover:underline sm:px-8" onClick={() => dialog.current!.close()}>Cerrar</button>
      </div>
      <div className="p-5 sm:p-8">
        <I18nextProvider i18n={i18n}><Showcase product={product} inside /></I18nextProvider>
      </div>
    </dialog>
  );
}
