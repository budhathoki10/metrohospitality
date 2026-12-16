import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";
import type { Photo as PhotoData } from "@/content/photos";

interface PhotoProps extends Omit<ImageProps, "src" | "alt" | "fill"> {
  photo: PhotoData;
  sizes: string;
  /** CSS object-position, e.g. "50% 40%". */
  focus?: string;
  /** Empty alt when the surrounding control already names the photo. */
  decorative?: boolean;
  className?: string;
}

/**
 * next/image in `fill` mode, rendered on the server (no hydration cost).
 *
 * Placeholder: the frame's own solid background (grey/navy). next/image's
 * blur placeholder is an SVG blur filter that is costly on mobile CPUs.
 * Error state, CSS only: if a file fails to load, the browser shows the alt
 * text, styled here as a quiet caption on the grey frame.
 * The parent must be `relative` (or a positioned frame) with a size.
 */
export function Photo({ photo, sizes, focus = "50% 50%", decorative = false, className, ...rest }: PhotoProps) {
  return (
    <Image
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      fill
      sizes={sizes}
      quality={70}
      className={cn("object-cover text-sm leading-snug text-ink-3", className)}
      style={{ objectPosition: focus }}
      {...rest}
    />
  );
}
