import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import seated from "../assets/franco-sentado.webp";
import { Held, Title } from "../components/Bits";
import { MOTION, onArrival, titleIn, useReveals } from "../components/motion";
import { image, links, products, sites } from "../data";
import Accept from "./Accept";
import Demo, { type Product } from "./Demo";
import { Drawing } from "./drawings";
import { isExpired, longDate, pdfName, pick, totals, usd, type Proposal } from "./types";

const SITE = "francoaguirre.com.ar";
const NAV = [["alcance", "Alcance"], ["inversion", "Inversión"], ["plazos", "Plazos"], ["condiciones", "Condiciones"]];

/** The number runs to its new value, so a ticked extra is seen landing on the total. */
const Amount = ({ value, className = "" }: { value: number; className?: string }) => {
  const box = useRef<HTMLSpanElement>(null);
  const shown = useRef({ n: value });
  useGSAP(() => {
    const write = () => { box.current!.textContent = usd(Math.round(shown.current.n)); };
    if (shown.current.n === value) return write();
    gsap.to(shown.current, { n: value, duration: matchMedia(MOTION).matches ? 0.35 : 0, ease: "power2.out", onUpdate: write, onComplete: write, overwrite: true });
  }, [value]);
  return <span ref={box} className={className}>{usd(value)}</span>;
};

const price = ({ price: once, monthly }: { price?: number; monthly?: number }) => (
  <>
    {once !== undefined && <span className="block">{usd(once)}</span>}
    {monthly !== undefined && <span className={`block ${once !== undefined ? "text-base font-semibold" : ""}`}>{once !== undefined && "+ "}{usd(monthly)} <span className="text-base font-semibold sm:block sm:leading-tight">por mes</span></span>}
  </>
);

const Tick = ({ on }: { on: boolean }) => (
  <span className={`grid h-8 w-8 shrink-0 place-items-center border-[1.5px] border-ink ${on ? "bg-ink text-white" : "bg-white text-transparent"}`} aria-hidden>
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4.500 4.500L19 7" /></svg>
  </span>
);

export default function ProposalPage({ proposal: p }: { proposal: Proposal }) {
  const page = useRef<HTMLDivElement>(null);
  const [ids, setIds] = useState(() => new URLSearchParams(location.search).get("con")?.split("-") ?? []);
  const [demo, setDemo] = useState<{ product: Product; why: string } | null>(null);
  const chosen = useMemo(() => pick(p, ids), [p, ids]);
  const { once, monthly } = totals(p, chosen);
  const has = (id?: string) => !id || chosen.some((o) => o.id === id);
  const stages = p.stages.filter((s) => has(s.needs));
  const weeks = Math.max(...stages.map((s) => s.to));
  // Three or four across, whichever leaves the smaller hole.
  const cols = p.modules.length % 4 && p.modules.length % 4 !== 3 && p.modules.length % 3 !== 1 ? 3 : 4;
  const gap = (cols - (p.modules.length % cols)) % cols;
  const expired = isExpired(p);
  const until = longDate(p.date, p.validDays);
  const pdf = `/api/propuesta?id=${p.id}&pdf=${pdfName(chosen)}`;
  useReveals(page);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      titleIn(page.current!.querySelector("h1")!);
      gsap.from("[data-cover] > li", { autoAlpha: 0, y: 24, duration: 0.5, ease: "power3.out", stagger: 0.07, clearProps: "all" });
      const stops = [["[data-weeks]", "[data-bar]"], ["[data-flow]", "[data-line]"]].map(([group, parts]) => {
        const box = page.current!.querySelector(group);
        if (!box) return;
        const wide = group === "[data-weeks]" || matchMedia("(min-width: 1024px)").matches;
        const drawn = box.querySelectorAll(parts);
        return onArrival(box, () => gsap.from(drawn, { [wide ? "scaleX" : "scaleY"]: 0, duration: 0.45, ease: "power3.out", stagger: 0.12, clearProps: "transform" }), drawn);
      });
      // The pieces drop into place, the lowest first.
      const who = page.current!.querySelector("[data-who]")!;
      stops.push(onArrival(who, () => {
        const pieces = [...who.children].sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
        gsap.from(pieces, { y: -70, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity,visibility" });
      }));
      return () => stops.forEach((stop) => stop?.());
    });
  }, { scope: page });

  useEffect(() => { document.title = `Propuesta para ${p.client} | Franco Aguirre`; }, [p]);
  // The choice travels in the link, so it survives a reload and can be shared as is.
  useEffect(() => { history.replaceState(null, "", `${location.pathname}${chosen.length ? `?con=${pdfName(chosen)}` : ""}${location.hash}`); }, [chosen]);

  const Download = ({ className = "" }) => (
    <a href={pdf} download className={className}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg>
      Descargar PDF
    </a>
  );

  return (
    <div ref={page} className="overflow-x-clip">
      <a href="#alcance" className="sr-only z-50 bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Ir al contenido</a>

      <nav className="sticky top-0 z-40 h-[var(--nav)] border-b-[1.5px] border-ink bg-paper print:hidden" aria-label="Secciones">
        <div className="wrap flex h-full items-center gap-x-2">
          <a href="/" className="mr-auto flex min-h-[2.75rem] items-center gap-2.5 whitespace-nowrap text-lg font-title sm:text-2xl">
            <img src="/icon.webp" alt="" width={300} height={299} className="h-9 w-9" />
            Franco Aguirre
          </a>
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="hidden min-h-[2.75rem] items-center px-3 font-semibold underline-offset-[.3em] hover:underline lg:flex">{label}</a>)}
          <Download className="ml-2 inline-flex min-h-[2.75rem] items-center gap-2 px-2 font-bold underline-offset-[.3em] hover:underline sm:px-3" />
          <a href="#avanzar" className="btn ml-1 hidden !min-h-[2.75rem] !px-5 !py-2 !text-base md:inline-flex">{expired ? "Actualizar" : "Avanzar"}</a>
        </div>
      </nav>

      <header className="cover flex min-h-[calc(100svh-var(--nav))] flex-col bg-celeste">
        <div className="wrap grid flex-1 items-center gap-10 py-12 lg:grid-cols-[7fr_5fr] lg:gap-14 print:grid-cols-1 print:content-start print:gap-[10mm] print:pt-[16mm]">
          <div>
            <p className="mb-[16mm] hidden items-center gap-3 text-2xl font-title print:flex"><img src="/icon.webp" alt="" className="h-12 w-12 rounded-full bg-paper p-1.5" />Franco Aguirre</p>
            <p className="text-lg font-semibold">{p.kind}, {longDate(p.date)}</p>
            <Title as="h1" script="Propuesta para" under="#91b2de" className="script-clear mt-8 print:!text-[58pt]">{p.client}</Title>
            <p className="mt-6 text-balance text-2xl font-title leading-snug lg:text-[2rem]">{p.title}</p>
            <p className="mt-3 max-w-[46ch] text-pretty text-xl leading-relaxed">{p.summary}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 print:hidden">
              <Held><a href="#inversion" className="btn">Ver la inversión</a></Held>
              <Download className="link gap-2 text-lg" />
            </div>
          </div>
          <ul data-cover className="grid grid-cols-2 border-l-[1.5px] border-t-[1.5px] border-ink bg-sky" aria-hidden>
            {p.modules.slice(0, 4).map((m) => <li key={m.name} className="border-b-[1.5px] border-r-[1.5px] border-ink p-3 sm:p-5"><Drawing id={m.drawing} className="w-full" /></li>)}
          </ul>
        </div>
        <div className="border-t-[1.5px] border-ink bg-ink text-white">
          <dl className="wrap grid gap-x-10 sm:grid-cols-3 print:grid-cols-3">
            {[["Inversión", `Desde ${usd(p.base.price)}${p.base.monthly ? ` + ${p.base.monthly} por mes` : ""}`], ["Plazo", `${weeks} semanas`], [expired ? "Venció el" : "Válida hasta el", until]].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-white/25 py-4 [&+&]:border-t sm:block sm:[&+&]:border-t-0 sm:py-6 print:block print:py-6">
                <dt className="text-white/75">{label}</dt>
                <dd className="text-right text-xl font-title sm:mt-1 sm:text-left sm:text-2xl print:text-left">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <main>
        {p.changes && (
          <section className="section print:py-0" aria-labelledby="cambia">
            <div className="wrap">
              <Title id="cambia">Qué cambia</Title>
              <table className="mt-10 w-full table-fixed border-[1.5px] border-ink text-left text-lg lg:text-2xl print:mt-4 print:text-base">
                <thead><tr className="text-base lg:text-lg"><th className="bg-white p-4 font-semibold lg:px-7">Hoy</th><th className="border-l-[1.5px] border-ink bg-ink p-4 font-semibold text-white lg:px-7">Con el proyecto</th></tr></thead>
                <tbody>
                  {p.changes.map((c) => (
                    <tr key={c.from} className="border-t-[1.5px] border-ink align-top">
                      <td className="bg-white p-4 text-soft lg:px-7 lg:py-7">{c.from}</td>
                      <td className="border-l-[1.5px] border-ink bg-sky p-4 font-bold lg:px-7 lg:py-7">{c.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section id="alcance" className={`section print:pb-0 print:pt-6 ${p.changes ? "pt-0 lg:pt-0" : ""}`} aria-labelledby="alcance-titulo">
          <div className="wrap">
            <Title id="alcance-titulo">Qué incluye</Title>
            <ul data-rise className="mt-10 grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-[repeat(var(--cols),1fr)] lg:gap-x-8 lg:gap-y-14 print:mt-4 print:grid-cols-[repeat(var(--cols),1fr)] print:gap-x-4 print:gap-y-5" style={{ "--cols": cols } as React.CSSProperties}>
              {p.modules.map((m) => (
                <li key={m.name} className="grid grid-cols-[8.5rem_1fr] items-center gap-4 sm:block print:block">
                  <div className="border-[1.5px] border-ink bg-sky p-2 sm:p-4 lg:p-5 print:p-2"><Drawing id={m.drawing} className="w-full" /></div>
                  <div>
                    <h3 className="text-balance text-xl font-title leading-snug sm:mt-4 lg:text-2xl print:mt-2 print:text-base">{m.name}</h3>
                    <p className="mt-1 text-pretty text-lg leading-snug text-soft print:mt-0.5 print:text-base">{m.text}</p>
                  </div>
                </li>
              ))}
              {/* Closes the last row, however many columns are left. */}
              {gap > 0 && (
                <li className="hidden flex-col justify-between bg-ink p-6 text-white lg:flex print:flex print:p-4" style={{ gridColumn: `span ${gap}` }}>
                  <p className="text-xl font-semibold print:text-base">Todo esto por</p>
                  <p className="display text-[clamp(2.4rem,3.6vw,3.6rem)] print:!text-[22pt]">{usd(p.base.price)}{p.base.monthly && <span className="mt-1 block font-sans text-lg font-title normal-case tracking-normal">+ {usd(p.base.monthly)} por mes</span>}</p>
                </li>
              )}
            </ul>
          </div>
        </section>

        {p.flow && (
          <section className="section border-y-[1.5px] border-ink bg-white keep print:border-0 print:pb-0 print:pt-6" aria-labelledby="recorrido">
            <div className="wrap">
              <Title id="recorrido">{p.flow.title}</Title>
              <ol data-flow className="relative mt-12 grid gap-y-9 print:mt-4 lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8 print:auto-cols-fr print:grid-flow-col print:gap-x-5">
                {p.flow.steps.map((s, i) => (
                  <li key={s.name} className="relative pl-20 lg:pl-0 print:pl-0">
                    {i < p.flow!.steps.length - 1 && <span data-line aria-hidden className="absolute left-7 top-14 h-[calc(100%-1.25rem)] w-[3px] origin-top bg-ink lg:left-14 lg:top-7 lg:h-[3px] lg:w-[calc(100%-1.5rem)] lg:origin-left print:left-14 print:top-7 print:h-[3px] print:w-[calc(100%-2.25rem)]" />}
                    <span className={`absolute left-0 top-0 grid h-14 w-14 place-items-center rounded-full border-[1.5px] border-ink font-display text-2xl lg:static print:static ${i === p.flow!.steps.length - 1 ? "bg-folder-green" : "bg-folder-yellow"}`} aria-hidden>{i + 1}</span>
                    <h3 className="pt-2 text-2xl font-title lg:mt-5 lg:pt-0 lg:text-[1.75rem] print:mt-3 print:pt-0 print:text-xl">{s.name}</h3>
                    <p className="mt-1.5 max-w-[32ch] text-pretty text-lg leading-snug print:text-base">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section id="inversion" className="section keep bg-celeste print:bg-white print:pb-0 print:pt-6" aria-labelledby="inversion-titulo">
          <div className="wrap">
            <Title id="inversion-titulo" under="#91b2de">Inversión</Title>
            <div className="mt-10 grid gap-6 lg:grid-cols-2 print:mt-6 print:grid-cols-2 print:gap-4">
              <div className="flex flex-col border-[1.5px] border-ink bg-white">
                <div className="grid grow grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 p-5 sm:grid-cols-[auto_1fr_auto] sm:gap-x-6 sm:p-7 print:grid-cols-[auto_1fr_auto] print:gap-x-3 print:p-3">
                  <Tick on />
                  <div><h3 className="text-xl font-title leading-tight lg:text-2xl">{p.base.name}</h3><p className="mt-1 text-lg leading-snug text-soft">{p.base.text}</p></div>
                  <p className="col-start-2 text-2xl font-title sm:col-start-auto sm:text-right print:col-start-auto print:text-right">{price(p.base)}</p>
                </div>
                {!!p.options.length && (
                  <fieldset className="flex grow-[3] flex-col">
                    <legend className="w-full border-y-[1.5px] border-ink bg-ink px-5 py-2.5 font-semibold text-white sm:px-7 print:px-3">Opcionales, para sumar ahora o más adelante</legend>
                    {p.options.map((o) => (
                      <label key={o.id} className={`grid grow cursor-pointer grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 border-ink p-5 transition-colors duration-200 hover:bg-sky has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-blue sm:grid-cols-[auto_6rem_1fr_auto] sm:gap-x-6 sm:p-7 lg:grid-cols-[auto_1fr_auto] xl:grid-cols-[auto_5.5rem_1fr_auto] print:grid-cols-[auto_1fr_auto] print:gap-x-3 print:p-3 [&+&]:border-t-[1.5px] ${has(o.id) ? "bg-sky" : ""}`}>
                        <input type="checkbox" className="sr-only" checked={has(o.id)} onChange={() => setIds(has(o.id) ? ids.filter((i) => i !== o.id) : [...ids, o.id])} />
                        <Tick on={has(o.id)} />
                        <Drawing id={o.drawing} className="hidden w-full sm:block lg:hidden xl:block print:hidden" />
                        <span><span className="block text-xl font-title leading-tight lg:text-2xl">{o.name}</span><span className="mt-1 block text-lg leading-snug text-soft">{o.text}</span></span>
                        <span className="col-start-2 text-2xl font-title sm:col-start-auto sm:text-right print:col-start-auto print:text-right">{price(o)}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
              </div>

              <aside className="keep flex flex-col border-[1.5px] border-ink bg-paper" aria-label="Total">
                <div className="flex grow flex-col" aria-live="polite">
                  <div className="flex grow flex-col justify-center p-5 sm:p-7 print:p-3">
                    <p className="text-lg font-semibold">Total</p>
                    <p><Amount value={once} className="display block text-[clamp(3.4rem,8vw,7.5rem)] tabular-nums print:!text-[40pt]" /></p>
                    {monthly > 0 && <p className="mt-1 text-2xl font-title">+ <Amount value={monthly} /> por mes</p>}
                  </div>
                  <p className="px-5 pb-2.5 font-semibold sm:px-7 print:px-3">En {p.payments.length === 1 ? "un pago" : `${p.payments.length} pagos`}</p>
                  <ul className="flex border-t-[1.5px] border-ink">
                    {p.payments.map((x, i) => (
                      <li key={x.when} style={{ flex: `${x.percent} 1 0%` }} className={`min-w-0 border-ink px-5 py-4 sm:px-7 lg:py-6 print:px-3 print:py-2.5 [&+&]:border-l-[1.5px] ${i ? "bg-white" : "bg-folder-yellow"}`}>
                        <Amount value={(once * x.percent) / 100} className="block text-xl font-title lg:text-2xl print:text-xl" />
                        <span className="block leading-snug">{x.when}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {p.services?.some((s) => has(s.needs)) && (
                  <div className="border-t-[1.5px] border-ink bg-white p-5 sm:px-7 print:p-3">
                    <p className="font-semibold">Servicios a nombre de ustedes, aparte</p>
                    <dl className="mt-1.5">
                      {p.services.filter((s) => has(s.needs)).map((s) => <div key={s.name} className="flex flex-wrap justify-between gap-x-4 py-1"><dt className="text-soft">{s.name}</dt><dd className="font-semibold">{s.amount}</dd></div>)}
                    </dl>
                  </div>
                )}
                <a href="#avanzar" className="btn w-full print:hidden">{expired ? "Pedir una actualización" : "Avanzar con esta opción"}</a>
              </aside>
            </div>
          </div>
        </section>

        <section id="plazos" className="section keep print:pb-0 print:pt-6" aria-labelledby="plazos-titulo">
          <div className="wrap">
            <Title id="plazos-titulo">{`Listo en ${weeks} semanas`}</Title>
            <div className="mt-10 border-[1.5px] border-ink bg-white print:mt-4">
              <div className="grid border-b-[1.5px] border-ink bg-ink text-white lg:grid-cols-[20rem_1fr] print:grid-cols-[18rem_1fr]" aria-hidden>
                <span className="hidden px-6 py-2.5 font-semibold lg:block print:block">Semana</span>
                <div className="grid" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
                  {Array.from({ length: weeks }, (_, i) => <span key={i} className="py-2.5 text-center font-semibold">{i + 1}</span>)}
                </div>
              </div>
              <ol data-weeks>
                {stages.map((s, i) => (
                  <li key={s.name} className="grid items-center border-ink lg:grid-cols-[20rem_1fr] print:grid-cols-[18rem_1fr] [&+&]:border-t-[1.5px]">
                    <p className="px-4 pt-3.5 text-lg font-bold leading-snug lg:px-6 lg:py-6 print:px-4 print:py-3 print:text-base">
                      {s.name}<span className="sr-only">: {s.from === s.to ? `semana ${s.from}` : `semanas ${s.from} a ${s.to}`}</span>
                    </p>
                    <div className="grid self-stretch py-3 lg:py-4 print:py-2" aria-hidden style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)`, backgroundImage: "linear-gradient(90deg, #d8d5d0 1.5px, transparent 1.5px)", backgroundSize: `${100 / weeks}% 100%` }}>
                      <span data-bar className={`h-9 origin-left self-center border-[1.5px] border-ink print:h-7 ${i === stages.length - 1 ? "bg-folder-green" : "bg-folder-blue"}`} style={{ gridColumn: `${s.from} / ${s.to + 1}` }} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-5 max-w-[70ch] text-pretty text-lg print:mt-3 print:max-w-none">{p.startsWhen}</p>
          </div>
        </section>

        <section id="condiciones" className="section keep border-t-[1.5px] border-ink bg-white print:border-0 print:pb-0 print:pt-6" aria-labelledby="hace-falta">
          <div className="wrap grid gap-14 lg:grid-cols-[7fr_5fr] lg:gap-16 print:grid-cols-[7fr_5fr] print:gap-10">
            <div>
              <Title id="hace-falta" size="md">Qué hace falta para empezar</Title>
              <ul className="mt-8 border-t-[1.5px] border-ink print:mt-5">
                {p.needed.map((n) => (
                  <li key={n.name} className="border-b-[1.5px] border-ink py-4 print:py-2.5">
                    <h3 className="text-xl font-title lg:text-2xl print:text-lg">{n.name}</h3>
                    <p className="mt-0.5 text-lg text-soft print:text-base">{n.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Title size="md">Qué no incluye</Title>
              <ul className="mt-8 border-t-[1.5px] border-ink print:mt-5">
                {p.excluded.map((e) => <li key={e} className="border-b-[1.5px] border-ink py-4 text-xl font-semibold print:py-2.5 print:text-base">{e}</li>)}
              </ul>
              <p className="mt-4 text-lg text-soft print:text-base">Si más adelante lo necesitan, se cotiza aparte.</p>
              {p.terms?.map((x) => <p key={x.name} className="mt-6 text-pretty text-lg print:text-base"><strong>{x.name}.</strong> {x.text}</p>)}
            </div>
          </div>
        </section>

        <section className="section border-t-[1.5px] border-ink keep print:border-0 print:py-8" aria-labelledby="quien">
          <div className="wrap">
            <div data-who className="who">
              <div className="who-face relative aspect-[4/3] bg-folder-yellow"><img src={seated} alt="" width={1027} height={1300} className="absolute inset-0 h-full w-full object-contain object-bottom pt-6 print:pt-3" /></div>
              <div className="flex flex-col justify-center bg-white p-6 sm:p-8 lg:p-6 xl:px-10 print:px-5 print:py-3" style={{ "--row": `1 / ${6 - p.works.length}` } as CSSProperties}>
                <Title id="quien">Quién lo hace</Title>
                <p className="mt-4 max-w-[52ch] text-pretty text-lg leading-relaxed xl:text-xl xl:leading-relaxed print:mt-2 print:text-base print:leading-snug">Franco Aguirre, desarrollador full stack desde 2021. Diseño, programo y publico: hablan siempre con la misma persona, de la primera reunión al día en que sale online.</p>
              </div>
              {p.works.map((w, i) => {
                const { name, url } = sites[w.id];
                const product = products.find((x) => x.id === w.id);
                return (
                  <a
                    key={w.id} href={product ? `https://${SITE}/#producto-${w.id}` : url.startsWith("#") ? `https://${SITE}/${url}` : url} target="_blank" rel="noopener noreferrer"
                    {...(product && { "aria-haspopup": "dialog", onClick: (e: MouseEvent) => { e.preventDefault(); setDemo({ product, why: w.why }); } })}
                    className="who-work group" style={{ "--row": i ? 5 - p.works.length + i : 4, "--half": i ? 2 : 1 } as CSSProperties}
                  >
                    <span className="relative min-h-[8.5rem] overflow-hidden lg:min-h-0 print:min-h-0">
                      <img src={image(w.id)} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]" />
                      {product && <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-ink bg-white transition-colors duration-200 group-hover:bg-folder-yellow print:hidden" aria-hidden><svg viewBox="0 0 20 20" className="h-4 w-4"><path d="M5 2.5v15l12-7.5z" /></svg></span>}
                    </span>
                    <span className="flex flex-col justify-center bg-white p-4 transition-colors duration-200 group-hover:bg-sky lg:px-6 print:px-3 print:py-2">
                      <span className="text-xl font-title underline decoration-2 underline-offset-[.2em] lg:text-2xl print:text-base">{name}</span>
                      <span className="mt-1 text-pretty leading-snug lg:text-lg lg:leading-snug print:text-sm print:leading-snug">{w.why}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
          {demo && <Demo {...demo} onClose={() => setDemo(null)} />}
        </section>

        <section id="avanzar" className="section bg-celeste keep print:bg-white print:py-6" aria-labelledby="avanzar-titulo">
          <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
            <div>
              <Title id="avanzar-titulo" under="#91b2de">{expired ? "La actualizamos" : "Avancemos"}</Title>
              <p className="mt-5 max-w-[40ch] text-pretty text-xl leading-relaxed print:max-w-none print:text-base">
                {expired ? `Esta propuesta venció el ${until}. Escribime y te paso la versión actual: ` : `La propuesta vale hasta el ${until}. Por cualquier duda, escribime: `}
                <a className="font-bold underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]" href={`mailto:${links.email}?subject=${encodeURIComponent(`Propuesta para ${p.client}`)}`}>{links.email}</a>
              </p>
              <p className="mt-2 hidden print:block">Versión online: <a href={`https://${SITE}${location.pathname}${location.search}`}>{SITE}{location.pathname}</a></p>
            </div>
            {!expired && <Accept proposal={p} chosen={chosen} />}
          </div>
        </section>
      </main>
    </div>
  );
}
