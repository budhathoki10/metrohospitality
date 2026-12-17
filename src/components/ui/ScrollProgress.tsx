"use client";

import { useEffect, useRef, useState } from "react";
import { readScroll, scrollToTop } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

const R = 21;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * Scroll-progress ring that doubles as "back to top" (as on the reference
 * site). One passive scroll listener, throttled to animation frames; the
 * ring and label are updated directly, without React re-renders.
 */
export function ScrollProgress() {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { y, progress } = readScroll();
      // Stay out of the 3D hero's way: show once the visitor has scrolled past it.
      const hero = document.querySelector<HTMLElement>("section.hero");
      const threshold = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight * 0.5 : 320;
      setVisible(y > threshold);
      ringRef.current?.style.setProperty("stroke-dashoffset", String(CIRCUMFERENCE * (1 - progress)));
      if (labelRef.current) labelRef.current.textContent = `${Math.round(progress * 100)}%`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      inert={!visible}
      className={cn(
        // Desktop only: on phones the contact bar owns the bottom edge, and the
        // ring would sit over the ends of text lines.
        "group fixed bottom-6 right-6 z-30 hidden size-12 items-center justify-center rounded-full bg-white text-navy-900 shadow-[0_2px_12px_rgb(6_21_53/0.12)] transition-[opacity,translate,visibility] duration-200 ease-out lg:inline-flex",
        visible ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0",
      )}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2" />
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <span
        ref={labelRef}
        aria-hidden="true"
        className="relative text-[0.6875rem] font-semibold tabular-nums transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
      >
        0%
      </span>
      <Icon
        name="arrowRight"
        size={18}
        className="absolute -rotate-90 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </button>
  );
}
