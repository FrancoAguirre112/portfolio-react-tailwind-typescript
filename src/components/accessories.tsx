/* eslint-disable react-refresh/only-export-components -- drawings used as data */
import type { ReactNode } from "react";

/** What the character wears for each project. */
export type Prop =
  | "none"
  | "pencil"
  | "duck"
  | "sunglasses"
  | "butcher"
  | "glasses"
  | "leaves"
  | "headphones"
  | "beret"
  | "apple";

/**
 * Where each accessory sits, so it moves with the right part of the head:
 * behind the ear, on the face, or on top of the hair.
 */
export type Slot = "ear" | "face" | "top";

type Accessory = {
  slot: Slot;
  /** Hats replace the hair on top; the long hair keeps falling from under the brim. */
  hat?: boolean;
  art: ReactNode;
};

const HAIR = "#40271b";

/** Hexagonal lens, the shape of Franco's own sunglasses. */
const lens = (x: number) =>
  `M${x - 33} 280H${x + 33}Q${x + 42} 280 ${x + 46} 289L${x + 51} 304Q${x + 54} 312 ${x + 50} 320L${x + 37} 346Q${x + 32} 356 ${x + 21} 356H${x - 21}Q${x - 32} 356 ${x - 37} 346L${x - 50} 320Q${x - 54} 312 ${x - 51} 304L${x - 46} 289Q${x - 42} 280 ${x - 33} 280Z`;

/** Laurel leaves along the hairline, both sides pointing to the middle of the forehead. */
const laurel = [-78, -62, -46, -30, -14, 14, 30, 46, 62, 78].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const x = 303 + 152 * Math.sin(a);
  const y = 236 - 112 * Math.cos(a);
  const lean = deg < 0 ? 34 : -34;
  return (
    <path
      key={deg}
      d="M0 6C-20 -14 -18 -44 0 -64C18 -44 20 -14 0 6Z"
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg + lean})`}
      fill={i % 2 ? "#5cab80" : "#3b8263"}
    />
  );
});

export const ACCESSORIES: Record<Exclude<Prop, "none">, Accessory> = {
  pencil: {
    slot: "ear",
    art: (
      <g transform="translate(452 322) rotate(20)">
        <rect x={-13} y={-176} width={26} height={196} fill="#f2b33d" />
        <rect x={-13} y={-176} width={9} height={196} fill="#d99520" />
        <path d="M-13 -176H13L0 -220Z" fill="#f3d3b0" />
        <path d="M-4.500 -205H4.500L0 -220Z" fill="#2b2b2b" />
      </g>
    ),
  },
  duck: {
    slot: "top",
    art: (
      <g>
        <g transform="translate(252 -38)">
          <path d="M-14 38C-2 48 8 44 18 40C16 22 12 -2 38 -10C62 -16 80 2 74 24C96 34 104 52 98 68C92 86 70 94 46 94C14 94 -10 74 -14 38Z" fill="#ffd04a" />
          <path d="M22 60C36 50 62 50 74 62C64 78 36 80 22 60Z" fill="#eeb02c" />
          <path d="M72 2C88 0 100 6 104 14C92 20 80 20 72 18Z" fill="#f08a24" />
          <circle cx={56} cy={6} r={5} fill="#22283a" />
        </g>
        {/* A tuft in front, so it sits in the hair and not on it. */}
        <path d="M226 62C240 44 252 56 262 44C274 58 288 40 300 50C314 38 326 56 340 44C352 58 366 46 378 64L372 84H232Z" fill={HAIR} />
      </g>
    ),
  },
  sunglasses: {
    slot: "face",
    art: (
      <g>
        <path d="M166 296L184 292M440 296L422 292" stroke="#c9962f" strokeWidth={9} strokeLinecap="round" />
        <path d="M280 300Q303 284 326 300" fill="none" stroke="#c9962f" strokeWidth={9} />
        {[232, 374].map((x) => (
          <g key={x}>
            <path d={lens(x)} fill="#d31228" stroke="#e3b04b" strokeWidth={8} />
            <path d={`M${x - 34} 306L${x - 16} 292M${x - 24} 322L${x + 8} 294`} stroke="#ff8a92" strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },
  butcher: {
    slot: "top",
    hat: true,
    art: (
      <g>
        <g transform="translate(304 74) scale(.88 .8) translate(-304 -74)">
          <path d="M150 72C84 66 72 -18 142 -30C154 -88 236 -104 278 -68C312 -110 404 -100 426 -44C496 -50 532 34 462 74Z" fill="#e6edf7" />
          <path d="M150 72C116 69 95 45 95 20C112 44 146 52 172 44C196 62 238 60 262 42C292 62 336 60 360 40C384 58 430 54 452 36C474 32 488 20 496 4C500 34 490 58 462 74Z" fill="#c2d0e6" />
        </g>
        <path d="M142 196L148 62Q304 26 462 62L468 196Q304 146 142 196Z" fill="#e6edf7" />
        <path d="M196 62L194 142M250 50L249 132M304 46V128M358 50L359 132M414 62L416 142" stroke="#c2d0e6" strokeWidth={8} strokeLinecap="round" />
        <path d="M138 206L141 148Q304 100 469 148L472 206Q304 154 138 206Z" fill="#c8231f" />
        <path d="M138 206L139 190Q304 138 471 190L472 206Q304 154 138 206Z" fill="#9c1613" />
      </g>
    ),
  },
  glasses: {
    slot: "face",
    art: (
      <g fill="none" stroke="#0a7fc0" strokeWidth={11}>
        <path d="M160 304L186 308M446 304L420 308M280 310Q303 294 326 310" strokeLinecap="round" />
        <rect x={184} y={274} width={96} height={84} rx={36} fill="#e9f7ff" fillOpacity={0.35} />
        <rect x={326} y={274} width={96} height={84} rx={36} fill="#e9f7ff" fillOpacity={0.35} />
      </g>
    ),
  },
  leaves: {
    slot: "top",
    art: (
      <g>
        <path d="M153 226C160 90 446 90 453 226" fill="none" stroke="#2c5a43" strokeWidth={9} strokeLinecap="round" />
        {laurel}
        <circle cx={303} cy={122} r={15} fill="#e0ab45" />
      </g>
    ),
  },
  headphones: {
    slot: "top",
    art: (
      <g>
        <path d="M132 270V190C132 -34 474 -34 474 190V270" fill="none" stroke="#7d2d98" strokeWidth={26} strokeLinecap="round" />
        <path d="M168 96C196 34 262 14 303 14" fill="none" stroke="#d98bee" strokeWidth={8} strokeLinecap="round" />
        <rect x={98} y={250} width={64} height={134} rx={28} fill="#c23fe0" />
        <rect x={444} y={250} width={64} height={134} rx={28} fill="#c23fe0" />
        <rect x={148} y={266} width={22} height={102} rx={11} fill="#5a1c70" />
        <rect x={436} y={266} width={22} height={102} rx={11} fill="#5a1c70" />
        <rect x={110} y={280} width={10} height={54} rx={5} fill="#f0b4ff" />
        <rect x={486} y={280} width={10} height={54} rx={5} fill="#f0b4ff" />
      </g>
    ),
  },
  beret: {
    slot: "top",
    hat: true,
    art: (
      <g>
        <path d="M322 0Q322 -26 340 -34" fill="none" stroke="#5e0919" strokeWidth={13} strokeLinecap="round" />
        <path d="M146 182C70 158 92 58 196 18C310 -26 494 -2 540 74C566 124 530 172 464 186Q304 140 146 182Z" fill="#8c1029" />
        <path d="M464 186C530 172 566 124 540 74C538 116 488 142 430 142C330 140 220 132 112 118C112 146 124 174 146 182Q304 140 464 186Z" fill="#6d0a1e" />
        <path d="M150 70C172 44 212 26 256 18" fill="none" stroke="#c04a62" strokeWidth={11} strokeLinecap="round" />
        <path d="M140 206L142 172Q304 124 468 172L470 206Q304 154 140 206Z" fill="#4c0614" />
      </g>
    ),
  },
  apple: {
    slot: "top",
    art: (
      <g>
        <g transform="translate(303 4) rotate(-6)">
          <path d="M0 -34C-22 -54 -62 -38 -60 4C-58 40 -30 62 0 52C30 62 58 40 60 4C62 -38 22 -54 0 -34Z" fill="#7cbf3a" />
          <path d="M-40 -6C-40 -22 -30 -30 -20 -30" fill="none" stroke="#c6ea97" strokeWidth={8} strokeLinecap="round" />
          <path d="M0 -32Q0 -54 10 -64" fill="none" stroke="#603015" strokeWidth={7} strokeLinecap="round" />
          <path d="M8 -50C20 -72 44 -74 56 -64C46 -46 24 -42 8 -50Z" fill="#3f8a35" />
        </g>
        <path d="M232 64C244 46 256 58 266 46C278 58 290 44 302 52C316 42 328 56 340 46C352 58 364 48 374 66L368 84H238Z" fill={HAIR} />
      </g>
    ),
  },
};
