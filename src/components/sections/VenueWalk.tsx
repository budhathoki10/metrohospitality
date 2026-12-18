import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { ViewAllPhotosButton } from "@/components/ui/PhotoButton";
import { gallery } from "@/content/photos";
import { chapters } from "@/content/venue";
import { pad2 as pad } from "@/lib/scene";
import { SceneDriver } from "./SceneDriver";

const SCENE_ID = "venue";

/**
 * "From the gate to the stage": the homepage's walk through the venue.
 *
 * A photo frame stays pinned while four chapters scroll past. Each new
 * chapter's photo rises into the frame like a stage curtain, and the whole
 * section moves from day to night for "After dark". Native scrolling
 * throughout (no scroll-jacking); the frame is CSS `position: sticky`.
 *
 * Desktop: chapters on the left, frame pinned in the right half.
 * Phones: frame pinned at the top, chapters scroll beneath it.
 */
export function VenueWalk() {
  const captions = chapters.map((c) => gallery[c.gallery]?.caption ?? c.name);

  return (
    <section id={SCENE_ID} aria-labelledby="venue-title" className="scene" data-tone="day" data-active="0">
      <div className="container-page grid pb-16 pt-20 sm:pt-24 lg:grid-cols-12 lg:gap-x-10 lg:pb-0 lg:pt-32">
        {/* Intro: above the frame on phones, beside it on desktop */}
        <div
          className="mx-auto w-full max-w-[calc(42svh*4/3)] pb-8 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:max-w-none lg:pb-0"
          data-reveal
        >
          {/* Follows the scene's day/night tone, so it stays visible after dark. */}
          <Badge className="!border-[var(--scene-line)] !text-[var(--scene-fg)]">The venue</Badge>
          <h2 id="venue-title" className="mt-6 text-display text-[var(--scene-fg)]">
            A walk from the gate to the stage
          </h2>
          <p className="mt-5 max-w-xl text-lead text-[var(--scene-fg-2)]">
            Photographs of Metro Hospitality as it is. Keep scrolling: the walk ends after dark.
          </p>
        </div>

        {/* Pinned photo frame. On phones the wrapper is display:contents so the
            frame pins against the whole section, not just its own box. */}
        <div className="contents lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:block">
          <div
            data-scene-pin
            className="scene-pin sticky z-10 -mx-5 px-5 pb-5 pt-[4.75rem] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:px-0 lg:pb-0 lg:pt-[4.5rem]"
          >
            {/* Phones/tablets: cap the frame at ~42% of the screen height so chapters keep room to read. */}
            <div className="mx-auto w-full max-w-[calc(42svh*4/3)] lg:max-w-none">
            <button
              type="button"
              data-scene-open
              aria-haspopup="dialog"
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-[8px] bg-surface-2 lg:aspect-[5/4]"
            >
              {chapters.map((c, i) => (
                <div
                  key={c.id}
                  data-scene-img
                  {...(i === 0 ? { "data-shown": "" } : {})}
                  className="scene-img absolute inset-0"
                  style={{ zIndex: i + 1 }}
                >
                  {/* Named by the visible caption below; full descriptions are in the lightbox. */}
                  <Photo photo={c.photo} focus={c.focus} decorative sizes="(min-width: 1440px) 640px, (min-width: 1024px) 46vw, 92vw" />
                </div>
              ))}
              {/* The button's accessible name is "View larger: 01 / 04 The banquet entrance",
                  built from this visible text, so it always matches what is on screen. */}
              <span className="sr-only">View larger: </span>
              <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-[4px] bg-black/60 px-2.5 py-1.5 text-[0.8125rem] font-medium text-white">
                <span className="tabular-nums">
                  <span data-scene-count>01</span>
                  <span className="text-white/60"> / {pad(chapters.length)}</span>
                </span>{" "}
                <span aria-hidden="true" className="h-3 w-px bg-white/30" />{" "}
                <span data-scene-caption>{captions[0]}</span>
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-[6px] bg-white/95 text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Icon name="expand" size={16} />
              </span>
            </button>

            {/* Chapter index: progress on phones, named steps on desktop */}
            <nav aria-label="Venue chapters" className="mt-4">
              <ol className="grid grid-cols-4 gap-2 lg:gap-3">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      data-scene-goto={i}
                      {...(i === 0 ? { "aria-current": "step" as const } : {})}
                      className="scene-step group block w-full py-2 text-left"
                    >
                      <span className="relative block h-0.5 overflow-hidden rounded-full bg-[var(--scene-line)]">
                        <span
                          data-scene-step
                          {...(i === 0 ? { "data-done": "" } : {})}
                          className="scene-step-fill absolute inset-0 origin-left rounded-full bg-[var(--scene-fg)]"
                        />
                      </span>
                      <span aria-hidden="true" className="mt-2 hidden text-[0.8125rem] font-medium text-[var(--scene-fg-3)] transition-colors group-hover:text-[var(--scene-fg)] group-aria-[current=step]:text-[var(--scene-fg)] lg:block">
                        {pad(i + 1)} {c.name}
                      </span>
                      <span className="sr-only">
                        {pad(i + 1)} {c.name}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            </div>
          </div>
        </div>

        {/* Chapters */}
        <ol className="relative mx-auto w-full max-w-[calc(42svh*4/3)] lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mx-0 lg:max-w-none">
          {chapters.map((c, i) => (
            <li
              key={c.id}
              id={`chapter-${c.id}`}
              data-chapter
              className="flex min-h-[60svh] flex-col justify-start pt-8 lg:min-h-svh lg:justify-center lg:pt-0"
            >
              <p className="flex items-center gap-3 text-sm font-medium">
                <span className="tabular-nums text-[var(--scene-accent)]">{pad(i + 1)}</span>
                <span aria-hidden="true" className="h-px w-6 bg-[var(--scene-line)]" />
                <span className="text-[var(--scene-fg-3)]">{c.name}</span>
              </p>
              <h3 className="mt-4 max-w-[18ch] text-[clamp(1.625rem,1.25rem+1.4vw,2.5rem)] leading-[1.12] tracking-[-0.03em] text-[var(--scene-fg)]">
                {c.title}
              </h3>
              <p className="mt-4 max-w-md text-[var(--scene-fg-2)]">{c.text}</p>
              <ul className="mt-6 flex max-w-md flex-wrap gap-x-5 gap-y-2 border-t border-[var(--scene-line)] pt-5">
                {c.facts.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[0.9375rem] font-medium text-[var(--scene-fg)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--scene-accent)]" />
                    {f}
                  </li>
                ))}
              </ul>
              {i === chapters.length - 1 ? (
                <ViewAllPhotosButton tone="inherit" className="mt-8 self-start text-[var(--scene-fg)]" />
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      <SceneDriver
        sceneId={SCENE_ID}
        galleryIndexes={chapters.map((c) => c.gallery)}
        captions={captions}
        tones={chapters.map((c) => c.tone)}
      />
    </section>
  );
}
