"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import posterWide from "@/assets/renders/durbar-3d-wide.jpg";
import posterTall from "@/assets/renders/durbar-3d-tall.jpg";
import { photos } from "@/content/photos";
import { Icon } from "@/components/ui/Icon";
import { clamp01, currentBeat, revealAmount } from "@/lib/discoverTimeline";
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

type Mode = "still" | "loading" | "3d" | "unavailable";

const BEATS = [
  {
    eyebrow: "Discover Metro",
    title: "Arrive at Metro Durbar.",
    text: "Lawns on either side, a paved forecourt, and the cream façade of the hall waiting at the end of the walk.",
  },
  {
    eyebrow: "The forecourt",
    title: "Paving in red and grey, shaded by two trees.",
    text: "The walk to the door is long enough for a proper entrance.",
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

/** The single screen shown when the walk-through is not played (still frame, reduced motion, no WebGL). */
const STILL = {
  eyebrow: "Discover Metro",
  title: "Arrive at Metro Durbar.",
  text: "Lawns on either side, a paved forecourt, and Metro Hall under the balcony: patterned columns, glass doors, and Metro Durbar's name on the roofline.",
} as const;

/** Phones with little memory or few cores keep the still: the scene costs ~4.5 MB and a long pinned scroll. */
function lowPowerDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 767px)").matches;
  return small && ((nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4);
}

/**
 * 03 · Discover Metro. A pinned chapter (CSS sticky, no scroll hijacking):
 * the page scrolls normally while the 3D camera, the captions and the
 * final photo reveal all follow one progress value.
 *
 * The 3D scene is only downloaded when the chapter approaches, and only if
 * the device can show it (WebGL, no reduced motion, no data saver). Until
 * then, and whenever it is skipped, a still frame of the same model stands
 * in, labelled as a still.
 */
export function Discover() {
  const sectionRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  /** Next chapter's on-screen top just before the 3D upgrade, when the chapter is above the viewport. */
  const nextTopBefore = useRef<number | null>(null);
  const [mode, setMode] = useState<Mode>("still");
  const [active, setActive] = useState(false);
  const [lite, setLite] = useState(false);
  const [beat, setBeat] = useState(0);

  // Decide on 3D when the chapter is within two and a half screens (the model takes a few seconds to arrive).
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    let io: IntersectionObserver | null = null;
    const arm = () => {
      disarm();
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          io?.disconnect();
          if (lowPowerDevice()) return;
          if (!webglAvailable()) {
            setMode("unavailable");
            return;
          }
          setLite(window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches);
          // Only matters when the chapter is already above the viewport (see the layout effect).
          if (section.getBoundingClientRect().bottom <= 0) {
            nextTopBefore.current = section.nextElementSibling?.getBoundingClientRect().top ?? null;
          }
          setMode("loading");
        },
        { rootMargin: "250% 0px" },
      );
      io.observe(section);
    };
    // Nothing 3D is requested for a visitor who has not moved yet: the hero and its photograph get the whole
    // connection. The first scroll, touch, key press (or ten idle seconds) arms the approach detector.
    const events = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    const disarm = () => {
      events.forEach((e) => window.removeEventListener(e, arm));
      window.clearTimeout(timer);
    };
    const timer = window.setTimeout(arm, 10_000);
    events.forEach((e) => window.addEventListener(e, arm, { passive: true, once: true }));
    // Already scrolled before hydration (restored scroll position, an anchor link): no event will follow, so arm now.
    if (window.scrollY > 8) arm();
    return () => {
      disarm();
      io?.disconnect();
    };
  }, []);

  // Render only while the chapter is on screen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { rootMargin: "50px" });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  // One progress value for everything in the chapter.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / travel);
      progress.current = p;
      section.style.setProperty("--p", p.toFixed(4));
      setBeat(currentBeat(p));
      const r = revealAmount(p);
      const el = revealRef.current;
      if (el) {
        // An arched window that opens to full bleed.
        const x = (1 - r) * 34;
        const top = (1 - r) * 22;
        const bottom = (1 - r) * 14;
        const round = (1 - r) * 50;
        el.style.clipPath = `inset(${top}% ${x}% ${bottom}% ${x}% round ${round}% ${round}% 0 0 / ${round * 0.7}% ${round * 0.7}% 0 0)`;
        el.style.opacity = r > 0.001 ? "1" : "0";
        el.style.setProperty("--r", r.toFixed(3));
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
  }, []);

  const showCanvas = mode === "loading" || mode === "3d";
  // Only the live walk-through needs scroll travel; the still is one screen.
  const walkthrough = showCanvas;

  // The walk-through is taller than the still. When it upgrades while the chapter is above the
  // viewport (the visitor jumped to #celebrate, say), keep the next chapter where it was on screen.
  // Measured rather than assumed: browsers with CSS scroll anchoring may already have corrected it.
  useLayoutEffect(() => {
    const next = sectionRef.current?.nextElementSibling;
    const before = nextTopBefore.current;
    nextTopBefore.current = null;
    if (!walkthrough || !next || before === null) return;
    const moved = next.getBoundingClientRect().top - before;
    if (moved !== 0) window.scrollBy(0, moved);
  }, [walkthrough]);

  return (
    <section
      ref={sectionRef}
      id="discover"
      aria-labelledby="discover-title"
      className={cn("on-dark relative bg-charcoal text-ivory", walkthrough ? "h-[220vh] lg:h-[260vh]" : "h-svh min-h-[34rem]")}
    >
      <div className={cn("top-0 h-svh min-h-[34rem] overflow-hidden", walkthrough && "sticky")}>
        {/* Still frame of the 3D model: shown until the live scene is ready, and instead of it when it is skipped. */}
        <div className={cn("discover-still absolute inset-0 transition-opacity duration-1000", mode === "3d" && "opacity-0")}>
          <Image src={posterWide} alt="" fill sizes="100vw" quality={70} className="object-cover max-md:hidden" />
          <Image src={posterTall} alt="" fill sizes="100vw" quality={70} className="object-cover md:hidden" />
        </div>

        {showCanvas ? (
          <div className="discover-canvas absolute inset-0" data-ready={mode === "3d" ? "" : undefined}>
            <SceneBoundary onError={() => setMode("unavailable")}>
              <DurbarScene progress={progress} active={active} lite={lite} onReady={() => setMode("3d")} />
            </SceneBoundary>
          </div>
        ) : null}

        {/* The real photograph from the same spot, opening in an arched window (walk-through only). */}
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

        {/* Legibility shade under the captions. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(15_21_19/0.55)_0%,rgb(15_21_19/0)_26%,rgb(15_21_19/0)_40%,rgb(15_21_19/0.9)_100%)] lg:bg-[linear-gradient(90deg,rgb(15_21_19/0.62)_0%,rgb(15_21_19/0.22)_34%,rgb(15_21_19/0)_52%)]"
        />

        <div className="container-page relative flex h-full flex-col justify-end pb-36 pt-28 lg:justify-center lg:pb-0">
          <h2 id="discover-title" className="sr-only">
            Discover Metro
          </h2>
          {walkthrough ? (
            <div className="relative min-h-[15rem] max-w-[30rem] sm:min-h-[14rem]">
              {BEATS.map((b, i) => (
                <div
                  key={b.title}
                  className="discover-step absolute inset-x-0 bottom-0 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2"
                  data-active={beat === i ? "" : undefined}
                  aria-hidden={beat !== i}
                >
                  <p className="eyebrow">{b.eyebrow}</p>
                  <p className="mt-4 font-serif text-h2 text-ivory">{b.title}</p>
                  <p className="mt-4 text-body text-ivory/85">{b.text}</p>
                  {i === 3 ? <CelebrationsLink tabIndex={beat === 3 ? 0 : -1} /> : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-[30rem]">
              <p className="eyebrow">{STILL.eyebrow}</p>
              <p className="mt-4 font-serif text-h2 text-ivory">{STILL.title}</p>
              <p className="mt-4 text-body text-ivory/85">{STILL.text}</p>
              <CelebrationsLink />
            </div>
          )}
        </div>

        <p className="absolute bottom-4 right-[clamp(1.25rem,4.5vw,4rem)] max-w-[17rem] text-right text-[0.75rem] leading-snug text-ivory/65">
          {walkthrough && beat === 3
            ? "Photograph: Metro Durbar on a celebration day."
            : mode === "3d" || mode === "loading"
              ? "3D model built from photographs. Proportions are approximate."
              : "Rendering of Metro Durbar, modelled from the venue's photographs."}
        </p>
      </div>
    </section>
  );
}

function CelebrationsLink({ tabIndex }: { tabIndex?: number }) {
  return (
    <Link
      href="#celebrate"
      tabIndex={tabIndex}
      className="mt-6 inline-flex h-12 items-center gap-2.5 rounded-[2px] border border-ivory/45 px-6 font-semibold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
    >
      See the celebrations
      <Icon name="arrowRight" size={18} className="rotate-90" />
    </Link>
  );
}
