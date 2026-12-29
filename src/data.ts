import type { Prop } from "./components/accessories";

const files = import.meta.glob<string>(["./assets/work/*.webp", "./assets/film/*.{webp,mp4}", "./assets/logos/*.svg", "./assets/poses/*.webp", "./assets/brands/*.{svg,webp}"], {
  eager: true,
  query: "?url",
  import: "default",
});

export const image = (name: string) => files[`./assets/work/${name}.webp`];
export const film = (name: string) => ({
  src: files[`./assets/film/${name}.mp4`],
  poster: files[`./assets/film/${name}.webp`],
});

export const pose = (name: string) => files[`./assets/poses/${name}.webp`];
export const logo = (name: string) => files[`./assets/logos/${name}.svg`];
export const brand = (name: string) => files[`./assets/brands/${name}.svg`] ?? files[`./assets/brands/${name}.webp`];

export type Site = { name: string; url: string; tags: string[] };

/** Everything the page can show. The three products live on this same page or on their own site. */
export const sites = {
  mcdonalds: { name: "McDonald's", url: "#caso-mcdonalds", tags: ["Next.js", "Phaser"] },
  rtn: { name: "RTN Digital Hub", url: "https://www.rtndigitalhub.com", tags: [] },
  tribeca: { name: "Tribeca Haus", url: "https://www.tribecahaus.design", tags: ["Next.js", "Medusa", "PostgreSQL"] },
  berna: { name: "Berna Internacional", url: "https://berna-internacional.vercel.app", tags: ["Next.js", "GSAP"] },
  chula: { name: "CHULA", url: "https://chula.com.ar", tags: ["Next.js", "GSAP"] },
  carnes: { name: "Carnes Market", url: "https://carnesmarket.com", tags: ["Next.js", "PostgreSQL"] },
  vista: { name: "VISTA Oftalmólogos", url: "https://www.vistaoftalmologos.com.ar", tags: ["Next.js", "GSAP"] },
  pepem: { name: "Pepem", url: "https://www.pepem.com.mx", tags: ["Next.js", "GSAP"] },
  showmusic: { name: "Show Music", url: "https://showmusic.com.ar", tags: ["WordPress"] },
  loureiro: { name: "Adrián Loureiro", url: "https://adrian-loureiro.vercel.app", tags: ["Next.js", "GSAP"] },
  mermoz: { name: "Mermoz", url: "https://mermoz.cl", tags: ["WordPress"] },
  verne: { name: "Verne", url: "https://www.mrverne.com", tags: ["Next.js", "GSAP"] },
  central: { name: "Central de Productos", url: "https://www.centraldeproductos.com.ar", tags: ["Next.js", "GSAP"] },
  kiwatec: { name: "Kiwatec", url: "https://kiwatec.vercel.app", tags: ["React", "GSAP"] },
  marina: { name: "Marina Méndez", url: "https://www.marinamendez.com", tags: ["React"] },
  padovani: { name: "Diesel Padovani", url: "https://www.dieselpadovani.com.ar", tags: ["Next.js"] },
  terminado: { name: "Terminado", url: "#producto-terminado", tags: ["Next.js", "GSAP"] },
  metriq: { name: "Metriq", url: "#producto-metriq", tags: ["Next.js", "GSAP"] },
  intrakio: { name: "INTRAKIO", url: "https://intrakio.com", tags: [] },
} satisfies Record<string, Site>;

export type SiteId = keyof typeof sites;

/** What a visitor may need, and the work that proves it. The form uses the same ids. */
export const folders = [
  { id: "store", color: "#f9b6cf", prop: "headphones", works: ["tribeca", "showmusic", "mermoz"] },
  { id: "bookings", color: "#8dbcf6", prop: "glasses", works: ["vista", "mermoz"] },
  { id: "app", color: "#fba35f", prop: "butcher", works: ["carnes", "terminado"] },
  { id: "wow", color: "#c8b8f3", prop: "sunglasses", works: ["chula", "berna"] },
  { id: "company", color: "#b4dd86", prop: "beret", works: ["pepem", "loureiro", "central"] },
  { id: "auto", color: "#ffd264", prop: "pencil", works: ["metriq", "intrakio"] },
] as const satisfies readonly { id: string; color: string; prop: Prop; works: readonly SiteId[] }[];

export type FolderId = (typeof folders)[number]["id"];
export const NEEDS = [...folders.map((f) => f.id), "other"] as const;
export type Need = (typeof NEEDS)[number];
export const STAGES = ["idea", "design", "site", "agency"] as const;
export type Stage = (typeof STAGES)[number];

export const cases = [
  { id: "mcdonalds", color: "#cdbdf0" },
  { id: "carnes", color: "#f6e7dc" },
  { id: "tribeca", color: "#e4ddd4" },
  { id: "chula", color: "#f9d4d6" },
  { id: "vista", color: "#d3ebfb" },
] as const satisfies readonly { id: SiteId; color: string }[];

/** Each product on film, then its screens: `<id>-1.webp` onwards and `<id>-celu.webp`. */
export const products = [
  { id: "terminado", url: "https://www.termina.do", color: "#ffd264", stage: "#e4e8f1" },
  { id: "metriq", url: "https://www.metriq.ar", color: "#c8b8f3", stage: "#ece8fb" },
  { id: "intrakio", url: "https://intrakio.com", color: "#b4dd86", stage: "#160a2e" },
] as const satisfies readonly { id: SiteId; url: string; color: string; stage: string }[];

/** The wall of clients, each on a colour of its own site. `size` is the logo's share of the tile. */
export const brands = [
  { id: "mcdonalds", color: "#da291c", size: "h-[62%]", wide: true },
  { id: "tribeca", color: "#2b2723", size: "h-[62%]" },
  { id: "carnes", color: "#fbf8f4", size: "w-[62%]" },
  { id: "showmusic", color: "#0b0b0d", size: "w-[82%]" },
  { id: "pepem", color: "#2f4a3d", size: "h-[72%]" },
  { id: "chula", color: "#dc0125", size: "w-[62%]" },
  { id: "rtn", color: "#f3eeff", size: "w-[56%]", wide: true },
  { id: "vista", color: "#ffffff", size: "w-[66%]" },
  { id: "mermoz", color: "#ffffff", size: "w-[62%]" },
  { id: "verne", color: "#111111", size: "w-[56%]" },
  { id: "loureiro", color: "#fbf3ea", size: "h-[70%]" },
  { id: "kiwatec", color: "#17255a", size: "h-[64%]" },
  { id: "padovani", color: "#101316", size: "w-[70%]" },
] as const satisfies readonly { id: SiteId; color: string; size: string; wide?: boolean }[];

export const gallery = [
  { id: "berna", group: "companies" },
  { id: "showmusic", group: "stores" },
  { id: "pepem", group: "companies" },
  { id: "loureiro", group: "people" },
  { id: "mermoz", group: "stores" },
  { id: "verne", group: "people" },
  { id: "central", group: "companies" },
  { id: "kiwatec", group: "companies" },
  { id: "marina", group: "people" },
  { id: "padovani", group: "companies" },
] as const satisfies readonly { id: SiteId; group: string }[];

export const FILTERS = ["all", "stores", "companies", "people"] as const;
export type Filter = (typeof FILTERS)[number];

/** Taken from each repository's package.json; the two shops run on WordPress. */
export const codeTools = [
  ["Next.js", "nextjs"], ["React", "react"], ["TypeScript", "typescript"], ["Tailwind", "tailwind"],
  ["GSAP", "gsap"], ["WordPress", "wordpress"], ["Medusa", "medusa"], ["PostgreSQL", "postgresql"],
];
export const designTools = [["Figma", "figma"], ["Photoshop", "photoshop"], ["Illustrator", "illustrator"], ["Premiere", "premiere"], ["After Effects", "aftereffects"]];

/** Each question brings its own pose and colour. */
export const questions = [
  { id: "cost", color: "#b4dd86" },
  { id: "time", color: "#91b2de" },
  { id: "ready", color: "#fba35f" },
  { id: "update", color: "#c8b8f3" },
  { id: "help", color: "#ffd264" },
  { id: "agencies", color: "#f9b6cf" },
];

export const links = {
  email: "francoaguirretrabajo@gmail.com",
  github: "https://github.com/FrancoAguirre112",
  linkedin: "https://www.linkedin.com/in/franco-javier-aguirre/",
};
