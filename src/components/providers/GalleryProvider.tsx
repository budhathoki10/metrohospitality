"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { gallery } from "@/content/photos";
import { Icon } from "@/components/ui/Icon";

interface GalleryContextValue {
  openGallery: (index?: number) => void;
}

const GalleryContext = createContext<GalleryContextValue | null>(null);

export function useGallery(): GalleryContextValue {
  const ctx = useContext(GalleryContext);
  if (!ctx) throw new Error("useGallery must be used inside <GalleryProvider>");
  return ctx;
}

/**
 * Accessible lightbox built on the native <dialog> element: focus is trapped
 * and restored by the browser, Esc closes, arrow keys and swipes navigate.
 */
export function GalleryProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = gallery.length;

  const openGallery = useCallback((start = 0) => {
    setIndex(Math.min(Math.max(start, 0), count - 1));
    dialogRef.current?.showModal();
  }, [count]);

  const close = useCallback(() => dialogRef.current?.close(), []);
  const step = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  }, [step]);

  const current = gallery[index]!;

  return (
    <GalleryContext.Provider value={{ openGallery }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="gallery-caption"
        className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-navy-950 p-0 text-white backdrop:bg-navy-950/95"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          const end = e.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start == null || end == null) return;
          const dx = end - start;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="font-sans text-sm tabular-nums text-white/70" aria-live="polite">
              <span className="sr-only">Photo </span>
              {index + 1} / {count}
            </p>
            <button
              type="button"
              onClick={close}
              className="inline-flex size-11 items-center justify-center rounded-[4px] text-white transition-colors hover:bg-white/10"
              aria-label="Close gallery"
              autoFocus
            >
              <Icon name="close" size={22} />
            </button>
          </div>

          <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
            <Image
              key={index}
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              quality={80}
              className="object-contain"
            />
          </div>

          <div className="flex items-center justify-between gap-3 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            <button
              type="button"
              onClick={() => step(-1)}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-[4px] border border-white/25 transition-colors hover:border-white/60 hover:bg-white/10"
              aria-label="Previous photo"
            >
              <Icon name="chevronLeft" size={22} />
            </button>
            <p id="gallery-caption" className="min-w-0 text-center text-[0.9375rem] font-medium text-white sm:text-base">
              {current.caption}
            </p>
            <button
              type="button"
              onClick={() => step(1)}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-[4px] border border-white/25 transition-colors hover:border-white/60 hover:bg-white/10"
              aria-label="Next photo"
            >
              <Icon name="chevronRight" size={22} />
            </button>
          </div>
        </div>
      </dialog>
    </GalleryContext.Provider>
  );
}
