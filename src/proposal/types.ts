import type { SiteId } from "../data";
import type { DrawingId } from "./drawings";

/** One client proposal. The files live in `propuestas/` (never in git) and are published with `npm run propuesta`. */
export type Proposal = {
  /** The file name, and the link: `/propuesta/<id>`. Ends in a random part, so it cannot be guessed. */
  id: string;
  client: string;
  /** What is being built, in a few words: "Desarrollo de aplicación web". */
  kind: string;
  title: string;
  summary: string;
  /** Issue date, `YYYY-MM-DD`. */
  date: string;
  validDays: number;
  /** Where the client is today and what changes with the project. */
  changes?: { from: string; to: string }[];
  modules: { drawing: DrawingId; name: string; text: string }[];
  flow?: { title: string; steps: { name: string; text: string }[] };
  base: { name: string; text: string; price: number; monthly?: number };
  /** Extras the client can add. `id` is a single word: it goes in the link and in the PDF name. */
  options: { id: string; drawing: DrawingId; name: string; text: string; price?: number; monthly?: number }[];
  /** Shares of the one-off price, adding up to 100. */
  payments: { when: string; percent: number }[];
  /** Services the client pays directly to others. `needs` ties one to an option. */
  services?: { name: string; amount: string; needs?: string }[];
  /** Weeks, both included. */
  stages: { name: string; from: number; to: number; needs?: string }[];
  startsWhen: string;
  needed: { name: string; text: string }[];
  excluded: string[];
  terms?: { name: string; text: string }[];
  works: { id: SiteId; why: string }[];
};

const number = new Intl.NumberFormat("es-AR");
export const usd = (n: number) => `USD ${number.format(n)}`;

const day = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (iso: string, plusDays = 0) => day.format(Date.parse(iso) + plusDays * 864e5);
export const isExpired = (p: Proposal, now = Date.now()) => now > Date.parse(p.date) + (p.validDays + 1) * 864e5;

/** Chosen extras in the order of the proposal, whatever the order they were ticked in. */
export const pick = (p: Proposal, asked: string[]) => p.options.filter((o) => asked.includes(o.id));

export const totals = (p: Proposal, chosen: Proposal["options"]) => ({
  once: chosen.reduce((sum, o) => sum + (o.price ?? 0), p.base.price),
  monthly: chosen.reduce((sum, o) => sum + (o.monthly ?? 0), p.base.monthly ?? 0),
});

export const pdfName = (chosen: { id: string }[]) => chosen.map((o) => o.id).join("-") || "base";
