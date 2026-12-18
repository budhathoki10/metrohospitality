import { getImageProps } from "next/image";
import Link from "next/link";
import { photos } from "@/content/photos";
import { site } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/Button";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";

/*
 * The first screen is the venue itself, full-bleed behind the headline. The client preferred
 * this over the split layout (ivory panel + aisle photo), so it is restored. What changed
 * from the first version: the shade is a gradient that only covers the text side and the
 * foot of the frame (the sky and the right of the building stay clear), and the headline
 * keeps one gold italic phrase for hierarchy.
 */
const HERO = {
  photo: photos.durbarClouds,
  objectPosition: "50% 62%",
  sizes: "100vw",
} as const;

/**
 * 01 · Welcome. Full-bleed photograph of Metro Durbar with the headline over it.
 *
 * Nothing is hidden while loading: the headline and actions render in place
 * and only slide a few pixels. The photograph is the LCP element, preloaded
 * with high priority. Motion is CSS only and switches off with reduced motion.
 */
export function Hero() {
  const { photo, objectPosition, sizes } = HERO;
  const { props } = getImageProps({ src: photo.src, alt: photo.alt, quality: 72, sizes, preload: true });

  return (
    <section
      id="welcome"
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex min-h-[calc(100svh-4.75rem)] flex-col justify-end overflow-hidden bg-charcoal text-ivory"
    >
      <div className="hero-photo absolute inset-0 -z-10">
        <div className="hero-settle absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- props come from getImageProps */}
          <img
            {...props}
            alt={props.alt}
            fetchPriority="high"
            className="hero-parallax absolute inset-0 size-full object-cover"
            style={{ objectPosition }}
          />
        </div>
        {/* Shade only where text sits: the foot of the frame on phones; the left and the foot from lg. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(23_31_28/0.82)_0%,rgb(23_31_28/0.6)_48%,rgb(23_31_28/0.08)_88%)] lg:bg-[linear-gradient(to_right,rgb(23_31_28/0.72)_0%,rgb(23_31_28/0.42)_38%,rgb(23_31_28/0)_68%),linear-gradient(to_top,rgb(23_31_28/0.7)_0%,rgb(23_31_28/0)_46%)]"
        />
      </div>

      <div className="container-page pb-14 pt-24 sm:pb-16 lg:pb-20">
        <p className="hero-rise eyebrow flex items-center gap-3" style={{ ["--delay" as string]: "0ms" }}>
          <span aria-hidden="true" className="rule" />
          {site.name} · Tulsipur, Dang
        </p>
        <h1
          id="hero-title"
          className="hero-title mt-5 max-w-[14ch] text-[clamp(2.7rem,1.1rem+4.6vw,5.9rem)] font-medium leading-[0.98] tracking-[-0.015em] text-ivory sm:max-w-[16ch] lg:max-w-[18ch]"
        >
          <span className="line" style={{ ["--i" as string]: 0 }}>
            <span>Where every</span>
          </span>{" "}
          <span className="line" style={{ ["--i" as string]: 1 }}>
            <span>moment becomes</span>
          </span>{" "}
          <span className="line" style={{ ["--i" as string]: 2 }}>
            <span>
              <em className="font-medium italic text-gold-light">a memory.</em>
            </span>
          </span>
        </h1>
        <p className="hero-rise mt-6 max-w-[30rem] text-lead text-ivory/90" style={{ ["--delay" as string]: "260ms" }}>
          A banquet hall, lounge, guest rooms and coffee counter on one site in Doghare, Tulsipur-9.
        </p>
        <div
          id={ACTION_BAR_SENTINEL_ID}
          className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          style={{ ["--delay" as string]: "340ms" }}
        >
          <Link href="#story" className={buttonClasses("light", "lg", "justify-center")}>
            Explore Metro
            <Icon name="arrowRight" size={18} className="rotate-90" />
          </Link>
          <Link href="/contact" className={buttonClasses("outline-light", "lg", "justify-center")}>
            Plan your event
          </Link>
        </div>
      </div>
    </section>
  );
}
