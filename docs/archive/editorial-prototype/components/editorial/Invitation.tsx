import Link from "next/link";
import { site, primaryPhone } from "@/content/site";
import { directionsHref, telHref, venueWhatsappHref } from "@/lib/contact";

export function Invitation() {
  return (
    <section className="invitation" id="visit">
      <div className="editorial-shell invitation-grid">
        <div>
          <p className="eyebrow">Your invitation</p>
          <h2>
            Some places are
            <br />
            best experienced
            <br />
            <em>in person.</em>
          </h2>
        </div>
        <div className="invitation-copy">
          <p>
            Come and discover the spaces, atmosphere and hospitality that could
            become part of your next celebration.
          </p>
          <Link className="editorial-button" href="/contact">
            Arrange a Visit <span aria-hidden="true">↗</span>
          </Link>
          <a className="text-link" href={telHref(primaryPhone.digits)}>
            Talk to our team · {primaryPhone.display} ↗
          </a>
          <address>{site.address.oneLine}</address>
          <div className="text-actions">
            <a
              className="text-link"
              href={venueWhatsappHref("venue visit")}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp ↗
            </a>
            <a
              className="text-link"
              href={directionsHref()}
              target="_blank"
              rel="noreferrer"
            >
              Get directions ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
