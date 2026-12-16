/**
 * Shared scrolling helpers. The smooth-scroll engine (Lenis) is optional:
 * it is only created on mouse/trackpad devices without reduced motion, so
 * every helper falls back to native scrolling.
 */
import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scroll to the top of the page, smoothly unless reduced motion is requested. */
export function scrollToTop() {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.1 });
  } else {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
}

/** Scroll to an absolute position, smoothly unless reduced motion is requested. */
export function scrollToY(y: number) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(y, { duration: 1.1 });
  } else {
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
}

/** Current scroll position and progress (0–1) through the document. */
export function readScroll(): { y: number; progress: number } {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return { y, progress: max > 0 ? Math.min(1, Math.max(0, y / max)) : 0 };
}
