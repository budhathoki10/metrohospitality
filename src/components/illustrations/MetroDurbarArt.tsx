import { palette as c } from "@/components/three/palette";

/**
 * Flat illustration of the Metro grounds seen from the gate: the two-storey
 * Metro Durbar building, its forecourt and red carpet, the floral arch, the
 * banquet hall and lawn. It is the hero's poster (shown before the 3D model
 * loads, and instead of it with reduced motion or no WebGL), and the
 * "look for this building" picture in the Visit section.
 */
export function MetroDurbarArt({ className, title }: { className?: string; title?: string }) {
  const bays = 9;
  const bx0 = 336;
  const bw = 528 / bays;
  return (
    <svg
      viewBox="0 0 1200 720"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {/* Diorama slab */}
      <path d="M96 540 H1104 Q1128 540 1138 562 L1188 662 Q1196 680 1172 680 H28 Q4 680 12 662 L62 562 Q72 540 96 540 Z" fill={c.lawn} />
      <path d="M12 662 Q4 680 28 680 H1172 Q1196 680 1188 662 L1188 690 Q1188 712 1164 712 H36 Q12 712 12 690 Z" fill={c.soil} />
      <path d="M12 690 Q12 712 36 712 H1164 Q1188 712 1188 690" fill="none" stroke={c.soilDark} strokeWidth="3" />

      {/* Forecourt paving and red carpet */}
      <path d="M470 552 H730 L790 676 H410 Z" fill={c.paver} />
      <path d="M470 552 H730 L790 676 H410 Z" fill="none" stroke={c.paverRed} strokeWidth="8" />
      {[
        [450, 640],
        [750, 640],
        [470, 596],
        [730, 596],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x! - 13} y={y! - 8} width="26" height="16" fill={c.paverDark} stroke={c.paverRed} strokeWidth="4" />
      ))}
      <path d="M586 552 H614 L630 676 H570 Z" fill={c.carpet} />

      {/* Coffee kiosk, back left */}
      <g>
        <rect x="120" y="474" width="132" height="70" fill="#efe4cc" />
        <rect x="140" y="500" width="92" height="44" fill={c.glass} />
        <path d="M112 474 H260 L250 496 H122 Z" fill={c.carpet} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${122 + i * 18} 474 h9 l-2 22 h-9 z`} fill="#fff8ee" />
        ))}
        <rect x="150" y="452" width="72" height="20" fill={c.green900} />
        <text x="186" y="467" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="15" fill="#fff">
          Coffee
        </text>
      </g>

      {/* Banquet hall, back right */}
      <g>
        <rect x="904" y="476" width="230" height="66" fill={c.banquetWall} />
        <rect x="896" y="462" width="246" height="16" fill={c.banquetFascia} />
        {[920, 1000, 1080].map((x, i) => (
          <rect key={x} x={x} y={i === 1 ? 492 : 500} width={i === 1 ? 44 : 32} height={i === 1 ? 50 : 42} fill={c.glass} stroke="#4a3426" strokeWidth="3" />
        ))}
        <text x="1019" y="474.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="10" letterSpacing="2" fill="#fff3d6">
          METRO BANQUET
        </text>
      </g>

      {/* Metro Durbar: wings */}
      {[300, 864].map((x) => (
        <g key={x}>
          <rect x={x} y="396" width="64" height="148" fill={c.cream} />
          <path d={`M${x - 10} 398 L${x + 32} 352 L${x + 74} 398 Z`} fill={c.roofBlue} />
          <rect x={x + 18} y="410" width="28" height="40" rx="14" fill={c.glass} stroke={c.trim} strokeWidth="4" />
          <rect x={x + 18} y="482" width="28" height="44" rx="14" fill={c.glass} stroke={c.trim} strokeWidth="4" />
        </g>
      ))}
      {/* Main block */}
      <rect x={bx0} y="404" width="528" height="140" fill={c.cream} />
      <rect x={bx0 - 8} y="392" width="544" height="14" fill={c.roofBlue} />
      {Array.from({ length: bays }, (_, i) => {
        const x = bx0 + i * bw;
        const door = i === 4;
        return (
          <g key={i}>
            <rect x={x - 2} y="404" width="4" height="140" fill={c.creamLight} />
            <rect x={x + bw / 2 - 11} y="418" width="22" height="34" rx="11" fill={c.glass} stroke={c.trim} strokeWidth="3.5" />
            <path d={`M${x + bw / 2} 410 l5 3 l-5 3 l-5 -3 z`} fill={c.gold} />
            {door ? (
              <rect x={x + 8} y="486" width={bw - 16} height="58" fill={c.glass} stroke={c.gold} strokeWidth="3" />
            ) : (
              <rect x={x + bw / 2 - 11} y="484" width="22" height="40" rx="11" fill={c.glass} stroke={c.trim} strokeWidth="3.5" />
            )}
          </g>
        );
      })}
      {/* Floor slab and balcony rail */}
      <rect x="292" y="468" width="616" height="8" fill={c.trim} />
      <rect x="296" y="454" width="608" height="3" fill={c.trim} />
      {Array.from({ length: 76 }, (_, i) => (
        <rect key={i} x={298 + i * 8} y="456" width="2" height="12" fill={c.trim} />
      ))}
      {/* Portico columns */}
      {[562, 634].map((x) => (
        <g key={x}>
          <rect x={x} y="476" width="10" height="68" fill="#2e3560" />
          {[484, 506, 528].map((y) => (
            <rect key={y} x={x - 1} y={y} width="12" height="3" fill={c.gold} />
          ))}
        </g>
      ))}
      {/* Signs */}
      <rect x="556" y="440" width="88" height="18" fill={c.trim} />
      <text x="600" y="454" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="13" fill={c.maroon}>
        Metro Hall
      </text>
      <text
        x="600"
        y="382"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontWeight="700"
        fontSize="30"
        fill={c.maroon}
        stroke="#fff6e6"
        strokeWidth="4"
        paintOrder="stroke"
      >
        Metro Durbar
      </text>

      {/* Mandap on the right lawn */}
      <g>
        <rect x="922" y="572" width="96" height="10" fill={c.carpet} />
        {[928, 1008].map((x) => (
          <g key={x}>
            <rect x={x} y="520" width="5" height="56" fill={c.trim} />
            <path d={`M${x + 2} 524 q-8 26 0 52 h6 q-6 -26 0 -52 z`} fill={c.carpet} />
          </g>
        ))}
        <rect x="922" y="514" width="96" height="7" fill={c.trim} />
        <path d="M930 522 Q970 548 1010 522" fill="none" stroke={c.pink} strokeWidth="5" strokeDasharray="1 6" strokeLinecap="round" />
      </g>

      {/* Children's park on the left lawn */}
      <g>
        <rect x="176" y="566" width="10" height="40" fill="#2f74c8" />
        <path d="M172 566 L181 554 L190 566 Z" fill={c.carpet} />
        <path d="M186 570 Q206 572 214 604" fill="none" stroke="#f4c430" strokeWidth="6" strokeLinecap="round" />
        <path d="M240 606 L250 566 L260 606 M286 606 L276 566 L266 606" fill="none" stroke={c.carpet} strokeWidth="3.5" strokeLinecap="round" />
        <line x1="248" y1="566" x2="278" y2="566" stroke={c.carpet} strokeWidth="4" strokeLinecap="round" />
        <rect x="256" y="590" width="14" height="4" fill="#2f74c8" />
      </g>

      {/* Trees: round trees and cypress cones */}
      {[
        [256, 470, 1.15],
        [960, 456, 1],
        [96, 520, 0.95],
        [1130, 548, 0.9],
        [420, 484, 0.85],
        [790, 486, 0.85],
      ].map(([x, y, s]) => (
        <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-5" y="20" width="10" height="56" fill={c.trunk} />
          <circle cx="0" cy="0" r="38" fill={c.leaf} />
          <circle cx="22" cy="14" r="24" fill={c.leafLight} />
          <circle cx="-24" cy="16" r="22" fill={c.leafLight} />
        </g>
      ))}
      {[
        [548, 592],
        [652, 592],
        [530, 636],
        [670, 636],
      ].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x} ${y! - 40} L${x! + 13} ${y} H${x! - 13} Z`} fill={c.cypress} />
      ))}

      {/* Floral arch over the carpet */}
      <path d="M552 664 V626 Q600 566 648 626 V664" fill="none" stroke={c.trim} strokeWidth="5" />
      {Array.from({ length: 21 }, (_, i) => {
        const a = Math.PI - (i / 20) * Math.PI;
        return (
          <circle
            key={i}
            cx={600 + Math.cos(a) * 48}
            cy={626 - Math.sin(a) * 50}
            r="6"
            fill={i % 3 === 0 ? c.pink : i % 3 === 1 ? c.white : c.marigold}
          />
        );
      })}

      {/* Gate */}
      {[528, 664].map((x) => (
        <g key={x}>
          <rect x={x} y="612" width="16" height="64" fill={c.cream} />
          <rect x={x - 3} y="606" width="22" height="7" fill={c.roofBlue} />
        </g>
      ))}

      {/* String lights from the gate to the portico */}
      {[
        [536, 608, 566, 476],
        [672, 608, 640, 476],
      ].map(([x1, y1, x2, y2], k) => (
        <g key={k}>
          <path d={`M${x1} ${y1} Q${(x1! + x2!) / 2} ${(y1! + y2!) / 2 + 26} ${x2} ${y2}`} fill="none" stroke="#3a3a3a" strokeWidth="1.2" />
          {Array.from({ length: 9 }, (_, i) => {
            const t = (i + 1) / 10;
            const mx = (x1! + x2!) / 2;
            const my = (y1! + y2!) / 2 + 26;
            const x = (1 - t) * (1 - t) * x1! + 2 * (1 - t) * t * mx + t * t * x2!;
            const y = (1 - t) * (1 - t) * y1! + 2 * (1 - t) * t * my + t * t * y2!;
            return <circle key={i} cx={x} cy={y} r="2.6" fill={c.bulbOn} />;
          })}
        </g>
      ))}

      {/* Drifting petals */}
      {[
        [180, 300, c.marigold],
        [320, 240, c.pink],
        [460, 320, c.marigoldDeep],
        [760, 260, c.pink],
        [880, 330, c.marigold],
        [1010, 250, c.pink],
        [1080, 380, c.marigold],
        [240, 420, c.pink],
        [700, 340, c.marigold],
      ].map(([x, y, fill], i) => (
        <ellipse key={i} cx={x as number} cy={y as number} rx="6" ry="3.5" fill={fill as string} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
    </svg>
  );
}
