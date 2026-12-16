import { site } from "@/content/site";
import { gallery } from "@/content/photos";

/**
 * Canonical site URL. Set NEXT_PUBLIC_SITE_URL once the client's domain is
 * known. On Vercel the production URL is used automatically.
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3100");
}

export const seo = {
  title: "Metro Hospitality, Tulsipur | Banquet Hall, Restaurant & Rooms in Dang",
  description:
    "Metro Hospitality in Doghare, Tulsipur-9, Dang: a banquet hall, restaurant, residency, coffee shop and children's park at one address. Call or WhatsApp the team about your wedding, pasni, bratabandha or event.",
};

/**
 * schema.org EventVenue with verified fields only (no ratings, prices,
 * capacity or hours, which are not publicly confirmed).
 */
export function venueJsonLd() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    "@id": new URL("/#venue-org", url).toString(),
    name: site.name,
    alternateName: site.alsoKnownAs,
    description: seo.description,
    url: url.toString(),
    image: gallery.map((p) => new URL(p.src.src, url).toString()),
    telephone: site.phones.map((p) => `+${site.countryCode}${p.digits.replace(/^0+/, "")}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.province,
      addressCountry: site.address.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.latitude,
      longitude: site.geo.longitude,
    },
    hasMap: site.links.googleMaps,
    sameAs: [site.links.facebook, site.links.instagram],
    amenityFeature: site.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  };
}

/** Serialise JSON-LD safely for a <script> tag (escapes "<"). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
