import Link from "next/link";
import { mainNav } from "@/content/navigation";
import { primaryPhone, site } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { telHref } from "@/lib/contact";

/** A quiet charcoal sign-off: who, where, how to reach, and the way back up. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-charcoal-deep text-ivory">
      <div className="container-page pb-28 pt-16 lg:pb-12 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo onDark />
            <p className="mt-6 max-w-sm font-serif text-[1.65rem] leading-[1.2] text-ivory">
              Banquet, lounge, rooms and a children&apos;s park, at one address in Doghare, Tulsipur.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p className="eyebrow">Explore</p>
            <ul className="mt-5 space-y-1">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-10 items-center text-mist transition-colors hover:text-ivory">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="eyebrow">Find us</p>
            <address className="mt-5 not-italic leading-relaxed text-mist">
              {site.address.street}
              <br />
              {site.address.district}, {site.address.province}
            </address>
            <a
              href={telHref(primaryPhone.digits)}
              className="mt-4 inline-flex min-h-10 items-center gap-2 text-ivory tabular-nums transition-colors hover:text-gold-light"
            >
              <Icon name="phone" size={16} />
              {primaryPhone.display}
            </a>
            <div className="mt-5 flex gap-2">
              <a
                href={site.links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-11 items-center justify-center rounded-[2px] border border-ivory/20 text-mist transition-colors duration-200 hover:border-ivory/60 hover:text-ivory"
              >
                <Icon name="facebook" size={18} title="Metro Hospitality on Facebook (opens in a new tab)" />
              </a>
              <a
                href={site.links.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-11 items-center justify-center rounded-[2px] border border-ivory/20 text-mist transition-colors duration-200 hover:border-ivory/60 hover:text-ivory"
              >
                <Icon name="instagram" size={18} title="Metro Hospitality on Instagram (opens in a new tab)" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-small text-mist sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {site.name}. All rights reserved.
          </p>
          <a href="#main" className="inline-flex min-h-10 items-center gap-2 transition-colors hover:text-ivory">
            Back to top
            <Icon name="arrowRight" size={15} className="-rotate-90" />
          </a>
        </div>
      </div>
    </footer>
  );
}
