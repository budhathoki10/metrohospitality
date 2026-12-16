import Link from "next/link";
import { mainNav } from "@/content/navigation";
import { site } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";

/**
 * A quiet sign-off. Contact details live in one place on each page (the
 * Visit section on the home page, the Contact page itself), so the footer
 * does not repeat them.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-white">
      <div className="container-page pb-28 pt-12 lg:pb-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Logo />
            <p className="max-w-xs text-[0.9375rem] leading-relaxed text-ink-2">
              Banquet hall, restaurant, residency, coffee shop and children&apos;s park in Doghare, Tulsipur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-underline py-1 text-[0.9375rem] text-ink-2 hover:text-ink">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex gap-2">
              <a
                href={site.links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors duration-150 hover:border-line-strong hover:text-ink"
              >
                <Icon name="facebook" size={18} title="Metro Hospitality on Facebook (opens in a new tab)" />
              </a>
              <a
                href={site.links.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors duration-150 hover:border-line-strong hover:text-ink"
              >
                <Icon name="instagram" size={18} title="Metro Hospitality on Instagram (opens in a new tab)" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {site.name}. All rights reserved.
          </p>
          <p>{site.address.oneLine}</p>
        </div>
      </div>
    </footer>
  );
}
