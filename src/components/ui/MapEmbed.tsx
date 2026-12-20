"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { directionsHref, mapEmbedSrc } from "@/lib/contact";
import { Icon } from "./Icon";

/** How long to wait for Google Maps before offering the directions link instead. */
const MAP_TIMEOUT_MS = 12_000;

type MapState = "idle" | "loading" | "ready" | "failed";

/**
 * Click-to-load Google Map. Nothing from Google is requested until the
 * visitor asks for the map, which keeps the page fast and private.
 *
 * "Show map" is a real link to Google Maps, so it still works before (or
 * without) JavaScript; once hydrated it loads the embed in place instead.
 */
export function MapEmbed() {
  const [state, setState] = useState<MapState>("idle");

  useEffect(() => {
    if (state !== "loading") return;
    const timer = window.setTimeout(() => setState("failed"), MAP_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const requested = state !== "idle";

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] border border-line bg-ivory-2 sm:aspect-[16/10]">
      {requested && state !== "failed" ? (
        <iframe
          src={mapEmbedSrc()}
          title={`Map showing ${site.name} in ${site.address.locality}, ${site.address.city}`}
          className="absolute inset-0 size-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          onLoad={() => setState("ready")}
        />
      ) : null}

      {state === "loading" ? (
        <p role="status" className="absolute inset-0 flex items-center justify-center bg-ivory-2 text-small text-ink-2">
          Loading the map…
        </p>
      ) : null}

      {state === "idle" || state === "failed" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="font-serif text-h3 text-ink">
            {site.address.locality}, {site.address.city}-9
          </p>
          {state === "failed" ? (
            <p role="status" className="max-w-[22rem] text-small text-ink-2">
              The map couldn&apos;t load here. Directions open in Google Maps instead.
            </p>
          ) : null}
          <div className="flex flex-wrap justify-center gap-3">
            {state === "idle" ? (
              <a
                href={site.links.googleMaps}
                onClick={(e) => {
                  e.preventDefault();
                  setState("loading");
                }}
                className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-charcoal px-5 font-semibold text-ivory transition-colors hover:bg-charcoal-3"
              >
                <Icon name="map" size={18} />
                Show map
              </a>
            ) : null}
            <a
              href={directionsHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-charcoal/30 bg-paper px-5 font-semibold text-ink transition-colors hover:border-charcoal"
            >
              Directions
              <Icon name="arrowUpRight" size={16} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          {state === "idle" ? <p className="text-small text-ink-3">The map loads from Google Maps when you choose to show it.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
