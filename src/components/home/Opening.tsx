"use client";

import dynamic from "next/dynamic";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import posterWide from "@/assets/renders/durbar-3d-wide.jpg";
import posterTall from "@/assets/renders/durbar-3d-tall.jpg";
import { photos } from "@/content/photos";
import { site } from "@/content/site";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";
import { clamp01, currentBeat, revealAmount, viewShift } from "@/lib/discoverTimeline";
import { cn } from "@/lib/cn";

const DurbarScene = dynamic(() => import("@/components/discover/DurbarScene"), { ssr: false });

/** If WebGL fails at runtime, stay on the still instead of breaking the page. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Phones with little memory or few cores keep the still: the scene costs ~4.5 MB. */
function lowPowerDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return true;
  const small = window.matchMedia("(max-width: 767px)").matches;
  return small && ((nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4);
}

/** How long after `load` the scene may wait for an idle moment before it starts downloading. */
const SCENE_IDLE_TIMEOUT_MS = 2500;

type Mode = "pending" | "still" | "loading" | "3d";

/** Captions for the walk, after the opening beat (beat 0 is the headline). */
const BEATS = [
  null,
  {
    eyebrow: "The forecourt",
    title: "Lawns on either side, paving in red and grey.",
    text: "Two trees shade the walk to the door, long enough for a proper entrance.",
  },
  {
    eyebrow: "The porch",
    title: "Metro Hall, under the balcony.",
    text: "Patterned columns frame the glass doors. Durbar Hall's sign sits above, and Metro Durbar's on the roofline.",
  },
  {
    eyebrow: "On the day",
    title: "Then the red carpet goes down.",
    text: "The same view on a celebration day: flowers over the door, the carpet out, guests on the balcony.",
  },
] as const;

/**
 * The opening: the visitor arrives inside a 3D Metro Durbar.
 *
 * A pinned chapter (CSS sticky, no scroll hijacking). Scrolling flies the camera
 * from above the grounds down the forecourt to the porch, then an arched window
 * opens on the real photograph taken from that spot. Captions, camera and reveal
 * all follow one progress value (src/lib/discoverTimeline.ts).
 *
 * Loading: the first frame is a still rendered by the same scene from the same
 * camera, so it is the LCP image and the live canvas fades in over it without a
 * visible change. The scene downloads once the page has loaded and gone idle.
 * With reduced motion, data saver, no WebGL, a low-power phone or no JavaScript,
 * the opening is one screen: the still and the headline, with no scroll travel.
 */
export function Opening() {
  const sectionRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  /** Next chapter's on-screen top just before the walk-through adds its height (see the layout effect). */
  const nextTopBefore = useRef<number | null>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [active, setActive] = useState(true);
  const [lite, setLite] = useState(false);
  const [beat, setBeat] = useState(0);

  // Decide once, after the page has loaded and gone idle, so the poster and fonts get the connection first.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // These keep the one-screen still ("pending" and "still" render the same).
    if (reduced || lowPowerDevice() || !webglAvailable()) return;
    let idle = 0;
    let timer = 0;
    const start = () => {
      const section = sectionRef.current;
      setLite(window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches);
      if (section && section.getBoundingClientRect().bottom <= 0) {
        nextTopBefore.current = section.nextElementSibling?.getBoundingClientRect().top ?? null;
      }
      setMode("loading");
    };
    const schedule = () => {
      // Safari only recently gained requestIdleCallback.
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: SCENE_IDLE_TIMEOUT_MS });
      else timer = globalThis.setTimeout(start, 300) as unknown as number;
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, []);

  // Render only while the opening is on screen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { rootMargin: "50px" });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  const walkthrough = mode === "loading" || mode === "3d";

  // One progress value for everything in the chapter.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !walkthrough) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / travel);
      progress.current = p;
      setBeat(currentBeat(p));
      const r = revealAmount(p);
      const el = revealRef.current;
      if (el) {
        // An arched window, like Metro Durbar's own, that opens to full bleed.
        const x = (1 - r) * 34;
        const top = (1 - r) * 22;
        const bottom = (1 - r) * 14;
        const round = (1 - r) * 50;
        el.style.clipPath = `inset(${top}% ${x}% ${bottom}% ${x}% round ${round}% ${round}% 0 0 / ${round * 0.7}% ${round * 0.7}% 0 0)`;
        el.style.opacity = r > 0.001 ? "1" : "0";
        // Start on the 3D door (shifted with the view), settle to centre as the window opens fully.
        const shift = viewShift(window.innerWidth / window.innerHeight);
        el.style.transform = `translate3d(${shift.x * (1 - r) * 100}vw, ${shift.y * (1 - r) * 100}vh, 0)`;
      }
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
  }, [walkthrough]);

  // The walk-through is taller than the still. If the visitor is already below the opening when it
  // upgrades (a deep link, a restored scroll position), keep the content they are reading in place.
  // Measured rather than assumed: browsers with CSS scroll anchoring may already have corrected it.
  useLayoutEffect(() => {
    const next = sectionRef.current?.nextElementSibling;
    const before = nextTopBefore.current;
    nextTopBefore.current = null;
    if (!walkthrough || !next || before === null) return;
    const moved = next.getBoundingClientRect().top - before;
    if (moved !== 0) window.scrollBy(0, moved);
  }, [walkthrough]);

  // Art-directed poster: one request, the right crop for the screen.
  const common = { alt: "", sizes: "100vw", quality: 70, preload: true } as const;
  const wide = getImageProps({ ...common, src: posterWide }).props;
  const tall = getImageProps({ ...common, src: posterTall }).props;

  return (
    <section
      ref={sectionRef}
      id="welcome"
      aria-labelledby="hero-title"
      className={cn(
        "opening on-dark relative bg-charcoal text-ivory",
        walkthrough ? "h-[240vh] lg:h-[280vh]" : "h-svh min-h-[36rem]",
      )}
    >
      <div className={cn("top-0 h-svh min-h-[36rem] overflow-hidden", walkthrough && "sticky")}>
        <picture className={cn("absolute inset-0 transition-opacity duration-700", mode === "3d" && "opacity-0")}>
          <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes="100vw" />
          {/* Art direction needs <picture>; the props come from getImageProps. */}
          <img
            {...tall}
            alt="A 3D rendering of Metro Durbar from above: the cream two-storey hall with its blue roofline and Metro Durbar sign, a paved forecourt in red and grey, and lawns with trees"
            fetchPriority="high"
            className="opening-settle absolute inset-0 size-full object-cover"
          />
        </picture>

        {walkthrough ? (
          <div className="discover-canvas absolute inset-0" data-ready={mode === "3d" ? "" : undefined}>
            <SceneBoundary onError={() => setMode("still")}>
              <DurbarScene progress={progress} active={active} lite={lite} onReady={() => setMode("3d")} />
            </SceneBoundary>
          </div>
        ) : null}

        {/* The real photograph from the same spot, opening in an arched window. */}
        {walkthrough ? (
          <div ref={revealRef} className="absolute inset-0 opacity-0" aria-hidden={beat < 3}>
            <Image
              src={photos.durbarRedCarpet.src}
              alt={photos.durbarRedCarpet.alt}
              fill
              sizes="100vw"
              quality={75}
              className="object-cover"
              style={{ objectPosition: "50% 45%" }}
            />
          </div>
        ) : null}

        {/* Legibility: a localized shade behind the copy (the foot on phones, the left and foot from lg). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgb(15_21_19/0.94)_0%,rgb(15_21_19/0.84)_40%,rgb(15_21_19/0.5)_58%,rgb(15_21_19/0)_74%)] lg:bg-[linear-gradient(90deg,rgb(15_21_19/0.88)_0%,rgb(15_21_19/0.72)_30%,rgb(15_21_19/0.28)_46%,rgb(15_21_19/0)_58%),linear-gradient(0deg,rgb(15_21_19/0.5)_0%,rgb(15_21_19/0)_36%)]"
        />

        <div className="container-page relative flex h-full flex-col justify-end pb-28 pt-28 sm:pb-16 lg:pb-20">
          <div className="relative">
            {/* Beat 0: the headline. Rendered on the server and visible before any script runs. */}
            <div
              className="discover-step"
              data-active={beat === 0 ? "" : undefined}
              aria-hidden={beat !== 0}
              inert={beat !== 0}
            >
              <p className="opening-rise eyebrow">{site.name} · Tulsipur, Dang</p>
              <h1
                id="hero-title"
                className="opening-rise mt-4 max-w-[15ch] text-[clamp(2.625rem,1.45rem+4.1vw,5.75rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory md:mt-5 md:max-w-[16ch]"
                style={{ ["--delay" as string]: "60ms" }}
              >
                Where every moment becomes <em className="font-medium italic text-gold-light">a memory.</em>
              </h1>
              <p className="opening-rise mt-5 max-w-[32rem] text-lead text-ivory/90 md:mt-6" style={{ ["--delay" as string]: "140ms" }}>
                Weddings, receptions, pasni, bratabandha and family celebrations at Metro Durbar in Doghare, Tulsipur-9.
              </p>
              <div
                id={ACTION_BAR_SENTINEL_ID}
                className="opening-rise mt-7 grid grid-cols-2 gap-3 sm:flex sm:items-center md:mt-8"
                style={{ ["--delay" as string]: "200ms" }}
              >
                <Link href="/contact" className={buttonClasses("light", "lg", "justify-center max-sm:px-3")}>
                  Plan your event
                </Link>
                <Link href="#story" className={buttonClasses("outline-light", "lg", "justify-center max-sm:px-3")}>
                  Explore Metro
                  <Icon name="arrowRight" size={18} className="rotate-90" />
                </Link>
              </div>
            </div>

            {walkthrough
              ? BEATS.map((b, i) =>
                  b ? (
                    <div
                      key={b.title}
                      className="discover-step absolute inset-x-0 bottom-0 max-w-[30rem]"
                      data-active={beat === i ? "" : undefined}
                      aria-hidden={beat !== i}
                      inert={beat !== i}
                    >
                      <p className="eyebrow">{b.eyebrow}</p>
                      <h2 className="mt-4 font-serif text-h2 text-ivory">{b.title}</h2>
                      <p className="mt-4 text-body text-ivory/90">{b.text}</p>
                      {i === 3 ? (
                        <Link
                          href="#story"
                          className="mt-6 inline-flex h-12 items-center gap-2.5 rounded-[2px] border border-ivory/45 px-6 font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
                        >
                          Continue
                          <Icon name="arrowRight" size={18} className="rotate-90" />
                        </Link>
                      ) : null}
                    </div>
                  ) : null,
                )
              : null}
          </div>
        </div>

        {/* While the headline shows, a quiet cue that the page continues (walk-through only). */}
        {walkthrough ? (
          <div
            aria-hidden="true"
            className={cn(
              "absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-ivory/75 transition-opacity duration-500 lg:flex",
              beat !== 0 && "opacity-0",
            )}
          >
            Scroll
            <span className="opening-cue" />
          </div>
        ) : null}

        <p className="absolute bottom-[4.5rem] left-[clamp(1.25rem,4.5vw,4rem)] text-[0.75rem] leading-snug text-ivory/70 sm:bottom-4 sm:left-auto sm:right-[clamp(1.25rem,4.5vw,4rem)] sm:max-w-[17rem] sm:text-right">
          {walkthrough && beat === 3 ? "Photograph: Metro Durbar on a celebration day." : "Metro Durbar in 3D, modelled from the venue's photographs."}
        </p>
      </div>
    </section>
  );
}
