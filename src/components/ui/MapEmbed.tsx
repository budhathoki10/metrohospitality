"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { directionsHref, mapEmbedSrc } from "@/lib/contact";
import { Icon } from "./Icon";

/**
 * Click-to-load Google Map. Nothing from Google is requested until the
 * visitor asks for the map, which keeps the page fast and private.
 */
export function MapEmbed() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] border border-line bg-ivory-2 sm:aspect-[16/10]">
      {loaded ? (
        <iframe
          src={mapEmbedSrc()}
          title={`Map showing ${site.name} in ${site.address.locality}, ${site.address.city}`}
          className="absolute inset-0 size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          {/* Quiet line pattern standing in for a map until it is requested */}
          <svg aria-hidden="true" className="absolute inset-0 size-full text-ink/[0.06]" preserveAspectRatio="none">
            <defs>
              <pattern id="map-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M44 0H0v44" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#map-grid)" />
          </svg>
          <span className="relative inline-flex size-14 items-center justify-center rounded-full bg-charcoal text-ivory shadow-[0_0_0_8px_rgb(23_31_28/0.08)]">
            <Icon name="pin" size={24} />
          </span>
          <p className="relative font-serif text-h3 text-ink">
            {site.address.locality}, {site.address.city}-9
          </p>
          <div className="relative flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-charcoal px-5 font-semibold text-ivory transition-colors hover:bg-charcoal-3"
            >
              <Icon name="map" size={18} />
              Show map
            </button>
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
          <p className="relative text-small text-ink-3">The map loads from Google Maps when you choose to show it.</p>
        </div>
      )}
    </div>
  );
}
