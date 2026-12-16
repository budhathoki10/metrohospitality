import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ContactActions } from "@/components/ui/ContactActions";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { PhotoButton } from "@/components/ui/PhotoButton";
import { galleryIndex, photos } from "@/content/photos";
import { site } from "@/content/site";
import { ACTION_BAR_SENTINEL_ID } from "@/lib/constants";

/**
 * "The Arch": the courtyard's floral arch photographed at dusk, framed in
 * Metro's signature arch. No load animation: the photo is the LCP element.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title">
      <div className="container-page grid items-center gap-9 pb-16 pt-6 sm:pt-10 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-14">
        <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
          <div className="hero-zoom mx-auto w-[min(100%,calc(58svh*0.8))] sm:w-[min(100%,calc(60svh*0.8))] lg:w-full">
            <PhotoButton index={galleryIndex.heroArch} className="arch aspect-[4/5] bg-surface-2 lg:aspect-[956/1130]">
              <Photo
                photo={photos.heroArch}
                preload
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1440px) 520px, (min-width: 1024px) 38vw, (min-width: 640px) 60svh, 90vw"
                focus="52% 50%"
              />
            </PhotoButton>
          </div>
          <p className="mt-4 hidden text-center text-sm text-ink-3 lg:block">The courtyard walkway at dusk</p>
        </div>

        <div className="order-2 lg:order-1 lg:col-span-7 lg:pr-4">
          <Badge>
            {site.address.locality}, {site.address.city}
          </Badge>
          <h1 id="hero-title" className="mt-6 max-w-[14ch] text-hero text-ink">
            Your celebration, from the gate <span className="text-ink-3">to the stage.</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lead text-ink-2">
            {site.name} brings a banquet hall, restaurant, residency, coffee shop and children&apos;s park together
            at one address in Tulsipur, Dang.
          </p>

          <div id={ACTION_BAR_SENTINEL_ID} className="mt-8 sm:mt-10">
            <ContactActions
              className="grid grid-cols-2 sm:flex"
              items={[
                { action: "call", variant: "primary", label: "Call us" },
                { action: "whatsapp", variant: "outline", label: "WhatsApp" },
              ]}
            />
            <Link href="#venue" className="link-underline mt-5 inline-flex items-center gap-2 py-1 font-medium text-navy-900">
              See the venue
              <Icon name="arrowRight" size={16} className="rotate-90" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
