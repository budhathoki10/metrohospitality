"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { beatAt, duskAmount, type LabelKey } from "@/lib/heroTimeline";

const MetroScene = dynamic(() => import("@/components/three/MetroScene"), { ssr: false });

/** If WebGL fails at runtime, stay on the illustrated poster instead of crashing the page. */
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

/** Reduced motion, data saver or no WebGL: keep the illustration, skip the 3D download. */
function shouldUse3D(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  return webglAvailable();
}

function whenIdle(cb: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(cb, { timeout: 1800 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(cb, 600);
  return () => clearTimeout(id);
}

export interface HeroLabel {
  key: LabelKey;
  text: string;
}

/**
 * The hero's sticky stage. Owns the scroll progress through the hero and
 * shares it with the copy (CSS attributes) and the 3D scene (a ref), so
 * nothing re-renders while scrolling.
 *
 * Before the 3D scene is ready, and whenever it is skipped, the flat
 * illustration (`poster`) stands in for it.
 */
export function HeroStage({ poster, labels, children }: { poster: ReactNode; labels: HeroLabel[]; children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const labelEls = useRef<Partial<Record<LabelKey, HTMLElement | null>>>({});
  const [mode, setMode] = useState<"poster" | "loading" | "3d">("poster");
  const [active, setActive] = useState(true);
  const [lite, setLite] = useState(false);

  // Decide on 3D once the page is idle, so it never competes with first paint.
  useEffect(() => {
    if (!shouldUse3D()) return;
    return whenIdle(() => {
      setLite(window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches);
      setMode("loading");
    });
  }, []);

  // Scroll progress through the hero section -> copy beat, sky tone, 3D camera.
  useEffect(() => {
    const stage = stageRef.current;
    const section = stage?.closest("section");
    if (!stage || !section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / travel));
      progress.current = p;
      section.style.setProperty("--hero-p", p.toFixed(4));
      section.style.setProperty("--dusk", duskAmount(p).toFixed(3));
      const beat = String(beatAt(p));
      if (section.dataset.beat !== beat) section.dataset.beat = beat;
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

  // Pause rendering while the hero is off screen.
  useEffect(() => {
    const stage = stageRef.current?.closest("section");
    if (!stage) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { rootMargin: "100px" });
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const section = stageRef.current?.closest("section");
    if (section) section.dataset.mode = mode;
  }, [mode]);

  return (
    <div ref={stageRef} className="hero-stage sticky top-0 h-svh overflow-hidden">
      <div aria-hidden="true" className="hero-sky absolute inset-0" />
      <div aria-hidden="true" className="hero-sun absolute" />

      <div className="hero-poster absolute inset-0" data-hidden={mode === "3d" ? "" : undefined}>
        {poster}
      </div>

      {mode !== "poster" ? (
        <div className="hero-canvas absolute inset-0" data-ready={mode === "3d" ? "" : undefined}>
          <SceneBoundary onError={() => setMode("poster")}>
            <MetroScene progress={progress} labels={labelEls} active={active} lite={lite} onReady={() => setMode("3d")} />
          </SceneBoundary>
        </div>
      ) : null}

      {/* Labels pinned to the buildings by the 3D scene (decorative: the copy lists all five). */}
      {mode === "3d" ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
          {labels.map((l) => (
            <span
              key={l.key}
              ref={(el) => {
                labelEls.current[l.key] = el;
              }}
              className="hero-label absolute left-0 top-0 opacity-0"
            >
              <span className="hero-label-chip">{l.text}</span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="relative z-[2] h-full">{children}</div>
    </div>
  );
}

