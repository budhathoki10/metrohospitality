"use client";

import { useEffect } from "react";
import { prefersReducedMotion, setLenis } from "@/lib/scroll";

/**
 * Smooth, inertial wheel/trackpad scrolling, tuned to match the feel of the
 * reference site (GSAP ScrollSmoother, smooth: 1.5) at a fraction of the
 * weight (Lenis, ~5 KB gzipped vs ~1.3 MB of JS on the reference).
 *
 * Measured reference curve for a 600px wheel scroll: 46% at ~175ms,
 * 85% at ~450ms, 99% at ~1.1s. lerp 0.075 measures 59% / 88% / 99%: the
 * same glide, a touch more responsive to the first wheel tick
 * (qa/scroll-feel.mjs).
 *
 * - Only on devices with a fine pointer and hover (mouse/trackpad). Phones and
 *   tablets keep native touch scrolling, which is faster and more familiar.
 * - Never with prefers-reduced-motion.
 * - Loaded after the page is idle, so it never delays first paint or LCP.
 * - Native scroll stays the source of truth: sticky elements, find-in-page,
 *   keyboard scrolling and focus all keep working.
 */
export function SmoothScroll() {
  useEffect(() => {
    const capable = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    if (!capable || prefersReducedMotion()) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const start = async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;

      const lenis = new Lenis({
        lerp: 0.075,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        autoRaf: true,
        autoToggle: true,
        stopInertiaOnNavigate: true,
        // Leave dialogs (menu, call sheet, lightbox) and opted-out areas to native scrolling.
        prevent: (node) => Boolean(node.closest?.("dialog, [data-lenis-prevent]")),
      });
      setLenis(lenis);

      // Same-page hash links (e.g. "/#venue", "#venue"): glide there instead of jumping.
      // Runs in the capture phase, before Next.js <Link> handles the click.
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
        if (!link || link.target === "_blank") return;
        const url = new URL(link.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (!target) return;
        e.preventDefault();
        // Lenis already honours html { scroll-padding-top } (globals.css), so no extra offset.
        lenis.scrollTo(target, { duration: 1.2 });
        history.pushState(null, "", url.hash);
        // Move focus for keyboard and screen-reader users without a second jump.
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      };
      document.addEventListener("click", onClick, { capture: true });

      cleanup = () => {
        document.removeEventListener("click", onClick, { capture: true });
        lenis.destroy();
        setLenis(null);
      };
    };

    // Safari only recently gained requestIdleCallback.
    const hasIdle = "requestIdleCallback" in window;
    const handle = hasIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
      : window.setTimeout(() => void start(), 300);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      cleanup?.();
    };
  }, []);

  return null;
}
