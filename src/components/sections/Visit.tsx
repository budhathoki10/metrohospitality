import { Badge } from "@/components/ui/Badge";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { galleryIndex, photos } from "@/content/photos";
import { site } from "@/content/site";
import { directionsHref, telHref, venueWhatsappHref } from "@/lib/contact";

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-5 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
      <dt className="text-sm text-white/70">{term}</dt>
      <dd className="text-white">{children}</dd>
    </div>
  );
}

const linkClass = "link-underline tabular-nums text-white hover:text-white";

/**
 * The single contact section at the end of the home page: an invitation on
 * the left and a plain directory of every way to reach the venue on the right.
 */
export function Visit() {
  const landline = site.phones.filter((p) => p.kind === "landline");
  // The WhatsApp number has its own row, so it is not repeated under Mobile.
  const mobiles = site.phones.filter((p) => p.kind === "mobile" && p.digits !== site.whatsapp.digits);

  return (
    <section id="visit" aria-labelledby="visit-title" className="p-2.5 sm:p-4 lg:p-5">
      <div className="on-dark rounded-[14px] bg-navy-900 text-white sm:rounded-[20px]">
        <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
          <div className="lg:col-span-5" data-reveal>
            <Badge tone="light">Visit & contact</Badge>
            <h2 id="visit-title" className="mt-6 text-display text-white">
              Come and see Metro for yourself.
            </h2>
            <p className="mt-5 max-w-md text-lead text-white/75">
              There is no online booking. Call or message the team about dates, menus and rates, then visit the hall in
              person.
            </p>
            <ContactActions
              className="mt-9 grid max-w-sm grid-cols-2 sm:flex sm:max-w-none"
              items={[
                { action: "call", variant: "light", label: "Call us" },
                { action: "whatsapp", variant: "outline-light", label: "WhatsApp" },
              ]}
            />
            <figure className="mt-12 max-w-sm">
              <PhotoButton index={galleryIndex.durbarFacade} className="aspect-[16/10] rounded-[10px] bg-navy-800">
                <Photo photo={photos.durbarFacade} focus="50% 60%" sizes="(min-width: 640px) 384px, 90vw" />
              </PhotoButton>
              <figcaption className="mt-3 text-sm text-white/70">
                Look for the cream two-storey building with the <span className="text-white">Metro Durbar</span> sign.
              </figcaption>
            </figure>
          </div>

          <dl className="divide-y divide-white/15 border-y border-white/15 lg:col-span-6 lg:col-start-7" data-reveal>
            <Row term="Address">
              {site.address.street}, {site.address.district}, {site.address.country}
              <a
                href={directionsHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-1.5 flex w-fit items-center gap-1.5 py-1 text-sm font-medium text-white"
              >
                Get directions <Icon name="arrowUpRight" size={14} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Row>
            <Row term="Reception">
              {landline.map((p) => (
                <a key={p.digits} href={telHref(p.digits)} className={linkClass}>
                  {p.display}
                </a>
              ))}
            </Row>
            <Row term="Mobile">
              <span className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {mobiles.map((p) => (
                  <a key={p.digits} href={telHref(p.digits)} className={`${linkClass} w-fit`}>
                    {p.display}
                  </a>
                ))}
              </span>
            </Row>
            <Row term="WhatsApp">
              <a href={venueWhatsappHref()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {site.whatsapp.display}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Row>
            <Row term="Follow">
              <span className="flex gap-5">
                <a href={site.links.facebook} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Facebook<span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a href={site.links.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Instagram<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </span>
            </Row>
          </dl>
        </div>
      </div>
    </section>
  );
}
