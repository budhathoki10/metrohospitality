"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = "[data-lines],[data-rise],[data-unveil],[data-arch]";

/**
 * Adds `.is-in` to motion elements as they enter the viewport.
 *
 * Hidden states only apply once <html> has `.motion-ok` (globals.css), and
 * that class is only set when the visitor has not asked for reduced motion.
 * Elements already on screen are marked before `.motion-ok` is added, so
 * nothing that is already visible ever flickers. Without JS, everything
 * simply shows.
 *
 * Photographs: a mask reveal only plays once its image has loaded, so a
 * visitor never watches an empty frame open. Images that are about to
 * scroll into view (two and a half screens away) are switched from lazy to
 * eager early, so on an ordinary connection they are ready before they are
 * reached.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];

    // Preload photographs ahead of the viewer (also with reduced motion).
    if ("IntersectionObserver" in window) {
      const lazy = Array.from(document.querySelectorAll<HTMLImageElement>("main img[loading='lazy']"));
      const ahead = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLImageElement).loading = "eager";
            ahead.unobserve(entry.target);
          }
        },
        { rootMargin: "250% 0px 250% 0px" },
      );
      lazy.forEach((img) => ahead.observe(img));
      cleanups.push(() => ahead.disconnect());
    }

    if (reduced || !("IntersectionObserver" in window)) {
      root.classList.remove("motion-ok");
      return () => cleanups.forEach((fn) => fn());
    }

    const reveal = (el: HTMLElement) => {
      const img = el.querySelector("img");
      if (!img || img.complete) {
        el.classList.add("is-in");
        return;
      }
      const done = () => el.classList.add("is-in");
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    };

    const els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter((el) => !el.classList.contains("is-in"));
    // Masked elements start fully clipped, and Chrome counts an element's own
    // clip-path when computing intersection: watch their frame instead.
    const watched = new Map<Element, HTMLElement[]>();
    const vh = window.innerHeight;
    for (const el of els) {
      const masked = el.hasAttribute("data-unveil") || el.hasAttribute("data-arch");
      const target = masked ? (el.parentElement ?? el) : el;
      const r = target.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) {
        reveal(el);
        continue;
      }
      watched.set(target, [...(watched.get(target) ?? []), el]);
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          watched.get(entry.target)?.forEach(reveal);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    watched.forEach((_, target) => io.observe(target));
    // Wait a frame so the class lands after the elements already in view were marked.
    const frame = requestAnimationFrame(() => root.classList.add("motion-ok"));
    cleanups.push(() => {
      cancelAnimationFrame(frame);
      io.disconnect();
    });
    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  return null;
}
