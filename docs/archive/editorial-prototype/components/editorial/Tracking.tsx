"use client";
import { useEffect } from "react";

/** Integration hook only: no storage, network requests or invented analytics IDs. */
export function Tracking() {
  useEffect(() => {
    const listener = (event: MouseEvent) => {
      const anchor = (event.target as Element)?.closest<HTMLAnchorElement>(
        "a[href]",
      );
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      const type = href.startsWith("tel:")
        ? "phone_click"
        : href.includes("wa.me/")
          ? "whatsapp_click"
          : href.includes("google.com/maps") || href.includes("maps.app.goo.gl")
            ? "directions_click"
            : /^\/venue(?:#|$)/.test(href)
              ? "venue_exploration"
              : href.startsWith("/celebrations/")
                ? "occasion_visit"
                : null;
      if (type)
        window.dispatchEvent(
          new CustomEvent("metro:conversion", {
            detail: {
              type,
              path: location.pathname,
              destination: href.split("?")[0],
            },
          }),
        );
    };
    document.addEventListener("click", listener);
    return () => document.removeEventListener("click", listener);
  }, []);
  return null;
}
