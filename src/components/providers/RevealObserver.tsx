"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Adds `.is-visible` to `[data-reveal]` elements as they enter the viewport.
 *
 * Elements already on screen are marked visible *before* `.reveal-ready` is
 * set on <html>, so nothing that is already visible ever flickers. Without
 * JS, or with reduced motion, the hidden state never applies (globals.css).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"));
    const viewportH = window.innerHeight;

    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < viewportH && r.bottom > 0) el.classList.add("is-visible");
    }

    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.filter((el) => !el.classList.contains("is-visible")).forEach((el) => io.observe(el));
    root.classList.add("reveal-ready");
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
