import { photos } from "@/content/photos";
import { ContactActions } from "@/components/ui/ContactActions";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { venueWhatsappTopicHref } from "@/lib/contact";
import { Icon } from "@/components/ui/Icon";

function AskLink({ topic, children }: { topic: string; children: React.ReactNode }) {
  return (
    <a
      href={venueWhatsappTopicHref(topic)}
      target="_blank"
      rel="noopener noreferrer"
      className="group mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-ink"
    >
      <span className="link-quiet">{children}</span>
      <Icon name="arrowUpRight" size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
    </a>
  );
}

/**
 * 05 · Stay and dine. Three different compositions so the chapter reads like
 * a magazine spread rather than a row of cards:
 *   Stay: a landscape crop of the bed, photograph left, text right.
 *   Dine: the kitchen's plated food leads (it is the strongest food image),
 *         the lounge's own frontage beside it, text mirrored to the left.
 *   Coffee and the children's park: set in type. There are no photographs of
 *         either, and the lounge front is not borrowed to stand in for them.
 */
export function StayDine() {
  return (
    <section id="stay-dine" aria-labelledby="stay-title" className="bg-ivory py-20 sm:py-24 lg:py-28">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <Eyebrow>Stay, dine &amp; unwind</Eyebrow>
            <Lines id="stay-title" className="mt-5 max-w-[16ch] text-display text-ink" lines={["Stay the night, stay for dinner."]} />
          </div>
          <p className="max-w-[28rem] text-lead text-ink-2 lg:col-span-4 lg:col-start-9" data-rise>
            Guests who travel for a function can sleep, eat and take their coffee without leaving the grounds.
          </p>
        </div>

        {/* Stay */}
        <article className="mt-14 grid gap-8 sm:mt-16 md:grid-cols-12 md:items-center md:gap-8" aria-labelledby="stay-rooms">
          <PhotoButton id="roomTwin" className="frame aspect-[4/3] md:col-span-7">
            <div data-unveil className="absolute inset-0">
              <Photo photo={photos.roomTwin} sizes="(min-width: 768px) 56vw, 92vw" decorative />
            </div>
          </PhotoButton>
          <div className="md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
            <p className="eyebrow">Stay</p>
            <h3 id="stay-rooms" className="mt-4 font-serif text-h2 text-ink">
              Rooms a few steps from the hall
            </h3>
            <p className="mt-5 text-body text-ink-2">
              Bright residency rooms with fresh white linen, for relatives coming from far away and guests staying on after the
              celebration.
            </p>
            <AskLink topic="the residency rooms">Ask about rooms</AskLink>
          </div>
        </article>

        {/* Dine */}
        <article className="mt-20 grid gap-8 sm:mt-24 md:grid-cols-12 md:items-end md:gap-8" aria-labelledby="stay-dine-title">
          <div className="md:col-span-4 md:order-1">
            <p className="eyebrow">Dine</p>
            <h3 id="stay-dine-title" className="mt-4 font-serif text-h2 text-ink">
              Metro Lounge
            </h3>
            <p className="mt-5 text-body text-ink-2">
              Meals with family and friends at the lounge, and plated food from the Metro kitchen when you host a function at the
              hall.
            </p>
            <AskLink topic="the lounge and catering menus">Ask about menus</AskLink>
          </div>
          <PhotoButton id="kitchenPlates" className="frame aspect-[4/3] md:order-2 md:col-span-5">
            <div data-unveil className="absolute inset-0">
              <Photo photo={photos.kitchenPlates} sizes="(min-width: 768px) 40vw, 92vw" focus="50% 66%" decorative />
            </div>
          </PhotoButton>
          <PhotoButton id="loungeFacade" className="frame aspect-[4/3] md:order-3 md:col-span-3">
            <div data-unveil className="absolute inset-0" style={{ ["--delay" as string]: "200ms" }}>
              <Photo photo={photos.loungeFacade} sizes="(min-width: 768px) 24vw, 92vw" focus="50% 55%" decorative />
            </div>
          </PhotoButton>
        </article>

        {/* Coffee and the children's park, in type. */}
        <div className="mt-20 grid gap-10 border-t border-line pt-12 sm:mt-24 md:grid-cols-2 md:gap-16">
          <article aria-labelledby="stay-coffee">
            <p className="eyebrow">Coffee &amp; juice</p>
            <h3 id="stay-coffee" className="mt-4 font-serif text-h3 text-ink">
              Espresso and fresh juice at the counter
            </h3>
            <p className="mt-4 max-w-[28rem] text-body text-ink-2">Stop in for a coffee when you come to see the hall.</p>
          </article>
          <article aria-labelledby="stay-park">
            <p className="eyebrow">For the children</p>
            <h3 id="stay-park" className="mt-4 font-serif text-h3 text-ink">
              A children&apos;s park on the grounds
            </h3>
            <p className="mt-4 max-w-[28rem] text-body text-ink-2">
              While the adults talk, the youngest guests have a place of their own to play.
            </p>
            <ContactActions className="mt-5" size="md" items={[{ action: "contact", variant: "outline", label: "All contact details" }]} />
          </article>
        </div>
      </div>
    </section>
  );
}
