import Link from "next/link";
import { MetroDurbarArt } from "@/components/illustrations/MetroDurbarArt";
import { Badge } from "@/components/ui/Badge";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { site } from "@/content/site";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";
import { HeroStage, type HeroLabel } from "./HeroStage";

const LABELS: HeroLabel[] = [
  { key: "durbar", text: "Metro Durbar" },
  { key: "banquet", text: "Metro Banquet" },
  { key: "lawn", text: "Lawn & mandap" },
  { key: "coffee", text: "Coffee shop" },
  { key: "park", text: "Children's park" },
];

const kicker = "text-sm font-semibold uppercase tracking-[0.08em] text-green-600";

/**
 * "Over the grounds": a 3D illustrated model of Metro that the camera flies
 * across as the visitor scrolls, from a midday overview, over the grounds
 * with each place labelled, down to the gate at golden hour.
 *
 * Three copy beats sit over the scene and cross-fade with scroll progress.
 * The H1 and the contact actions are server-rendered and visible at once,
 * so the 3D model (loaded when the page is idle) never delays them.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="hero -mt-16 lg:-mt-[4.5rem]"
      data-beat="0"
      data-mode="poster"
    >
      <HeroStage poster={<MetroDurbarArt className="hero-poster-art" />} labels={LABELS}>
        <div className="container-page flex h-full flex-col justify-end pb-6 pt-24 sm:pb-10 lg:justify-center lg:pb-0 lg:pt-[4.5rem]">
          <div className="hero-copy max-w-[34rem]">
            <div className="grid">
              <div className="hero-beat" data-i="0">
                <Badge>
                  {site.address.locality}, {site.address.city}-9 · {site.address.district}
                </Badge>
                <h1 id="hero-title" className="mt-5 text-hero text-ink">
                  Weddings, pasni and bratabandha in Tulsipur.
                </h1>
                <p className="mt-4 text-lead text-ink-2 sm:mt-5">
                  {site.name} has a banquet hall and lawn, a restaurant, residency rooms, a coffee shop and a
                  children&apos;s park, all on one site in Doghare.
                </p>
              </div>

              <div className="hero-beat" data-i="1">
                <p className={kicker}>The grounds</p>
                <h2 className="mt-3 text-display text-ink">Park once. Everything else is a short walk.</h2>
                <p className="mt-4 text-lead text-ink-2">
                  The ceremony on the lawn, the meal from the kitchen, a coffee afterwards, and rooms for relatives
                  coming from far away.
                </p>
                <p className="mt-3 text-sm text-ink-3">Illustrated map, not to scale.</p>
              </div>

              <div className="hero-beat" data-i="2">
                <p className={kicker}>At the gate</p>
                <h2 className="mt-3 text-display text-ink">The red carpet is ready for your guests.</h2>
                <p className="mt-4 text-lead text-ink-2">
                  Visit first: see the hall, taste the food and meet the team at reception before you choose a date.
                </p>
              </div>
            </div>

            <div id={ACTION_BAR_SENTINEL_ID} className="mt-6 sm:mt-8">
              <ContactActions
                className="grid grid-cols-2 sm:flex"
                items={[
                  { action: "call", variant: "primary", label: "Call us" },
                  { action: "whatsapp", variant: "outline", label: "WhatsApp" },
                ]}
              />
              <div className="mt-4 flex items-center gap-5">
                <Link href="#occasions" className="link-underline inline-flex items-center gap-2 py-1 text-[0.9375rem] font-medium text-navy-900">
                  Skip to occasions
                  <Icon name="arrowRight" size={16} className="rotate-90" />
                </Link>
                <span aria-hidden="true" className="hero-ticks hidden sm:flex">
                  <span data-t="0" />
                  <span data-t="1" />
                  <span data-t="2" />
                </span>
              </div>
            </div>
          </div>
        </div>

      </HeroStage>
    </section>
  );
}
