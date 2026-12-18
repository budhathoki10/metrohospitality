import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";
import type { Photo as PhotoData } from "@/content/photos";

interface PhotoProps extends Omit<ImageProps, "src" | "alt" | "fill"> {
  photo: PhotoData;
  sizes: string;
  /** CSS object-position, e.g. "50% 40%". Defaults to the photo's own focal point. */
  focus?: string;
  /** Empty alt when the surrounding control already names the photo. */
  decorative?: boolean;
  className?: string;
}

/**
 * next/image in `fill` mode, rendered on the server (no hydration cost).
 *
 * Placeholder: the frame's own warm background (.frame). Error state, CSS
 * only: if a file fails to load, the browser shows the alt text, styled as
 * a quiet caption on that background. The parent must be positioned.
 */
export function Photo({ photo, sizes, focus, decorative = false, className, quality = 75, ...rest }: PhotoProps) {
  return (
    <Image
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      fill
      sizes={sizes}
      quality={quality}
      className={cn("object-cover p-0 text-small leading-snug text-ink-3", className)}
      style={{ objectPosition: focus ?? photo.focus }}
      {...rest}
    />
  );
}
