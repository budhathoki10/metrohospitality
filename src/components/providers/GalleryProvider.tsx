"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { galleryOrder, photos, type PhotoId } from "@/content/photos";
import { Icon } from "@/components/ui/Icon";

interface GalleryContextValue {
  /** Open the lightbox on `id`. `within` limits browsing to a set (e.g. a filtered lookbook). */
  openGallery: (id?: PhotoId, within?: PhotoId[]) => void;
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
  const [list, setList] = useState<PhotoId[]>(galleryOrder);
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = list.length;

  const openGallery = useCallback((id?: PhotoId, within?: PhotoId[]) => {
    const set = within?.length ? within : galleryOrder;
    setList(set);
    setIndex(Math.max(0, id ? set.indexOf(id) : 0));
    dialogRef.current?.showModal();
  }, []);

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

  const current = photos[list[index] ?? galleryOrder[0]!];
  const navBtn =
    "inline-flex size-12 shrink-0 items-center justify-center rounded-[2px] border border-ivory/25 text-ivory transition-colors hover:border-ivory/70 hover:bg-ivory/10";

  return (
    <GalleryContext.Provider value={{ openGallery }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="gallery-caption"
        className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal-deep p-0 text-ivory backdrop:bg-charcoal-deep/95"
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
            <p className="text-small tabular-nums text-mist" aria-live="polite">
              <span className="sr-only">Photo </span>
              {index + 1} / {count}
            </p>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] px-3 font-semibold text-ivory transition-colors hover:bg-ivory/10"
              autoFocus
            >
              <Icon name="close" size={20} />
              Close
            </button>
          </div>

          <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
            <Image
              key={list[index]}
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              quality={80}
              className="object-contain"
            />
          </div>

          <div className="flex items-center justify-between gap-3 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            <button type="button" onClick={() => step(-1)} className={navBtn} aria-label="Previous photo">
              <Icon name="chevronLeft" size={22} />
            </button>
            <p id="gallery-caption" className="min-w-0 text-center font-serif text-[1.35rem] leading-tight text-ivory sm:text-[1.6rem]">
              {current.caption}
            </p>
            <button type="button" onClick={() => step(1)} className={navBtn} aria-label="Next photo">
              <Icon name="chevronRight" size={22} />
            </button>
          </div>
        </div>
      </dialog>
    </GalleryContext.Provider>
  );
}
