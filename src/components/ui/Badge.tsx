import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The roof chevron from the Metro Hospitality logo, used as the label mark. */
function RoofMark() {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" className="shrink-0">
      <path d="M0 4.2 7 0l7 4.2V10L7 5.8 0 10Z" fill="currentColor" />
    </svg>
  );
}

/** Section label: dashed outline, roof mark, small uppercase text. */
export function Badge({
  children,
  tone = "dark",
  as: Tag = "p",
  id,
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light";
  /** Render as a heading when the label is the section's title. */
  as?: "p" | "h2";
  id?: string;
  className?: string;
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "inline-flex items-center gap-2 rounded-[4px] border border-dashed px-3 py-1.5 text-[0.8125rem] font-semibold uppercase leading-none tracking-[0.08em]",
        tone === "dark" ? "border-navy-900/45 text-navy-900" : "border-white/40 text-white",
        className,
      )}
    >
      <RoofMark />
      {children}
    </Tag>
  );
}
