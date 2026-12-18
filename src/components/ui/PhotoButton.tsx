"use client";

import type { ReactNode } from "react";
import { useGallery } from "@/components/providers/GalleryProvider";
import { photos, type PhotoId } from "@/content/photos";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Makes a framed photo open the lightbox at the matching frame. The frame
 * (size, aspect, reveal) is supplied by the caller via className.
 */
export function PhotoButton({
  id,
  within,
  className,
  children,
  style,
}: {
  id: PhotoId;
  within?: PhotoId[];
  className?: string;
  children: ReactNode;
  style?: React.CSSProperties;
}) {
  const { openGallery } = useGallery();
  // cn() joins without resolving conflicts, so the defaults step aside when
  // the caller positions or sizes the frame itself (an overlapping inset is
  // `absolute … w-[38%]`); otherwise `relative`/`w-full` could win in the CSS.
  const positioned = /(^|\s)(absolute|fixed)(\s|$)/.test(className ?? "");
  const sized = /(^|\s)w-/.test(className ?? "");
  return (
    <button
      type="button"
      onClick={() => openGallery(id, within)}
      aria-label={`View larger: ${photos[id].caption}`}
      aria-haspopup="dialog"
      className={cn(
        "tile group block cursor-zoom-in overflow-hidden text-left",
        !positioned && "relative",
        !sized && "w-full",
        className,
      )}
      style={style}
    >
      {children}
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 inline-flex size-10 items-center justify-center rounded-[2px] bg-ivory/95 text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Icon name="expand" size={16} />
      </span>
    </button>
  );
}
