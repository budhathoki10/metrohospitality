/**
 * Builders for every contact action on the site (call, WhatsApp, directions).
 *
 * All calls to action go through these functions so that a future online
 * booking flow can be added as one more action type without touching the
 * presentation components.
 */
import { site } from "@/content/site";

/** Strip everything except digits. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Build an international tel: URI. Nepali local numbers drop the trunk "0"
 * (082-416155 -> +977 82416155).
 */
export function telHref(localNumber: string, countryCode: string = site.countryCode): string {
  const digits = digitsOnly(localNumber).replace(/^0+/, "");
  if (!digits) throw new Error("telHref: phone number has no digits");
  return `tel:+${countryCode}${digits}`;
}

/** wa.me link with an optional pre-filled message (a question, never a booking). */
export function whatsappHref(
  localNumber: string,
  message?: string,
  countryCode: string = site.countryCode,
): string {
  const digits = digitsOnly(localNumber).replace(/^0+/, "");
  if (!digits) throw new Error("whatsappHref: phone number has no digits");
  const base = `https://wa.me/${countryCode}${digits}`;
  return message?.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}

/** Google Maps turn-by-turn directions to the venue pin. */
export function directionsHref(lat: number = site.geo.latitude, lng: number = site.geo.longitude): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/** Keyless Google Maps embed URL for the click-to-load map. */
export function mapEmbedSrc(lat: number = site.geo.latitude, lng: number = site.geo.longitude, zoom = 16): string {
  return `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
}

/** Friendly, honest WhatsApp opener for a general question or a specific occasion. */
export function enquiryMessage(occasion?: string): string {
  return occasion
    ? `Namaste! I'd like to ask about holding a ${occasion.toLowerCase()} at ${site.name}.`
    : `Namaste! I have a question about ${site.name}.`;
}

/** WhatsApp opener asking about one part of the venue, e.g. "the residency rooms". */
export function topicMessage(topic: string): string {
  return `Namaste! I'd like to ask about ${topic.trim()} at ${site.name}.`;
}

/** The venue's WhatsApp link asking about one part of the venue. */
export function venueWhatsappTopicHref(topic: string): string {
  return whatsappHref(site.whatsapp.digits, topicMessage(topic));
}

/** The venue's WhatsApp link with a pre-filled message. */
export function venueWhatsappHref(occasion?: string): string {
  return whatsappHref(site.whatsapp.digits, enquiryMessage(occasion));
}
