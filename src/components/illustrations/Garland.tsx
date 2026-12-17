import { useId } from "react";
import { palette as c } from "@/components/three/palette";
import { cn } from "@/lib/cn";

/**
 * A marigold toran: the garland strung over Nepali doorways for a
 * celebration. Used as a section divider. It tiles horizontally, so it fills
 * any width without stretching.
 */
export function Garland({ className }: { className?: string }) {
  // useId output may contain characters that break url(#…) references.
  const patternId = `toran-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div aria-hidden="true" className={cn("h-10 w-full overflow-hidden", className)}>
      <svg width="100%" height="40" focusable="false">
        <defs>
          <pattern id={patternId} width="96" height="40" patternUnits="userSpaceOnUse">
            <path d="M0 6 Q48 26 96 6" fill="none" stroke={c.leaf} strokeWidth="1.5" />
            {[0, 12, 24, 36, 48, 60, 72, 84].map((x, i) => {
              const t = x / 96;
              const y = 6 + Math.sin(t * Math.PI) * 10;
              return (
                <circle
                  key={x}
                  cx={x + 6}
                  cy={y + 1}
                  r="5.2"
                  fill={i % 4 === 3 ? c.pink : i % 2 ? c.marigoldDeep : c.marigold}
                />
              );
            })}
            {/* Mango leaves hanging from the lowest point */}
            <path d="M48 17 q-6 10 0 20 q6 -10 0 -20 z" fill={c.leaf} />
            <path d="M48 19 v16" stroke={c.lawnDark} strokeWidth="1" />
            <path d="M0 6 q-4 8 0 14 q4 -6 0 -14 z" fill={c.leafLight} />
            <path d="M96 6 q-4 8 0 14 q4 -6 0 -14 z" fill={c.leafLight} />
          </pattern>
        </defs>
        <rect width="100%" height="40" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
