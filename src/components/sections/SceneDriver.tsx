"use client";

import { useEffect } from "react";
import { useGallery } from "@/components/providers/GalleryProvider";
import { pad2 } from "@/lib/scene";
import { scrollToY } from "@/lib/scroll";

interface SceneDriverProps {
  /** id of the <section> that holds the scene. */
  sceneId: string;
  /** Lightbox index for each chapter's photo. */
  galleryIndexes: number[];
  captions: string[];
  tones: ("day" | "night")[];
}

/**
 * Drives the scroll-linked photo sequence. The markup is rendered on the
 * server; this only reads scroll position and writes attributes (no React
 * state, no re-renders), so it stays cheap on slow phones.
 *
 * A chapter becomes active when its top edge passes a "reading line":
 * the middle of the screen on desktop, and the middle of the area below the
 * pinned photo on phones.
 */
export function SceneDriver({ sceneId, galleryIndexes, captions, tones }: SceneDriverProps) {
  const { openGallery } = useGallery();

  useEffect(() => {
    const scene = document.getElementById(sceneId);
    if (!scene) return;
    const chapters = Array.from(scene.querySelectorAll<HTMLElement>("[data-chapter]"));
    const images = Array.from(scene.querySelectorAll<HTMLElement>("[data-scene-img]"));
    const steps = Array.from(scene.querySelectorAll<HTMLElement>("[data-scene-step]"));
    const gotos = Array.from(scene.querySelectorAll<HTMLButtonElement>("[data-scene-goto]"));
    const counter = scene.querySelector<HTMLElement>("[data-scene-count]");
    const caption = scene.querySelector<HTMLElement>("[data-scene-caption]");
    const opener = scene.querySelector<HTMLButtonElement>("[data-scene-open]");
    const desktop = window.matchMedia("(min-width: 1024px)");

    let active = -1;
    let frame = 0;

    const setActive = (i: number) => {
      if (i === active) return;
      active = i;
      scene.dataset.active = String(i);
      scene.dataset.tone = tones[i] ?? "day";
      images.forEach((img, n) => img.toggleAttribute("data-shown", n <= i));
      steps.forEach((s, n) => s.toggleAttribute("data-done", n <= i));
      chapters.forEach((c, n) => c.toggleAttribute("data-current", n === i));
      gotos.forEach((g, n) => (n === i ? g.setAttribute("aria-current", "step") : g.removeAttribute("aria-current")));
      if (counter) counter.textContent = pad2(i + 1);
      if (caption) caption.textContent = captions[i] ?? "";
    };

    const readingLine = () => {
      if (desktop.matches) return window.innerHeight * 0.5;
      // Phones: centre of the space below the pinned photo.
      const pinned = scene.querySelector<HTMLElement>("[data-scene-pin]");
      const bottom = pinned ? pinned.getBoundingClientRect().bottom : window.innerHeight * 0.45;
      return bottom + (window.innerHeight - bottom) * 0.45;
    };

    const update = () => {
      frame = 0;
      const line = readingLine();
      let next = 0;
      chapters.forEach((c, n) => {
        if (c.getBoundingClientRect().top <= line) next = n;
      });
      setActive(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Chapter index: glide so the chapter sits on the reading line.
    const onGoto = (e: Event) => {
      const n = Number((e.currentTarget as HTMLElement).dataset.sceneGoto);
      const target = chapters[n];
      if (!target) return;
      const rect = target.getBoundingClientRect();
      scrollToY(window.scrollY + rect.top - readingLine() + 24);
    };
    const onOpen = () => openGallery(galleryIndexes[Math.max(active, 0)] ?? 0);

    gotos.forEach((g) => g.addEventListener("click", onGoto));
    opener?.addEventListener("click", onOpen);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    scene.dataset.enhanced = "";
    update();

    return () => {
      cancelAnimationFrame(frame);
      gotos.forEach((g) => g.removeEventListener("click", onGoto));
      opener?.removeEventListener("click", onOpen);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sceneId, galleryIndexes, captions, tones, openGallery]);

  return null;
}
