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
  // Lower than centre: less empty sky, the roofline sign and the porch stay in frame.
  objectPosition: "50% 74%",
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
  const { props } = getImageProps({ src: photo.src, alt: photo.alt, quality: 70, sizes, preload: true });

  return (
    <section
      id="welcome"
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex flex-col overflow-hidden bg-charcoal text-ivory md:min-h-[calc(100svh-4.75rem)] md:justify-end"
    >
      {/* Phones: the building sits above the text, uncovered. From md: full bleed behind the text. */}
      <div className="hero-photo relative h-[46svh] overflow-hidden min-h-[17rem] md:absolute md:inset-0 md:-z-10 md:h-auto">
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
        {/* Shade only where text sits: a short fade into the text on phones; the left and foot from md. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(23_31_28)_0%,rgb(23_31_28/0)_32%)] md:bg-[linear-gradient(to_right,rgb(23_31_28/0.74)_0%,rgb(23_31_28/0.4)_40%,rgb(23_31_28/0)_66%),linear-gradient(to_top,rgb(23_31_28/0.72)_0%,rgb(23_31_28/0)_48%)]"
        />
      </div>

      <div className="container-page pb-12 pt-6 sm:pb-16 md:pt-24 lg:pb-20">
        <p className="hero-rise eyebrow">{site.name} · Tulsipur, Dang</p>
        <h1
          id="hero-title"
          className="hero-rise mt-4 max-w-[15ch] text-[clamp(2.625rem,1.45rem+4.1vw,5.75rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory md:mt-5 md:max-w-[16ch]"
          style={{ ["--delay" as string]: "60ms" }}
        >
          Where every moment becomes <em className="font-medium italic text-gold-light">a memory.</em>
        </h1>
        <p className="hero-rise mt-5 max-w-[32rem] text-lead text-ivory/90 md:mt-6" style={{ ["--delay" as string]: "140ms" }}>
          Weddings, receptions, pasni, bratabandha and family celebrations at Metro Durbar in Doghare, Tulsipur-9.
        </p>
        <div
          id={ACTION_BAR_SENTINEL_ID}
          className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-8"
          style={{ ["--delay" as string]: "200ms" }}
        >
          <Link href="/contact" className={buttonClasses("light", "lg", "justify-center")}>
            Plan your event
          </Link>
          <Link href="#story" className={buttonClasses("outline-light", "lg", "justify-center")}>
            Explore Metro
            <Icon name="arrowRight" size={18} className="rotate-90" />
          </Link>
        </div>
      </div>
    </section>
  );
}
