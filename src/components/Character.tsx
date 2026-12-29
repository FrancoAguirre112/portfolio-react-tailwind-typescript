import { useId, useRef } from "react";
import { ACCESSORIES, type Prop, type Slot } from "./accessories";
import { useCharacterRig, type Gesture } from "./useCharacterRig";

export type Mood = "open" | "calm" | "happy";

const HAIR = "#40271b";
const HAIR_SHADE = "#2a1810";
const HAIR_LIGHT = "#7a5239";
const BEARD = "#38231a";
const BEARD_SHADE = "#26160f";

const Eye = ({ x, mood }: { x: number; mood: Mood }) => {
  if (mood === "open")
    return <rect x={x - 11} y={300} width={22} height={32} rx={10} fill="#2b2023" />;
  const bend = mood === "calm" ? 330 : 300;
  return (
    <path
      d={`M${x - 17} 316Q${x} ${bend} ${x + 17} 316`}
      fill="none"
      stroke="#2b2023"
      strokeWidth={9}
      strokeLinecap="round"
    />
  );
};

const Brow = ({ x }: { x: number }) => (
  <>
    <rect x={x} y={253} width={63} height={27} rx={13} fill="#e56657" />
    <rect x={x} y={240} width={63} height={28} rx={14} fill={BEARD_SHADE} />
    <rect x={x} y={240} width={63} height={21} rx={10.5} fill={BEARD} />
    <rect x={x + 21} y={243.5} width={21} height={6} rx={3} fill={HAIR_LIGHT} />
  </>
);

/** Highlights, drawn as the rounded strokes the 2023 character had. */
const Strands = ({ d, width = 11 }: { d: string; width?: number }) => (
  <path d={d} fill="none" stroke={HAIR_LIGHT} strokeWidth={width} strokeLinecap="round" />
);

/**
 * Franco: the character from the 2023 portfolio, redrawn as vectors with long hair.
 * It looks at the pointer or the focused field, and its hair and head react through GSAP.
 */
export default function Character({
  prop = "none",
  mood = "open",
  gesture,
  label,
  className = "",
}: {
  prop?: Prop;
  mood?: Mood;
  gesture?: Gesture;
  label?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  useCharacterRig(svg, prop, gesture);

  const shown: Mood = prop === "leaves" && mood === "open" ? "calm" : mood;
  const hat = prop !== "none" && ACCESSORIES[prop].hat;

  const accessories = (slot: Slot) =>
    Object.entries(ACCESSORIES)
      .filter(([, a]) => a.slot === slot)
      .map(([name, a]) => (
        <g key={name} className="character-prop" data-prop={name} data-on={name === prop || undefined}>
          {a.art}
        </g>
      ));

  return (
    <svg
      ref={svg}
      viewBox="-190 -76 986 1000"
      preserveAspectRatio="xMidYMax meet"
      className={`overflow-visible ${className}`}
      data-hat={hat || undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={`${id}-mouth`}>
          <path d="M241 377H364Q360 438 303 440Q245 438 241 377Z" />
        </clipPath>
      </defs>

      <g>
        {/* Long hair falling behind the shoulders */}
        <g data-part="back">
          <path d="M150 186C106 214 100 292 112 360C122 420 78 452 82 520C86 574 122 596 92 668C132 704 190 690 222 652H386C414 690 474 706 514 668C486 604 526 580 526 520C526 456 482 420 494 360C506 292 500 214 456 186Z" fill={HAIR} />
          <path d="M160 330C150 410 158 470 180 520V650H214C160 640 134 600 142 540C148 486 130 440 136 380Z" fill={HAIR_SHADE} />
          <Strands d="M128 408C128 452 104 474 106 520C107 548 118 566 120 592" />
        </g>

        {/* Neck and sweater */}
        <path d="M179 440H426V580H179Z" fill="#f47a67" />
        <path d="M179 440H426V492L378 535Q358 552 335 552H268Q245 552 226 535L179 492Z" fill="#e56657" />
        <path d="M-196 990V884C-196 772 -150 690 -58 664C36 640 104 626 166 598H440C502 626 570 640 664 664C756 690 802 772 802 884V990Z" fill="#1f3a59" />
        <path d="M156 612Q303 672 450 612V598H156Z" fill="#152a42" />
        <rect x={160} y={564} width={286} height={62} rx={11} fill="#1f3a59" />
        {[174, 201, 229, 256, 283, 311, 338, 366, 393, 421].map((x) => (
          <rect key={x} x={x} y={574} width={8} height={44} rx={4} fill="#34577a" />
        ))}

        {/* The lock over one shoulder */}
        <g data-part="lock">
          <path d="M432 300C498 326 484 396 504 448C526 506 480 540 500 594C518 642 490 676 498 716C470 730 444 712 432 684C420 650 446 622 432 578C420 540 440 516 432 476C426 440 428 380 432 300Z" fill={HAIR} />
          <path d="M432 380C428 440 426 452 432 476C440 516 420 540 432 578C446 622 420 650 432 684C438 698 446 708 456 714C446 680 466 640 452 590C444 556 460 520 450 462Z" fill={HAIR_SHADE} />
          <Strands d="M470 416C474 458 492 476 484 520C480 544 474 552 476 576" />
          <Strands d="M484 620C488 642 476 660 476 684" />
        </g>

        <g data-part="bounce">
          <g data-part="head">
            {/* Slicked-back hair on top: hidden under hats */}
            <g data-part="crown" className="character-crown">
              <path d="M140 262C116 208 126 126 176 84C224 46 300 36 368 48C444 62 488 122 482 200C480 226 474 246 464 262Z" fill={HAIR} />
              <Strands d="M240 134C222 110 226 88 256 72" />
              <Strands d="M298 122C290 100 300 82 330 72" />
              <Strands d="M352 126C356 104 380 92 410 98" />
              <Strands d="M402 156C414 138 436 134 456 148" />
              <Strands d="M194 168C168 150 160 130 172 108" />
            </g>

            {accessories("ear")}

            <g data-part="ears">
              <circle cx={157} cy={317} r={28} fill="#f47a67" />
              <circle cx={448} cy={317} r={28} fill="#f47a67" />
              <circle cx={157} cy={317} r={13} fill="#e56657" />
              <circle cx={448} cy={317} r={13} fill="#e56657" />
            </g>

            {/* Beard and sideburns */}
            <path d="M159 200V395Q160 435 190 466L228 505Q246 524 270 525H335Q360 524 376 505L418 464Q448 434 448 395V200Z" fill={BEARD_SHADE} />
            <path d="M159 200V376Q163 408 185 431L222 468Q245 491 272 491H335Q362 491 382 469L425 430Q446 406 448 376V200Z" fill={BEARD} />
            <path d="M157 196V286Q180 270 203 262V196ZM450 196V286Q427 270 404 262V196Z" fill={HAIR} stroke={HAIR} strokeWidth={2} />

            {/* Face, with the forehead the slicked hair leaves open */}
            <path d="M201 232C199 188 214 160 246 148Q303 130 360 148C393 160 408 188 406 232V258Q406 280 424 292V375Q424 382 419 388L388 417Q385 419 385 415V370Q384 355 369 355H234Q219 355 218 370V415Q218 419 214 417L187 387Q183 382 183 375V292Q200 280 201 258Z" fill="#f79879" />

            <g data-part="face">
              <Brow x={203} />
              <Brow x={339.5} />
              <g data-part="eyes">
                <g data-part="lids">
                  <Eye x={234} mood={shown} />
                  <Eye x={372} mood={shown} />
                </g>
              </g>
              <g data-part="nose">
                <rect x={250} y={337} width={107} height={27} rx={12} fill="#e25053" />
                <rect x={277} y={251} width={52} height={118} rx={24} fill="#f47a67" />
                <rect x={303.5} y={277} width={19} height={52} rx={9.5} fill="#f7ad94" />
              </g>
              {accessories("face")}
            </g>

            <g data-part="mouth">
              <g clipPath={`url(#${id}-mouth)`}>
                <path d="M241 377H364V441H241Z" fill="#ae1f3a" />
                <rect x={276} y={390} width={54} height={34} rx={14} fill="#670c1c" />
                <path d="M286 441Q286 410 308 409H366V441Z" fill="#ed2a62" />
                <rect x={301} y={415} width={25} height={5} rx={2.5} fill="#f5567f" />
              </g>
              <path d="M250 377H355V390Q355 398 347 398H258Q250 398 250 390Z" fill="#fff" />
              <path d="M250 377H355V383H250Z" fill="#d9dff2" />
            </g>

            {accessories("top")}
          </g>
        </g>
      </g>
    </svg>
  );
}
