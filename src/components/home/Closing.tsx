import Link from "next/link";
import { photos } from "@/content/photos";
import { site } from "@/content/site";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Lines } from "@/components/ui/Lines";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { directionsHref, telHref } from "@/lib/contact";

/**
 * 08 · Visit. The banquet lawn full bleed, then the practical part: numbers,
 * address with the roadside sign to look for, and the map (loaded only on
 * request). Continues the dark of the gallery above it.
 */
export function Closing() {
  return (
    <section id="visit" aria-labelledby="visit-title" className="on-dark bg-charcoal text-ivory">
      {/* The lawn, uncovered: the photograph carries no overlay and no type. */}
      <div className="relative h-[46svh] min-h-[18rem] overflow-hidden sm:h-[56svh]">
        <div data-unveil className="absolute inset-0">
          <Photo photo={photos.banquetLawn} sizes="100vw" quality={75} focus="55% 62%" />
        </div>
      </div>

      <div className="container-page grid gap-10 pb-4 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <p className="eyebrow">Visit</p>
          <Lines id="visit-title" className="mt-5 text-[clamp(2.7rem,1.3rem+4.6vw,6rem)] leading-[0.98] text-ivory" lines={["Your next", "beautiful memory."]} />
          <p className="mt-6 max-w-[32rem] text-lead text-ivory/85" data-rise>
            Tell the team the occasion, a date or two and roughly how many guests. They will take it from there.
          </p>
          <ContactActions
            className="mt-8 grid grid-cols-1 sm:flex"
            items={[
              { action: "call", variant: "light", label: "Call the venue" },
              { action: "whatsapp", variant: "outline-light", label: "Message on WhatsApp" },
            ]}
          />
        </div>
        <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
          <h3 className="eyebrow">Call</h3>
          <ul className="mt-4 divide-y divide-ivory/10 border-y border-ivory/10">
            {site.phones.map((p) => (
              <li key={p.digits}>
                <a href={telHref(p.digits)} className="group flex min-h-12 items-center justify-between gap-4 py-1.5 transition-colors hover:text-gold-light">
                  <span className="text-small text-mist">{p.label}</span>
                  <span className="text-body font-semibold tabular-nums">{p.display}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h3 className="eyebrow">Find us</h3>
          <div className="mt-5 flex items-start gap-5">
            <div>
              <address className="font-serif text-h3 not-italic leading-snug text-ivory">
                {site.address.locality},
                <br />
                {site.address.city}-9, {site.address.district}
              </address>
              <p className="mt-3 text-small text-mist">{site.address.province}, Nepal</p>
            </div>
          </div>
          <div className="mt-6 flex items-end gap-4">
            <PhotoButton id="signage" className="frame on-dark aspect-[3/4] w-[7.5rem] shrink-0">
              <Photo photo={photos.signage} sizes="120px" decorative />
            </PhotoButton>
            <p className="caption pb-1">Look for the tall red sign by the road.</p>
          </div>
          <div className="mt-5 flex flex-col items-start gap-1">
            <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ivory hover:text-gold-light">
              Get directions <Icon name="arrowUpRight" size={16} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ivory hover:text-gold-light">
              Contact page <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>

        <div className="text-ink lg:col-span-6 lg:col-start-7">
          <MapEmbed />
        </div>
      </div>
    </section>
  );
}
