import type { ServiceArt as ServiceArtKind } from "@/content/services";
import { palette as c } from "@/components/three/palette";

/**
 * Spot illustrations for the five parts of Metro, drawn in the same palette
 * as the 3D diorama: navy outline accents, marigold, vermilion and cream.
 * Decorative: the card's heading names the service.
 */
export function ServiceArt({ kind, className }: { kind: ServiceArtKind; className?: string }) {
  const Art = ART[kind];
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}

const NAVY = c.navy;
const STROKE = { stroke: NAVY, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A row of marigold beads, the motif that ties the illustrations together. */
function Beads({ d, n, r = 4.2 }: { d: [number, number][]; n: number; r?: number }) {
  // Linear interpolation along a polyline.
  const pts: [number, number][] = [];
  const segs = d.length - 1;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * segs;
    const k = Math.min(Math.floor(t), segs - 1);
    const f = t - k;
    const [ax, ay] = d[k]!;
    const [bx, by] = d[k + 1]!;
    pts.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
  }
  return (
    <>
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 3 === 1 ? c.pink : i % 3 === 2 ? c.marigoldDeep : c.marigold} />
      ))}
    </>
  );
}

function Banquet() {
  return (
    <g>
      <ellipse cx="100" cy="142" rx="86" ry="10" fill={c.lawn} opacity="0.55" />
      {/* Red carpet in perspective */}
      <path d="M88 146 L112 146 L106 98 L94 98 Z" fill={c.carpet} />
      {/* Arch */}
      <path d="M52 140 V66 Q100 8 148 66 V140" fill="none" {...STROKE} strokeWidth={8} stroke={c.trim} />
      <path d="M52 140 V66 Q100 8 148 66 V140" fill="none" {...STROKE} />
      {/* Drapes */}
      <path d="M56 70 Q76 104 100 76 Q124 104 144 70" fill="none" stroke={c.carpet} strokeWidth="7" strokeLinecap="round" />
      <path d="M56 70 C50 96 62 118 54 140" fill="none" stroke={c.carpet} strokeWidth="6" strokeLinecap="round" />
      <path d="M144 70 C150 96 138 118 146 140" fill="none" stroke={c.carpet} strokeWidth="6" strokeLinecap="round" />
      {/* Garland along the arch */}
      <Beads
        d={[
          [52, 66],
          [62, 46],
          [80, 30],
          [100, 24],
          [120, 30],
          [138, 46],
          [148, 66],
        ]}
        n={17}
      />
      {/* Hanging garland drops */}
      {[74, 100, 126].map((x) => (
        <Beads
          key={x}
          d={[
            [x, x === 100 ? 34 : 40],
            [x, x === 100 ? 62 : 58],
          ]}
          n={5}
          r={3.4}
        />
      ))}
      {/* Lanterns */}
      {[34, 166].map((x) => (
        <g key={x}>
          <line x1={x} y1="40" x2={x} y2="54" stroke={NAVY} strokeWidth="2" />
          <rect x={x - 7} y="54" width="14" height="18" rx="4" fill={c.marigold} stroke={NAVY} strokeWidth="2.5" />
        </g>
      ))}
    </g>
  );
}

function Restaurant() {
  return (
    <g>
      {/* Steam */}
      {[78, 100, 122].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${44 - i * 2} q-8 -10 0 -20 q8 -10 0 -20`}
          fill="none"
          stroke={c.pink}
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.9"
        />
      ))}
      {/* Thali plate */}
      <ellipse cx="100" cy="104" rx="78" ry="36" fill="#dfe3ea" {...STROKE} />
      <ellipse cx="100" cy="100" rx="66" ry="28" fill="#f1f3f7" />
      {/* Rice mound */}
      <path d="M62 108 Q70 82 96 92 Q104 112 62 108 Z" fill="#fffaf0" {...STROKE} strokeWidth={2.5} />
      {/* Katoris (small bowls) */}
      {[
        [112, 86, c.marigoldDeep],
        [140, 96, c.carpet],
        [126, 114, c.lawnDark],
      ].map(([x, y, fill]) => (
        <g key={`${x}`}>
          <ellipse cx={x as number} cy={(y as number) + 3} rx="15" ry="7" fill="#c9ced8" />
          <ellipse cx={x as number} cy={y as number} rx="15" ry="7" fill={fill as string} {...STROKE} strokeWidth={2.5} />
        </g>
      ))}
      {/* Cucumber and carrot slices */}
      <circle cx="80" cy="120" r="7" fill="#cfe8b0" stroke={c.lawnDark} strokeWidth="2" />
      <circle cx="94" cy="122" r="6" fill={c.marigold} stroke={c.marigoldDeep} strokeWidth="2" />
      {/* Spoon */}
      <path d="M170 132 L150 112" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="146" cy="108" rx="7" ry="5" transform="rotate(45 146 108)" fill="#dfe3ea" {...STROKE} strokeWidth={2.5} />
    </g>
  );
}

function Residency() {
  return (
    <g>
      {/* Headboard */}
      <rect x="34" y="40" width="132" height="44" rx="6" fill="#b07a4a" {...STROKE} />
      {[52, 70, 88, 106, 124, 142].map((x) => (
        <line key={x} x1={x} y1="46" x2={x} y2="78" stroke="#8f5f36" strokeWidth="3" />
      ))}
      {/* Mattress and duvet */}
      <rect x="24" y="78" width="152" height="44" rx="8" fill="#ffffff" {...STROKE} />
      {/* Red runner */}
      <rect x="24" y="100" width="152" height="12" fill={c.carpet} />
      <line x1="24" y1="100" x2="176" y2="100" stroke={c.gold} strokeWidth="2" />
      <line x1="24" y1="112" x2="176" y2="112" stroke={c.gold} strokeWidth="2" />
      {/* Bed frame */}
      <rect x="20" y="120" width="160" height="14" rx="3" fill="#8f5f36" {...STROKE} />
      <line x1="30" y1="134" x2="30" y2="146" {...STROKE} strokeWidth={5} />
      <line x1="170" y1="134" x2="170" y2="146" {...STROKE} strokeWidth={5} />
      {/* Cushions */}
      <path d="M40 80 L56 62 L72 80 Z" fill={c.maroon} {...STROKE} strokeWidth={2.5} />
      <path d="M128 80 L144 62 L160 80 Z" fill={c.maroon} {...STROKE} strokeWidth={2.5} />
      {/* Towel swans forming a heart */}
      <path d="M100 96 C86 92 82 76 90 70 C96 66 100 72 100 78" fill="#ffffff" {...STROKE} strokeWidth={2.5} />
      <path d="M100 96 C114 92 118 76 110 70 C104 66 100 72 100 78" fill="#ffffff" {...STROKE} strokeWidth={2.5} />
      <circle cx="91" cy="70" r="1.6" fill={NAVY} />
      <circle cx="109" cy="70" r="1.6" fill={NAVY} />
      {/* Wall lamp */}
      <path d="M100 18 v8" stroke={NAVY} strokeWidth="2.5" />
      <path d="M90 34 Q100 22 110 34 Z" fill={c.marigold} {...STROKE} strokeWidth={2.5} />
    </g>
  );
}

function Coffee() {
  return (
    <g>
      {/* Steam */}
      {[86, 104].map((x) => (
        <path key={x} d={`M${x} 52 q-7 -9 0 -18 q7 -9 0 -18`} fill="none" stroke={c.pink} strokeWidth="3.5" strokeLinecap="round" />
      ))}
      {/* Saucer */}
      <ellipse cx="96" cy="132" rx="62" ry="12" fill="#e8ecf2" {...STROKE} />
      {/* Cup */}
      <path d="M58 64 H134 L126 118 Q96 132 66 118 Z" fill="#ffffff" {...STROKE} />
      <ellipse cx="96" cy="64" rx="38" ry="9" fill="#6b3f24" {...STROKE} />
      {/* Crema heart */}
      <path d="M96 68 c-8 -4 -10 -9 -5 -11 c3 -1 5 1 5 3 c0 -2 2 -4 5 -3 c5 2 3 7 -5 11 z" fill="#e7c08f" />
      {/* Handle */}
      <path d="M132 76 Q156 78 150 98 Q146 110 126 108" fill="none" {...STROKE} strokeWidth={6} stroke={NAVY} />
      <path d="M132 76 Q156 78 150 98 Q146 110 126 108" fill="none" stroke="#ffffff" strokeWidth="2" />
      {/* Navy band */}
      <path d="M62 92 H130" stroke={c.navy} strokeWidth="6" />
      {/* Beans */}
      {[
        [30, 138, 20],
        [166, 140, -30],
        [176, 126, 40],
      ].map(([x, y, r]) => (
        <g key={`${x}`} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="7" ry="5" fill="#6b3f24" {...STROKE} strokeWidth={2} />
          <path d={`M${x! - 5} ${y} q5 -2 10 0`} stroke="#c58d5a" strokeWidth="1.5" fill="none" />
        </g>
      ))}
    </g>
  );
}

function Park() {
  return (
    <g>
      {/* Sun */}
      <circle cx="160" cy="34" r="14" fill={c.marigold} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={160 + Math.cos(a) * 20}
            y1={34 + Math.sin(a) * 20}
            x2={160 + Math.cos(a) * 26}
            y2={34 + Math.sin(a) * 26}
            stroke={c.marigold}
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      })}
      <ellipse cx="100" cy="146" rx="92" ry="9" fill={c.lawn} opacity="0.55" />
      {/* Slide */}
      <rect x="26" y="66" width="10" height="78" fill="#2f74c8" {...STROKE} strokeWidth={2.5} />
      {[80, 96, 112, 128].map((y) => (
        <line key={y} x1="20" y1={y} x2="36" y2={y} stroke={NAVY} strokeWidth="2.5" />
      ))}
      <line x1="20" y1="70" x2="20" y2="144" {...STROKE} strokeWidth={2.5} />
      <path d="M36 66 L22 52 L50 52 Z" fill={c.carpet} {...STROKE} strokeWidth={2.5} />
      <path d="M36 70 Q60 72 70 110 Q76 136 96 140" fill="none" stroke="#f4c430" strokeWidth="9" strokeLinecap="round" />
      <path d="M36 70 Q60 72 70 110 Q76 136 96 140" fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      {/* Swing: navy outline under the red frame, like the slide */}
      <path d="M112 144 L128 56 L144 144 M176 144 L160 56 L146 144" fill="none" stroke={NAVY} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="124" y1="56" x2="164" y2="56" stroke={NAVY} strokeWidth="9" strokeLinecap="round" />
      <path d="M112 144 L128 56 L144 144 M176 144 L160 56 L146 144" fill="none" stroke={c.carpet} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="124" y1="56" x2="164" y2="56" stroke={c.carpet} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M137 58 L131 112 M151 58 L157 112" stroke={NAVY} strokeWidth="2" />
      <rect x="126" y="110" width="36" height="7" rx="3" fill="#2f74c8" {...STROKE} strokeWidth={2} />
      {/* Bunting */}
      <path d="M128 58 Q144 74 160 58" fill="none" stroke={NAVY} strokeWidth="1.5" />
      {[133, 144, 155].map((x, i) => (
        <path key={x} d={`M${x - 4} ${64 + (i === 1 ? 4 : 0)} l4 8 l4 -8 z`} fill={i === 1 ? c.marigold : c.pink} />
      ))}
    </g>
  );
}

const ART: Record<ServiceArtKind, () => React.JSX.Element> = {
  banquet: Banquet,
  restaurant: Restaurant,
  residency: Residency,
  coffee: Coffee,
  park: Park,
};
