"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gallery, galleryCategories, type GalleryCategory } from "@/content/photos";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { cn } from "@/lib/cn";
import { justifiedLayout } from "@/lib/justified";

/**
 * 07 · The gallery, on charcoal so the colour of the photographs carries it.
 *
 * Layout: justified rows (flex-wrap, each frame's width proportional to its
 * own aspect ratio). Every photograph keeps its real shape, so nothing is
 * cropped, and every frame in a row has the same height. Signature
 * photographs are drawn larger than supporting ones, and documentary ones
 * (the sign, the lane, the lounge front, after dark) smallest, so the rhythm
 * says which images matter. Order follows the visit: arrive, celebrate, stay
 * and dine, meet the team, then the place as it is.
 *
 * The lightbox browses within the current filter, with arrow keys.
 */
/** Target row heights in px (desktop / phone) for rows that start with a photograph of each tier. */
const ROW_HEIGHT = { signature: [400, 230], supporting: [290, 170], documentary: [200, 130] } as const;

function useWidth() {
  const ref = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

export function Lookbook() {
  const [filter, setFilter] = useState<GalleryCategory | "all">("all");
  const items = useMemo(() => (filter === "all" ? gallery : gallery.filter((p) => p.category === filter)), [filter]);
  const ids = items.map((p) => p.id);
  const { ref, width } = useWidth();
  const phone = width > 0 && width < 640;
  const gap = phone ? 8 : 12;
  const boxes = useMemo(
    () =>
      width
        ? justifiedLayout(
            items.map((p) => ({ aspect: p.src.width / p.src.height, target: ROW_HEIGHT[p.tier][phone ? 1 : 0] })),
            width,
            gap,
          )
        : null,
    [items, width, phone, gap],
  );

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="on-dark bg-charcoal py-20 text-ivory sm:py-24 lg:py-28">
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Eyebrow>Gallery</Eyebrow>
            <Lines id="gallery-title" className="mt-6 text-display text-ivory" lines={["A closer look."]} />
          </div>
          <div className="lg:col-span-6 lg:flex lg:justify-end">
            <div role="group" aria-label="Filter photographs" className="-mx-1 flex flex-wrap gap-1.5">
              {galleryCategories.map((c) => {
                const on = filter === c.id;
                const count = c.id === "all" ? gallery.length : gallery.filter((p) => p.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(c.id)}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-[2px] border px-4 text-small font-semibold transition-colors duration-200",
                      on ? "border-ivory bg-ivory text-charcoal" : "border-ivory/30 text-ivory/80 hover:border-ivory hover:text-ivory",
                    )}
                  >
                    {c.label}
                    <span className={cn("tabular-nums", on ? "text-gold-ink" : "text-mist")}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {items.length} photographs
        </p>

        <ul ref={ref} className="mt-10 flex flex-wrap lg:mt-12" style={{ gap }}>
          {items.map((p, i) => {
            const aspect = p.src.width / p.src.height;
            const box = boxes?.[i];
            return (
              <li
                key={p.id}
                // Before the width is known (server render) rows fall back to plain flex proportions.
                style={box ? { width: box.width, height: box.height } : { flex: `${aspect} 1 ${Math.round(aspect * 150)}px` }}
              >
                <PhotoButton id={p.id} within={ids} className="frame on-dark h-full" style={box ? undefined : { aspectRatio: aspect }}>
                  <Photo
                    photo={p}
                    sizes={p.tier === "signature" ? "(min-width: 1024px) 34vw, 70vw" : "(min-width: 1024px) 24vw, 50vw"}
                    focus="50% 50%"
                    loading="lazy"
                    decorative
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-charcoal-deep/80 to-transparent px-4 pb-3 pt-10 text-small font-medium text-ivory opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    {p.caption}
                  </span>
                </PhotoButton>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
