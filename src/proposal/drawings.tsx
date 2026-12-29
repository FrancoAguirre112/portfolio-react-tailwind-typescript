import type { ReactNode } from "react";

const INK = "#15171f";
const C = { pink: "#f9b6cf", orange: "#fba35f", yellow: "#ffd264", green: "#b4dd86", blue: "#8dbcf6", lilac: "#c8b8f3", sky: "#cfe3fa", white: "#fff" };

const lines = (x: number, y: number, widths: number[], gap = 11) => (
  <path d={widths.map((w, i) => `M${x} ${y + i * gap}h${w}`).join("")} strokeWidth={4} opacity={0.28} />
);
const Screen = ({ children }: { children: ReactNode }) => (
  <>
    <rect x={30} y={18} width={180} height={124} rx={8} fill={C.white} />
    <path d="M30 38V26a8 8 0 0 1 8-8h164a8 8 0 0 1 8 8v12Z" fill={INK} />
    <g stroke="none"><circle cx={42} cy={28} r={3} fill="#ff6b5e" /><circle cx={52} cy={28} r={3} fill="#ffc53d" /><circle cx={62} cy={28} r={3} fill="#58c96b" /></g>
    {children}
  </>
);
const Done = ({ x, y, r = 15 }: { x: number; y: number; r?: number }) => (
  <><circle cx={x} cy={y} r={r} fill={C.green} /><path d={`M${x - r * 0.42} ${y}l${r * 0.3} ${r * 0.34}l${r * 0.56} ${-r * 0.66}`} strokeWidth={3} /></>
);
const Person = ({ x, y, fill, k = 1 }: { x: number; y: number; fill: string; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-17 24a17 17 0 0 1 34 0Z" fill={fill} /><circle cy={-6} r={10} fill={C.white} /></g>
);
const Month = ({ x, y, on }: { x: number; y: number; on: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={74} height={72} rx={7} fill={C.white} /><path d="M0 18V7a7 7 0 0 1 7-7h60a7 7 0 0 1 7 7v11Z" fill={C.blue} />
    <g stroke="none" fill={C.sky}>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={9 + (i % 3) * 20} y={27 + Math.floor(i / 3) * 20} width={15} height={14} rx={2} fill={i === 4 ? on : undefined} />)}</g>
  </g>
);

/** One small scene per thing Franco builds, all in the line of the portfolio's windows. */
export const scenes = {
  web: (
    <Screen><rect x={44} y={52} width={72} height={76} fill={C.blue} /><path d="m44 116 24-28 18 20 12-12 18 20v12H44Z" fill={C.green} /><circle cx={98} cy={70} r={8} fill={C.yellow} />{lines(130, 58, [64, 50, 58])}<rect x={130} y={104} width={52} height={20} rx={4} fill={INK} /></Screen>
  ),
  users: (
    <>
      <rect x={28} y={30} width={84} height={104} rx={8} fill={C.sky} /><rect x={128} y={30} width={84} height={104} rx={8} fill={C.sky} />
      <Person x={64} y={64} fill={C.pink} k={0.9} /><Person x={176} y={64} fill={C.yellow} k={0.9} />
      <rect x={72} y={16} width={96} height={128} rx={8} fill={C.white} /><path d="M108 16h24v8h-24Z" fill={INK} /><Person x={120} y={62} fill={C.blue} k={1.35} />{lines(92, 112, [56, 36])}
      <Done x={166} y={130} />
    </>
  ),
  folder: (
    <>
      <path d="M36 40a8 8 0 0 1 8-8h42l12 14h98a8 8 0 0 1 8 8v78a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8Z" fill={C.orange} />
      <rect x={58} y={18} width={78} height={90} rx={4} fill={C.white} transform="rotate(-5 97 63)" />{lines(72, 40, [46, 34])}
      <rect x={116} y={24} width={72} height={82} rx={4} fill={C.sky} transform="rotate(6 152 65)" /><path d="m126 84 16-20 12 13 9-9 14 18" />
      <path d="M36 74a8 8 0 0 1 8-8h152a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8Z" fill={C.yellow} />
      <rect x={56} y={92} width={66} height={26} rx={3} fill={C.white} />{lines(66, 105, [44])}
      <Done x={176} y={110} r={14} />
    </>
  ),
  calculator: (
    <>
      <path d="M124 22h82v114l-10-7-10 7-10-7-11 7-10-7-10 7-10-7-11 7Z" fill={C.white} />{lines(152, 42, [40, 28, 40, 22])}<path d="M150 104h44" /><path d="M164 116h30" strokeWidth={5} />
      <rect x={34} y={14} width={104} height={132} rx={10} fill={C.blue} /><rect x={46} y={27} width={80} height={27} rx={4} fill={C.white} /><path d="M84 41h32" strokeWidth={5} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={46 + c * 29} y={64 + r * 25} width={22} height={18} rx={4} fill={c === 2 ? (r === 2 ? C.orange : C.yellow) : C.white} />))}
    </>
  ),
  receipt: (
    <>
      <path d="M62 14h116v126l-11-8-12 8-12-8-11 8-12-8-12 8-11-8-12 8-11-8-12 8Z" fill={C.white} />
      <path d="M62 34V14h116v20Z" fill={INK} />{lines(76, 50, [44, 34])}<path d="M142 50h22M142 61h22" strokeWidth={4} />
      <rect x={52} y={74} width={136} height={24} rx={4} fill={C.pink} /><path d="M66 86h42M140 82h20M140 90h20M155 78l-10 16" strokeWidth={3} />
      {lines(76, 112, [52])}<path d="M142 112h22" strokeWidth={4} />
      <circle cx={188} cy={122} r={18} fill={C.sky} /><path d="m201 135 13 13" strokeWidth={6} />
    </>
  ),
  document: (
    <>
      <rect x={96} y={16} width={96} height={118} rx={5} fill={C.sky} transform="rotate(6 144 75)" />
      <path d="M52 20a6 6 0 0 1 6-6h70l26 26v98a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6Z" fill={C.white} /><path d="M128 14v26h26Z" fill={C.blue} />
      {lines(68, 38, [42])}{lines(68, 58, [70, 62, 70, 40])}<path d="M68 122c8-14 14-14 12-3s8 5 13-3 7 6 15 1" strokeWidth={3} />
      <circle cx={170} cy={116} r={21} fill={C.yellow} /><path d="M170 105v19m-8-8 8 8 8-8" strokeWidth={3.5} />
    </>
  ),
  law: (
    <>
      <path d="M120 40c-22-14-54-16-88-12v98c34-4 66-2 88 12 22-14 54-16 88-12V28c-34-4-66-2-88 12Z" fill={C.white} /><path d="M120 40v98" />
      {lines(46, 52, [54, 46, 54, 38, 50])}
      <path d="M150 30h32v46l-16-11-16 11Z" fill={C.orange} />{lines(140, 92, [54, 40, 48])}
      <text x={166} y={57} textAnchor="middle" fontSize={24} fontWeight={800} fill={INK} stroke="none">§</text>
    </>
  ),
  send: (
    <>
      <path d="M62 60 128 16l66 44v74H62Z" fill={C.blue} /><rect x={78} y={24} width={100} height={84} rx={4} fill={C.white} />{lines(92, 42, [58, 72, 46])}
      <path d="M62 60v74a6 6 0 0 0 6 6h120a6 6 0 0 0 6-6V60l-66 46Z" fill={C.sky} /><path d="m64 138 48-42m80 42-48-42" />
      <path d="M16 82h30M24 100h22M10 118h36" strokeWidth={3.5} /><circle cx={194} cy={58} r={18} fill={C.yellow} /><path d="M186 58h16m-7-7 7 7-7 7" strokeWidth={3.5} />
    </>
  ),
  ai: (
    <>
      <path d="M96 18h108a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8h-4v12l-14-12H96a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z" fill={C.sky} />{lines(102, 33, [88, 58], 12)}
      <path d="M36 72h134a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8H58l-16 12v-12h-6a8 8 0 0 1-8-8V80a8 8 0 0 1 8-8Z" fill={C.white} />{lines(44, 88, [108, 84], 12)}
      <rect x={42} y={112} width={86} height={20} rx={10} fill={C.yellow} /><path d="M66 122h50" strokeWidth={3.5} /><path d="M50 118h7v9l-3.500-3-3.500 3Z" fill={INK} strokeWidth={1} />
      <path d="M194 88c2 13 6 17 19 19-13 2-17 6-19 19-2-13-6-17-19-19 13-2 17-6 19-19Z" fill={C.lilac} />
    </>
  ),
  panel: (
    <Screen><path d="M30 38h44v104H38a8 8 0 0 1-8-8Z" fill={C.sky} />{lines(41, 56, [22, 22, 22, 22], 18)}
      {[52, 78, 104].map((y, i) => <g key={y}>{lines(88, y + 8, [[52, 40, 48][i]])}<rect x={164} y={y} width={32} height={17} rx={8.5} fill={i === 1 ? C.white : C.green} /><circle cx={i === 1 ? 172.5 : 187.5} cy={y + 8.5} r={5.5} fill={INK} /></g>)}</Screen>
  ),
  care: (
    <Screen><path d="M42 96h34l10-26 16 48 14-34 7 12h40" strokeWidth={4} /><path d="M184 62c10 6 18 8 28 8 0 30-8 46-28 56-20-10-28-26-28-56 10 0 18-2 28-8Z" fill={C.green} /><path d="m173 94 8 9 15-17" strokeWidth={4} /></Screen>
  ),
  calendar: (
    <>
      <rect x={42} y={24} width={156} height={118} rx={8} fill={C.white} /><path d="M42 50V32a8 8 0 0 1 8-8h140a8 8 0 0 1 8 8v18Z" fill={INK} /><path d="M78 14v20M162 14v20" strokeWidth={6} />
      <g strokeWidth={0}>{Array.from({ length: 15 }, (_, i) => <rect key={i} x={54 + (i % 5) * 27.500} y={62 + Math.floor(i / 5) * 25} width={21} height={18} rx={3} fill={[2, 3, 9, 10].includes(i) ? C.pink : C.sky} />)}</g>
      <rect x={106} y={84} width={27} height={24} rx={4} fill={C.green} /><path d="m113 96 5 5 9-10" strokeWidth={3} />
    </>
  ),
  card: (
    <>
      <rect x={58} y={20} width={140} height={90} rx={10} fill={C.sky} transform="rotate(7 128 65)" /><rect x={36} y={40} width={150} height={94} rx={10} fill={C.blue} /><path d="M36 60h150v18H36Z" fill={INK} />
      <rect x={52} y={94} width={28} height={22} rx={4} fill={C.yellow} /><path d="M96 112h44" strokeWidth={5} /><Done x={184} y={124} r={20} />
    </>
  ),
  mail: (
    <>
      <rect x={36} y={34} width={160} height={104} rx={8} fill={C.white} /><path d="m38 42 78 58 78-58" /><path d="m40 134 52-50m100 50-52-50" /><circle cx={194} cy={38} r={20} fill={C.orange} /><path d="M194 28v11M194 46v1" strokeWidth={5} />
    </>
  ),
  sync: (
    <>
      <Month x={22} y={44} on={C.pink} /><Month x={144} y={44} on={C.pink} /><path d="M78 30c24-18 60-18 82 0m0 0-1-13m1 13-13 1M162 130c-24 18-60 18-82 0m0 0 1 13m-1-13 13-1" strokeWidth={4} />
    </>
  ),
  shop: (
    <>
      <path d="M50 70h140v72H50Z" fill={C.white} /><rect x={66} y={86} width={52} height={36} fill={C.sky} /><path d="M136 142V86h36v56" fill={C.blue} /><circle cx={164} cy={116} r={2} fill={INK} />
      <path d="M52 22h136l16 40H36Z" fill={C.white} /><path d="M52 22h27l-9 40H36ZM106 22h28l4 40h-34ZM161 22h27l16 40h-34Z" fill={C.orange} /><path d="M36 62a17 14 0 0 0 34 0 17 14 0 0 0 34 0 17 14 0 0 0 34 0 17 14 0 0 0 32 0 17 14 0 0 0 34 0Z" fill={C.yellow} />
    </>
  ),
  map: (
    <>
      <path d="m28 40 58-16 68 16 58-16v98l-58 16-68-16-58 16Z" fill={C.green} /><path d="M86 24v98l68 16V40Z" fill={C.sky} /><path d="M40 110c30-34 60 6 92-26s40-22 68-30" strokeDasharray="2 9" strokeWidth={4} />
      <path d="M124 22c17 0 29 12 29 28 0 20-29 44-29 44S95 70 95 50c0-16 12-28 29-28Z" fill={C.orange} /><circle cx={124} cy={50} r={10} fill={C.white} />
    </>
  ),
  chart: (
    <Screen><path d="M50 52v74h144" /><rect x={64} y={98} width={20} height={28} fill={C.sky} /><rect x={94} y={86} width={20} height={40} fill={C.blue} /><rect x={124} y={76} width={20} height={50} fill={C.yellow} /><rect x={154} y={60} width={20} height={66} fill={C.green} /></Screen>
  ),
  search: (
    <>
      <rect x={28} y={28} width={156} height={36} rx={18} fill={C.white} /><path d="M66 46h72" strokeWidth={4} opacity={0.3} /><circle cx={48} cy={45} r={7} /><path d="m53 50 5 5" />
      <rect x={42} y={78} width={160} height={30} rx={5} fill={C.yellow} />{lines(56, 93, [94])}<rect x={42} y={116} width={160} height={24} rx={5} fill={C.white} />{lines(56, 128, [70])}<path d="M186 100V86m-6 6 6-6 6 6" strokeWidth={3.500} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type DrawingId = keyof typeof scenes;

export const Drawing = ({ id, className = "" }: { id: DrawingId; className?: string }) => (
  <svg viewBox="0 0 240 160" className={className} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" aria-hidden>{scenes[id]}</svg>
);
