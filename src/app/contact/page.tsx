import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { photos } from "@/content/photos";
import { site } from "@/content/site";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";
import { directionsHref, telHref, venueWhatsappHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call, WhatsApp or visit ${site.name} at ${site.address.oneLine}. Every phone number, directions and a map in one place.`,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

const checklist = [
  "The occasion: a wedding, pasni, birthday or corporate event",
  "One or two preferred dates",
  "Morning, evening or whole day",
  "Roughly how many guests",
  "Whether any guests will need rooms",
];

export default function ContactPage() {
  return (
    <>
      <section aria-labelledby="contact-title" className="bg-ivory pb-16 pt-16 sm:pt-24 lg:pb-24 lg:pt-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <Eyebrow>Contact</Eyebrow>
            <Lines as="h1" id="contact-title" className="mt-7 text-hero text-ink" lines={["Plan your", <em key="e" className="italic text-gold-ink">event.</em>]} />
            <p className="mt-8 max-w-[34rem] text-lead text-ink-2" data-rise>
              {site.name} doesn&apos;t take bookings online. Call or message the team directly about dates, menus and rates.
            </p>
            <div id={ACTION_BAR_SENTINEL_ID}>
              <ContactActions
                className="mt-9 grid grid-cols-1 sm:flex"
                items={[
                  { action: "call", variant: "primary", label: "Call the venue" },
                  { action: "whatsapp", variant: "outline", label: "Message on WhatsApp" },
                ]}
              />
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <PhotoButton id="stageThrones" className="frame aspect-[4/5]">
              <div data-arch className="absolute inset-0">
                <Photo photo={photos.stageThrones} sizes="(min-width: 1024px) 30vw, 92vw" focus="50% 55%" decorative preload />
              </div>
            </PhotoButton>
          </div>
        </div>
      </section>

      <section aria-label="Contact details" className="border-t border-line bg-paper py-20 sm:py-24">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-h2 text-ink">Call</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {site.phones.map((p) => (
                <li key={p.digits}>
                  <a
                    href={telHref(p.digits)}
                    className="group -mx-2 flex min-h-16 items-center justify-between gap-4 rounded-[2px] px-2 py-2.5 transition-colors duration-200 hover:bg-ivory-2"
                  >
                    <span>
                      <span className="block text-small text-ink-3">{p.label}</span>
                      <span className="block text-[1.125rem] font-semibold tabular-nums text-ink">{p.display}</span>
                    </span>
                    <span className="inline-flex size-10 items-center justify-center rounded-[2px] bg-charcoal text-ivory transition-colors group-hover:bg-charcoal-3">
                      <Icon name="phone" size={16} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <h2 className="mt-14 font-serif text-h2 text-ink">WhatsApp</h2>
            <p className="mt-4 text-body text-ink-2">
              Message {site.whatsapp.display}. A short note is pre-filled for you to edit before sending.
            </p>
            <Button href={venueWhatsappHref()} external variant="outline" icon="chat" className="mt-6">
              Open WhatsApp
            </Button>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="font-serif text-h2 text-ink">Visit</h2>
            <address className="mt-5 not-italic text-lead leading-relaxed text-ink-2">
              {site.name}
              <br />
              {site.address.street}
              <br />
              {site.address.district}, {site.address.province}, {site.address.country}
            </address>
            <div className="mt-7">
              <MapEmbed />
            </div>
            <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
              <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink">
                <span className="link-quiet">Get directions</span> <Icon name="arrowUpRight" size={15} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={site.links.googleMaps} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink">
                <span className="link-quiet">Open in Google Maps</span> <Icon name="arrowUpRight" size={15} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>

            <div className="mt-10 border-t border-line pt-8">
              <h3 className="eyebrow">Follow</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button href={site.links.facebook} external variant="outline" icon="facebook">
                  Facebook
                </Button>
                <Button href={site.links.instagram} external variant="outline" icon="instagram">
                  Instagram
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="ready-title" className="on-dark bg-charcoal py-20 text-ivory sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Eyebrow>Before you call</Eyebrow>
            <Lines id="ready-title" className="mt-6 text-h2 text-ivory" lines={["Helpful to", "have ready"]} />
          </div>
          <ol className="divide-y divide-ivory/10 border-y border-ivory/10 lg:col-span-7 lg:col-start-6">
            {checklist.map((item, i) => (
              <li key={item} className="flex items-baseline gap-5 py-5 text-lead text-ivory" data-rise style={{ ["--delay" as string]: `${i * 60}ms` }}>
                <span className="w-6 shrink-0 text-small tabular-nums text-gold-light">{String(i + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
