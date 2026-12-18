"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { gallery } from "@/content/photos";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { Media } from "./Media";

export function EditorialGallery({ full = false }: { full?: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; scroll: number; moved: boolean } | null>(
    null,
  );
  const [position, setPosition] = useState(0);
  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({
      left: direction * element.clientWidth * 0.78,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  return (
    <section id="gallery" className="gallery-section">
      <div className="editorial-shell gallery-heading">
        <div>
          <p className="eyebrow">Moments at Metro</p>
          <h2>
            A closer look.
            <br />
            <em>A story in every setting.</em>
          </h2>
        </div>
        <div className="gallery-controls">
          <button
            aria-label="Previous gallery images"
            disabled={position === 0}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <button
            aria-label="Next gallery images"
            disabled={position === 2}
            onClick={() => move(1)}
          >
            →
          </button>
        </div>
      </div>
      <div
        ref={rail}
        className="gallery-rail"
        role="region"
        aria-label="Metro photograph collection"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPosition(
            el.scrollLeft < 2
              ? 0
              : el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
                ? 2
                : 1,
          );
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button === 0)
            drag.current = {
              start: e.clientX,
              scroll: e.currentTarget.scrollLeft,
              moved: false,
            };
        }}
        onPointerMove={(e) => {
          const state = drag.current;
          if (!state) return;
          const delta = e.clientX - state.start;
          if (Math.abs(delta) > 6) {
            state.moved = true;
            e.currentTarget.scrollLeft = state.scroll - delta;
            e.currentTarget.dataset.dragging = "true";
          }
        }}
        onPointerUp={() => {
          if (rail.current) delete rail.current.dataset.dragging;
        }}
        onPointerLeave={() => {
          if (rail.current) delete rail.current.dataset.dragging;
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (
            e.target === e.currentTarget &&
            (e.key === "ArrowRight" || e.key === "ArrowLeft")
          ) {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {gallery.map((p, i) => (
          <figure key={p.caption}>
            <PhotoButton index={i}>
              <Media photo={p} />
            </PhotoButton>
            <figcaption>
              <span>0{i + 1}</span>
              {p.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="editorial-shell gallery-end">
        <p>
          Swipe, drag or use the arrows. Select a photograph to look closer.
        </p>
        {!full && (
          <Link className="text-link" href="/gallery">
            View the collection ↗
          </Link>
        )}
      </div>
    </section>
  );
}
