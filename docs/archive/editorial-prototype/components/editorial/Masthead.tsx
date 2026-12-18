"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Media } from "./Media";
import { gallery } from "@/content/photos";

export function Masthead() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = motion.matches
        ? 0
        : Math.min(1, Math.max(0, -element.getBoundingClientRect().top / 650));
      element.style.setProperty("--hero-progress", String(progress));
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <section className="masthead" ref={root}>
      <div className="editorial-shell">
        <div className="masthead-location">
          <span>Metro Hospitality</span>
          <span>Doghare, Tulsipur · Nepal</span>
        </div>
        <div className="hero-title">
          <h1>
            <span>Made for life’s</span>
            <span>
              <em>finest moments.</em>
            </span>
          </h1>
        </div>
        <div className="masthead-intro">
          <div className="hero-copy">
            <p>
              Celebrate, gather and create lasting memories
              <br className="desktop-break" /> at Metro Hospitality, Tulsipur.
            </p>
          </div>
          <div className="text-actions" id="primary-actions">
            <Link className="editorial-button" href="/venue">
              Explore the venue <span aria-hidden="true">↗</span>
            </Link>
            <Link className="text-link" href="/contact">
              Arrange a visit ↗
            </Link>
          </div>
        </div>
      </div>
      <figure className="masthead-photograph">
        <div className="masthead-crop">
          <Media photo={gallery[4]} priority sizes="100vw" />
        </div>
        <figcaption>
          <span>A setting for your story.</span>
          <a href="#story">Discover Metro ↓</a>
        </figcaption>
      </figure>
    </section>
  );
}
