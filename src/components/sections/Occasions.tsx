import { Badge } from "@/components/ui/Badge";
import { ContactAction } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { occasions, type Occasion } from "@/content/occasions";
import { galleryIndex, photos } from "@/content/photos";
import { venueWhatsappHref } from "@/lib/contact";

const groups: { key: Occasion["group"]; title: string }[] = [
  { key: "family", title: "Family ceremonies" },
  { key: "organisation", title: "Organisations & events" },
];

/**
 * The ten occasions listed for the venue (Sojhai), grouped so they are easy
 * to scan. Each row asks the team about that occasion on WhatsApp.
 * Desktop pairs the list with the stage photo in the signature arch.
 */
export function Occasions() {
  return (
    <section id="occasions" aria-labelledby="occasions-title" className="container-page py-20 sm:py-24 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div data-reveal>
            <Badge>Occasions</Badge>
            <h2 id="occasions-title" className="mt-6 max-w-[16ch] text-display text-ink">
              Weddings, family ceremonies and events
            </h2>
            <p className="mt-5 max-w-md text-lead text-ink-2">
              Choose an occasion to ask the team about it on WhatsApp. Dates, menus and rates are shared directly.
            </p>
          </div>

          <div className="mt-12 hidden max-w-[22rem] lg:block" data-reveal>
            <PhotoButton index={galleryIndex.stageSofa} className="arch aspect-[1020/1365] bg-surface-2">
              <Photo photo={photos.stageSofa} sizes="352px" focus="50% 55%" />
            </PhotoButton>
            <p className="mt-4 text-sm text-ink-3">A stage set for a function at Metro</p>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
          {groups.map((g) => {
            const items = occasions.filter((o) => o.group === g.key);
            return (
              <div key={g.key} className="mb-10 last:mb-0" data-reveal>
                <h3 className="flex items-baseline justify-between text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                  {g.title}
                  <span className="font-medium tabular-nums tracking-normal">{String(items.length).padStart(2, "0")}</span>
                </h3>
                <ul className="mt-3 border-t border-line-strong">
                  {items.map((o) => (
                    <li key={o.name} className="border-b border-line">
                      <a
                        href={venueWhatsappHref(o.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-occasion={o.name}
                        className="group flex min-h-16 items-center justify-between gap-6 py-3.5"
                      >
                        <span>
                          <span className="block text-lg font-medium tracking-[-0.01em] text-ink transition-colors duration-150 group-hover:text-navy-900">
                            {o.name}
                          </span>
                          {o.note ? <span className="mt-0.5 block text-sm text-ink-3">{o.note}</span> : null}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-sm font-medium text-ink-3 transition-colors duration-150 group-hover:text-navy-900">
                          <span aria-hidden="true" className="hidden opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline">
                            Ask on WhatsApp
                          </span>
                          <Icon name="arrowUpRight" size={18} />
                        </span>
                        <span className="sr-only">: ask on WhatsApp (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="text-ink-2">Prefer to talk it through?</p>
            <ContactAction item={{ action: "call", variant: "outline", label: "Call the venue" }} size="md" />
          </div>
        </div>
      </div>
    </section>
  );
}
