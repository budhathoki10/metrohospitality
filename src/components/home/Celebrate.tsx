import { eventFacts, occasionGroups, stageSequence } from "@/content/home";
import { photos } from "@/content/photos";
import { ContactActions } from "@/components/ui/ContactActions";
import { Eyebrow, Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { StageSequence } from "./StageSequence";

/**
 * 04 · Celebrate. The banquet entrance dressed for a function beside the
 * occasions in plain type; then the stage sequence (a dark, pinned frame);
 * then one short band that says how to ask for a date. Three different
 * compositions inside one chapter, and only one of them pins.
 */
export function Celebrate() {
  return (
    <section id="celebrate" aria-labelledby="celebrate-title" className="bg-paper">
      <div className="container-page grid gap-12 pb-20 pt-20 sm:pt-24 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-28">
        <div className="lg:order-2 lg:col-span-6 lg:col-start-7">
          <div className="lg:sticky lg:top-28">
          <PhotoButton id="banquetEntrance" className="frame aspect-[3/2]">
            <div data-arch className="absolute inset-0">
              <Photo photo={photos.banquetEntrance} sizes="(min-width: 1024px) 46vw, 92vw" decorative />
            </div>
          </PhotoButton>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-small text-ink-2" data-rise>
            {eventFacts.map((fact) => (
              <li key={fact} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
                {fact}
              </li>
            ))}
          </ul>
          </div>
        </div>

        <div className="lg:order-1 lg:col-span-5">
          <Eyebrow>Celebrate</Eyebrow>
          <Lines id="celebrate-title" className="mt-6 text-display text-ink" lines={["Celebrate", "beautifully."]} />
          <p className="mt-7 max-w-[33rem] text-lead text-ink-2" data-rise>
            From a pasni for the newest member of the family to a wedding for the whole town, the hall, the stage and the entrance
            are dressed for the day you have in mind.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {occasionGroups.map((group) => (
              <div key={group.title} data-rise>
                <h3 className="border-b border-line pb-3 font-sans text-eyebrow font-semibold uppercase tracking-[0.14em] text-gold-ink">
                  {group.title}
                </h3>
                <ul className="mt-1">
                  {group.items.map((item) => (
                    <li key={item} className="border-b border-line/70 py-2.5 text-body text-ink">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <StageSequence steps={stageSequence} />

      <div className="container-page py-16 sm:py-20 lg:py-24">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <Lines as="h3" className="font-serif text-h2 text-ink" lines={["Have a date", "in mind?"]} />
            <p className="mt-5 max-w-[32rem] text-body text-ink-2" data-rise>
              Metro doesn&apos;t take bookings online. Call or message the team to check the date, choose a morning, evening or
              whole-day function, and talk through menus and arrangements.
            </p>
          </div>
          <ContactActions
            className="lg:col-span-5 lg:col-start-8 lg:justify-end"
            items={[
              { action: "call", variant: "primary", label: "Call the venue" },
              { action: "whatsapp", variant: "outline", label: "Ask on WhatsApp", occasion: "celebration" },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
