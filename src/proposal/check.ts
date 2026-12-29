import { image, sites } from "../data";
import { scenes } from "./drawings";
import type { Proposal } from "./types";

/** What would break or mislead in a proposal file, in words. Run before publishing. */
export const problems = (p: Proposal) => {
  const found: string[] = [];
  const need = (ok: unknown, text: string) => { if (!ok) found.push(text); };
  for (const key of ["client", "kind", "title", "summary", "startsWhen"] as const) need(p[key]?.trim(), `Falta "${key}"`);
  need(/^\d{4}-\d{2}-\d{2}$/.test(p.date) && !Number.isNaN(Date.parse(p.date)), "La fecha va como AAAA-MM-DD");
  need(p.validDays > 0, "Faltan los días de validez");
  need(p.payments.reduce((sum, x) => sum + x.percent, 0) === 100, "Los pagos no suman 100 %");
  need(p.options.length <= 5, "Más de 5 opcionales: el PDF tiene una versión por combinación");
  p.options.forEach((o) => {
    need(/^[a-z]+$/.test(o.id), `El id del opcional "${o.id}" va en una palabra, en minúsculas y sin tildes`);
    need(o.price !== undefined || o.monthly !== undefined, `"${o.name}" no tiene precio`);
  });
  need(new Set(p.options.map((o) => o.id)).size === p.options.length, "Hay dos opcionales con el mismo id");
  [...p.modules, ...p.options].forEach((x) => need(x.drawing in scenes, `No existe el dibujo "${x.drawing}". Hay: ${Object.keys(scenes).join(", ")}`));
  [...p.stages, ...(p.services ?? [])].forEach((x) => need(!x.needs || p.options.some((o) => o.id === x.needs), `"${x.name}" depende de un opcional que no existe: ${x.needs}`));
  p.stages.forEach((x) => need(x.from >= 1 && x.to >= x.from, `Semanas mal puestas en "${x.name}"`));
  need(p.works.length >= 1 && p.works.length <= 3, "Van de uno a tres trabajos");
  p.works.forEach((w) => need(sites[w.id] && image(w.id), `No hay trabajo con captura para "${w.id}"`));
  return found;
};
