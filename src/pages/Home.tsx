import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import About from "../components/About";
import { Title } from "../components/Bits";
import Brands from "../components/Brands";
import Cases from "../components/Cases";
import Character from "../components/Character";
import ContactForm from "../components/ContactForm";
import Faq from "../components/Faq";
import Footer from "../components/Footer";
import Gallery from "../components/Gallery";
import Hero from "../components/Hero";
import { useReveals } from "../components/motion";
import Process from "../components/Process";
import Products from "../components/Products";
import type { Gesture } from "../components/useCharacterRig";
import { folders, links, type Need } from "../data";

const NAV = [["trabajos", "work"], ["productos", "products"], ["proceso", "process"], ["preguntas", "faq"]];

export default function Home() {
  const [t, i18n] = useTranslation("global");
  const main = useRef<HTMLElement>(null);
  const [need, setNeed] = useState<{ id: Need; at: number } | null>(null);
  const [sent, setSent] = useState(false);
  const [gesture, setGesture] = useState<Gesture>();
  useReveals(main);

  const react = (kind: Gesture["kind"]) => setGesture({ kind, at: Date.now() });

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.title = t("meta.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.description"));
  }, [i18n.language, t]);

  // A link to a section arrives before the page is drawn, so the browser finds nothing to jump to.
  useEffect(() => {
    document.fonts.ready.then(() => {
      if (location.hash && !scrollY) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
  }, []);

  const switchLanguage = () => {
    const next = i18n.language === "en" ? "es" : "en";
    i18n.changeLanguage(next);
    localStorage.setItem("lang", next);
  };

  const pickNeed = (id: Need) => {
    setNeed({ id, at: Date.now() });
    document.getElementById("contacto")?.scrollIntoView();
  };

  return (
    <>
      <a href="#trabajos" className="sr-only z-50 bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("nav.skip")}
      </a>

      <nav className="sticky top-0 z-40 h-[var(--nav)] bg-paper">
        <div className="wrap flex h-full items-center gap-x-1 sm:gap-x-2">
          <a href="/" className="mr-auto flex min-h-[2.75rem] items-center gap-2.5 whitespace-nowrap text-xl font-title sm:text-2xl">
            <img src="/icon.webp" alt="" width={300} height={299} className="h-9 w-9" />
            Franco Aguirre
          </a>
          {NAV.map(([id, key]) => (
            <a key={id} href={`#${id}`} className="hidden min-h-[2.75rem] items-center px-3 font-semibold underline-offset-[.3em] hover:underline lg:flex">{t(`nav.${key}`)}</a>
          ))}
          <button type="button" onClick={switchLanguage} aria-label={t("nav.langLabel")} className="flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center gap-1.5 px-2 font-semibold underline-offset-[.3em] hover:underline">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden><circle cx={12} cy={12} r={9} /><path d="M3.5 9h17M3.5 15h17M12 3c-5 5.500-5 12.500 0 18M12 3c5 5.500 5 12.500 0 18" /></svg>
            {t("nav.lang")}
          </button>
          <a href="#contacto" className="btn ml-2 hidden !min-h-[2.75rem] !px-5 !py-2 !text-base md:inline-flex">{t("nav.action")}</a>
        </div>
      </nav>

      <Hero onNeed={pickNeed} />

      <main ref={main}>
        <Brands />
        <Cases />
        <Gallery />
        <Products />
        <Process />
        <About />
        <Faq />

        <section id="contacto" className="overflow-clip bg-celeste pt-20 lg:pt-28" aria-labelledby="contact-title">
          <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
            <div className="flex flex-col">
              <Title id="contact-title" script={t("contact.script")} under="#91b2de">{t("contact.title")}</Title>
              <p className="mt-6 text-lg lg:text-xl">
                {t("contact.direct")}{" "}
                <a className="font-bold underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]" href={`mailto:${links.email}`}>{links.email}</a>
              </p>
              <Character
                gesture={gesture}
                mood={sent ? "happy" : "open"}
                prop={folders.find((f) => f.id === need?.id)?.prop}
                className="mt-auto hidden w-[min(38rem,112%)] self-center pt-10 lg:-ml-[6%] lg:block"
              />
            </div>
            <div className="pb-16 lg:pb-24">
              <ContactForm
                need={need}
                onNeed={(id) => setNeed({ id, at: 0 })}
                onSent={() => { setSent(true); react("yes"); }}
                onYes={() => react("yes")}
                onNo={() => react("no")}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer nav={NAV} />
    </>
  );
}
