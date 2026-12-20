import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A chapter heading with a short rise as it enters the viewport. The parts in
 * `lines` are joined with spaces and wrap naturally at any width (no forced
 * breaks, no masks that could clip descenders mid-animation).
 */
export function Lines({
  as: Tag = "h2",
  lines,
  className,
  id,
  delay = 0,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
  /** Extra delay before the rise, in ms. */
  delay?: number;
}) {
  return (
    <Tag id={id} data-lines="" className={className} style={delay ? { ["--delay" as string]: `${delay}ms` } : undefined}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          {line}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Small uppercase label that opens a chapter. Plain type: no rule, no numeral. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}
