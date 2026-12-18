"use client";

import { useEffect, useRef, useState } from "react";
import { photos, type PhotoId } from "@/content/photos";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { cn } from "@/lib/cn";
import { itemAtReadingLine } from "@/lib/readingLine";

interface Step {
  id: PhotoId;
  title: string;
  text: string;
}

/**
 * A scroll-sequenced frame (charcoal). On wide screens one photograph is
 * pinned with CSS sticky while the captions scroll past, and the frame shows
 * the photograph of the caption nearest the middle of the screen. The page
 * never stops scrolling. On phones each caption carries its own photograph.
 *
 * Synchronisation: the active step is recomputed from layout on every scroll
 * frame (one rAF per frame, no IntersectionObserver state to go stale), so
 * the photograph and the caption can never disagree.
 */
export function StageSequence({ steps }: { steps: Step[] }) {
  const [current, setCurrent] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const els = stepRefs.current.filter((el): el is HTMLLIElement => Boolean(el));
      const rects = els.map((el) => el.getBoundingClientRect());
      const next = itemAtReadingLine(
        rects.map((r) => r.top),
        rects.map((r) => r.bottom),
        window.innerHeight * 0.5,
      );
      setCurrent((c) => (c === next ? c : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="on-dark bg-charcoal text-ivory">
      <div className="container-page grid gap-10 py-20 sm:py-24 lg:grid-cols-12 lg:gap-8 lg:py-0">
        <div className="relative hidden lg:col-span-7 lg:block">
          <div className="sticky top-0 flex h-svh items-center py-24">
            <div className="frame on-dark relative aspect-[3/2] w-full">
              {steps.map((s, i) => (
                <div key={s.id} className="seq-img absolute inset-0" data-shown={current === i ? "" : undefined} aria-hidden={current !== i}>
                  <Photo photo={photos[s.id]} sizes="58vw" decorative={current !== i} />
                </div>
              ))}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex gap-1.5 p-4">
                {steps.map((s, i) => (
                  <span key={s.id} className={cn("h-0.5 flex-1 transition-colors duration-500", current === i ? "bg-ivory" : "bg-ivory/30")} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-4 lg:col-start-9 lg:py-[22vh]">
          {steps.map((s, i) => (
            <li
              key={s.id}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              className="py-8 lg:flex lg:min-h-[48vh] lg:flex-col lg:justify-center lg:py-0"
            >
              <PhotoButton id={s.id} className="frame on-dark mb-6 aspect-[3/2] lg:hidden">
                <Photo photo={photos[s.id]} sizes="92vw" decorative />
              </PhotoButton>
              <p className={cn("text-small tabular-nums transition-colors duration-500", current === i ? "text-gold-light" : "text-mist")}>
                {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
              </p>
              <h3 className={cn("mt-3 font-serif text-h3 transition-colors duration-500", current === i ? "text-ivory" : "lg:text-ivory/55")}>
                {s.title}
              </h3>
              <p className="mt-4 max-w-[26rem] text-body text-ivory/75">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
