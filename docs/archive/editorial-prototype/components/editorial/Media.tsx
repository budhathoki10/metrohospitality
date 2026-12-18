import type { Photo as PhotoData } from "@/content/photos";
import { Photo } from "@/components/ui/Photo";

export function MissingPhoto({ label }: { label: string }) {
  return (
    <div
      className="missing-photo"
      role="img"
      aria-label={`Photography to be added: ${label}`}
    >
      <svg viewBox="0 0 240 160" fill="none" aria-hidden="true">
        <path d="M35 30H205V140H35ZM35 115l52-48 38 35 24-21 56 45M162 58a12 12 0 1 0 24 0a12 12 0 1 0-24 0" />
      </svg>
      <span>{label}</span>
      <small>Photography to be added</small>
    </div>
  );
}

export function Media({
  photo,
  label,
  priority = false,
  sizes = "(min-width: 1024px) 55vw, 100vw",
  className = "",
}: {
  photo?: PhotoData;
  label?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={`editorial-media ${className}`}>
      {photo ? (
        <Photo
          photo={photo}
          sizes={sizes}
          quality={priority ? 80 : 70}
          fetchPriority={priority ? "high" : undefined}
          preload={priority}
        />
      ) : (
        <MissingPhoto label={label ?? "Venue photograph"} />
      )}
    </div>
  );
}
