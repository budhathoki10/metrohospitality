import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon, type IconName } from "@/components/ui/Icon";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { galleryIndex, photos } from "@/content/photos";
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

function CardTitle({ icon, children }: { icon: IconName; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-title text-ink">
      <span className="inline-flex size-9 items-center justify-center rounded-[4px] bg-canvas text-navy-900">
        <Icon name={icon} size={18} />
      </span>
      {children}
    </h2>
  );
}

export default function ContactPage() {
  return (
    <>
      <section aria-labelledby="contact-title" className="container-page pb-14 pt-12 text-center sm:pt-16 lg:pb-16 lg:pt-20">
        <Badge>Contact</Badge>
        <h1 id="contact-title" className="mt-6 text-hero text-ink">
          Get in touch
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lead text-ink-2">
          {site.name} doesn&apos;t take bookings online. Call or message the team directly about availability, menus and
          rates.
        </p>
        <div id={ACTION_BAR_SENTINEL_ID}>
          <ContactActions
            className="mx-auto mt-9 grid max-w-sm grid-cols-2 sm:flex sm:max-w-none sm:justify-center"
            items={[
              { action: "call", variant: "primary", label: "Call us" },
              { action: "whatsapp", variant: "outline", label: "WhatsApp" },
              { action: "directions", variant: "ghost", className: "col-span-2 sm:col-span-1" },
            ]}
          />
        </div>
      </section>

      <section aria-label="Contact details" className="container-page pb-20 lg:pb-28">
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Phone numbers and WhatsApp */}
          <div className="rounded-[8px] border border-line bg-white p-6 sm:p-8 lg:col-span-5" data-reveal>
            <CardTitle icon="phone">Call</CardTitle>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {site.phones.map((p) => (
                <li key={p.digits}>
                  <a
                    href={telHref(p.digits)}
                    className="group -mx-2 flex min-h-14 items-center justify-between gap-4 rounded-[4px] px-2 py-2.5 transition-colors duration-150 hover:bg-canvas"
                  >
                    <span>
                      <span className="block text-[0.8125rem] text-ink-3">{p.label}</span>
                      <span className="block text-[1.0625rem] font-medium tabular-nums text-ink">{p.display}</span>
                    </span>
                    <span className="inline-flex h-8 items-center rounded-[4px] border border-line-strong px-3 text-sm font-medium text-ink transition-colors duration-150 group-hover:border-navy-900 group-hover:bg-navy-900 group-hover:text-white">
                      Call
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <CardTitle icon="chat">WhatsApp</CardTitle>
              <p className="mt-3 text-ink-2">
                Message {site.whatsapp.display}. A short note is pre-filled for you to edit before sending.
              </p>
              <Button href={venueWhatsappHref()} external variant="outline" icon="chat" className="mt-5 w-full sm:w-auto">
                Open WhatsApp
              </Button>
            </div>
          </div>

          {/* Address and map */}
          <div className="rounded-[8px] border border-line bg-white p-6 sm:p-8 lg:col-span-7" data-reveal>
            <CardTitle icon="pin">Visit</CardTitle>
            <address className="mt-4 not-italic leading-relaxed text-ink-2">
              {site.name}
              <br />
              {site.address.street}
              <br />
              {site.address.district}, {site.address.province}, {site.address.country}
            </address>
            <div className="mt-6">
              <MapEmbed />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <a
                href={directionsHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex items-center gap-1.5 py-1 font-medium text-navy-900"
              >
                Get directions <Icon name="arrowUpRight" size={15} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                href={site.links.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex items-center gap-1.5 py-1 font-medium text-navy-900"
              >
                Open in Google Maps <Icon name="arrowUpRight" size={15} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>

            <div className="mt-7 border-t border-line pt-6">
              <h3 className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Follow</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button href={site.links.facebook} external variant="outline" size="md" icon="facebook">
                  Facebook
                </Button>
                <Button href={site.links.instagram} external variant="outline" size="md" icon="instagram">
                  Instagram
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Before you call */}
      <section aria-labelledby="ready-title">
        <div className="container-page grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:py-28">
          <div className="lg:col-span-6" data-reveal>
            <Badge>Before you call</Badge>
            <h2 id="ready-title" className="mt-6 text-display text-ink">
              Helpful to have ready
            </h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {checklist.map((item, i) => (
                <li key={item} className="flex items-baseline gap-4 py-3.5 text-[1.0625rem] text-ink">
                  <span className="w-5 shrink-0 text-sm font-medium tabular-nums text-green-600">{i + 1}</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8" data-reveal>
            <PhotoButton index={galleryIndex.stageThrones} className="arch mx-auto aspect-[1448/1365] max-w-md bg-surface-2">
              <Photo photo={photos.stageThrones} sizes="(min-width: 1024px) 460px, 90vw" focus="50% 55%" />
            </PhotoButton>
          </div>
        </div>
      </section>
    </>
  );
}
