"use client";
import { useEffect, useRef, useState } from "react";
import { chapters as previousChapters } from "@/content/venue";
import { photos } from "@/content/photos";
import { Media } from "./Media";
import { PhotoButton } from "@/components/ui/PhotoButton";
const names = [
  "The Entrance",
  "The Courtyard",
  "The Hall",
  "The Celebration",
  "After Dark",
];
const chapters = [
  previousChapters[0]!,
  {
    ...previousChapters[0]!,
    id: "courtyard",
    title: "A little anticipation. A warm arrival.",
    text: "The decorated path leads across the courtyard towards the banquet. A first glimpse of the gathering to come.",
    facts: ["Courtyard arrival", "Decorated entrance setting"],
    photo: photos.courtyardWide,
    gallery: 0,
  },
  previousChapters[1]!,
  previousChapters[2]!,
  previousChapters[3]!,
];

export function Walkthrough() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const elements = root.current?.querySelectorAll<HTMLElement>(
      "[data-walk-chapter]",
    );
    if (!elements) return;
    let frame = 0;
    let current = -1;
    const update = () => {
      frame = 0;
      const readingLine = window.innerHeight * .5;
      let next = 0;
      elements.forEach((element, index) => {
        if (element.getBoundingClientRect().top <= readingLine) next = index;
      });
      if (next !== current) { current = next; setActive(next); }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  return (
    <section
      id="venue"
      ref={root}
      className="walk-section"
      data-tone={active === 4 ? "night" : "day"}
    >
      <div className="editorial-shell">
        <div className="section-heading">
          <p className="eyebrow">A walk through Metro</p>
          <h2>
            From arrival
            <br />
            to <em>celebration.</em>
          </h2>
          <p>Five glimpses of the place. One day, imagined together.</p>
        </div>
        <div className="walk-layout">
          <div className="walk-sticky">
            <div className="walk-photo-stack">
              {chapters.map((c, i) => (
                <PhotoButton
                  key={c.id}
                  index={c.gallery}
                  className={`walk-frame ${i === active ? "is-active" : ""}`}
                >
                  <Media photo={c.photo} />
                </PhotoButton>
              ))}
            </div>
            <nav aria-label="Venue chapters" className="chapter-index">
              {chapters.map((c, i) => (
                <a
                  href={`#walk-${c.id}`}
                  key={c.id}
                  aria-current={active === i ? "step" : undefined}
                >
                  <small>0{i + 1}</small>
                  <span>{names[i]}</span>
                </a>
              ))}
            </nav>
          </div>
          <div className="walk-chapters">
            {chapters.map((c, i) => (
              <article
                id={`walk-${c.id}`}
                key={c.id}
                data-walk-chapter={i}
                className="walk-chapter"
              >
                <p className="eyebrow">
                  0{i + 1} — {names[i]}
                </p>
                <div className="walk-mobile-photo">
                  <PhotoButton index={c.gallery}>
                    <Media photo={c.photo} />
                  </PhotoButton>
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <ul>
                  {c.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
      <noscript>
        <style>{`.walk-sticky{display:none}.walk-mobile-photo{display:block}.walk-layout{display:block}.walk-chapter{min-height:0}`}</style>
      </noscript>
    </section>
  );
}
