"use client";

import type { ReactNode } from "react";
import { useGallery } from "@/components/providers/GalleryProvider";
import { gallery } from "@/content/photos";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Makes a framed photo open the lightbox at the matching frame. The frame
 * itself (arch, rectangle) is supplied by the caller via className.
 */
export function PhotoButton({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  const { openGallery } = useGallery();
  const caption = gallery[index]?.caption ?? "photo";
  return (
    <button
      type="button"
      onClick={() => openGallery(index)}
      aria-label={`View larger: ${caption}`}
      aria-haspopup="dialog"
      className={cn("group relative block w-full cursor-zoom-in overflow-hidden text-left", className)}
    >
      {children}
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 inline-flex size-9 items-center justify-center rounded-[6px] bg-white/95 text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Icon name="expand" size={16} />
      </span>
    </button>
  );
}

export function ViewAllPhotosButton({
  className,
  tone = "dark",
}: {
  className?: string;
  /** "inherit" leaves the colour to the caller. */
  tone?: "dark" | "light" | "inherit";
}) {
  const { openGallery } = useGallery();
  return (
    <button
      type="button"
      onClick={() => openGallery(0)}
      aria-haspopup="dialog"
      className={cn(
        "link-underline inline-flex items-center gap-2 py-2 font-medium",
        tone === "dark" && "text-navy-900",
        tone === "light" && "text-white",
        className,
      )}
    >
      View all {gallery.length} photos
      <Icon name="arrowRight" size={16} />
    </button>
  );
}
