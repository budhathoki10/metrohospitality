import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A heading revealed line by line. Each entry in `lines` is one visual line,
 * so the break points are chosen by hand (and the text still reads as one
 * heading to screen readers: the spans are inline).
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
  /** Extra delay before the first line, in ms. */
  delay?: number;
}) {
  return (
    <Tag id={id} data-lines="" className={className} style={{ ["--delay" as string]: `${delay}ms` }}>
      {lines.map((line, i) => (
        <span key={i} className="line" style={{ ["--i" as string]: i }}>
          <span>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}

/** Small uppercase label with a gold rule, used to open each chapter. */
export function Eyebrow({ children, className, number }: { children: ReactNode; className?: string; number?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      {number ? <span className="tabular-nums">{number}</span> : null}
      <span aria-hidden="true" className="rule" />
      <span>{children}</span>
    </p>
  );
}
