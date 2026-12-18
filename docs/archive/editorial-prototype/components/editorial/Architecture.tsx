import Link from "next/link";
import { photos } from "@/content/photos";
import { Media } from "./Media";

export function Architecture() {
  return (
    <section className="architecture-section editorial-shell">
      <div className="architecture-heading">
        <div>
          <p className="eyebrow">The architecture</p>
          <h2>
            A room with
            <br />
            <em>a sense of occasion.</em>
          </h2>
        </div>
        <p>
          Timber ribs trace the curve of the ceiling. Tall windows bring
          daylight into the main hall. At its heart, a stage for the people you
          have come to celebrate.
        </p>
      </div>
      <figure className="architecture-composition">
          <Media photo={photos.hallWide} className="hall-photo" sizes="100vw" />
        <figcaption>
          <span>The main banquet hall · Metro Hospitality</span>
          <Link className="text-link" href="/venue">
            Explore the space ↗
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
