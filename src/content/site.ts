/**
 * Single source of truth for Metro Hospitality's business information.
 *
 * Every fact carries a `source` note. Only verified, publicly listed facts
 * belong here. To update a phone number, address or link, edit this file
 * only; every page and component reads from it.
 *
 * Sources (checked 25 Nov 2026):
 *  - IG   Instagram profile  instagram.com/metrohospitality12 (bio)
 *  - FB   Facebook page      facebook.com/metrohospitalitydang (search snippet; page blocks automated access)
 *  - BB   Bihebazaar listing bihebazaar.com/metro-banquet
 *  - SJ   Sojhai listing     sojhai.com/banquets/metro-hospitality
 *  - GM   Google Maps pin    maps.app.goo.gl/A8cwPTSXuBBgMxwf9 (supplied by the client)
 *  - LC   Logo card sent by the client (Dec 2026): "Ph. 9857860011/9857860012"
 */

export type PhoneKind = "landline" | "mobile";

export interface PhoneNumber {
  /** Human label shown in the call list. */
  label: string;
  /** Local display format. */
  display: string;
  /** Digits only, without country code. */
  digits: string;
  kind: PhoneKind;
  source: string;
}

export const site = {
  name: "Metro Hospitality",
  shortName: "Metro",
  /** Signage on the building reads "METRO BANQUET" (photo) and BB lists "Metro Banquet". */
  alsoKnownAs: ["Metro Banquet", "Metro Durbar", "Metro Hospitality Dang"],
  /** IG bio: "Metro Restaurant, Residency, Banquet, Coffeeshop & Children Park". */
  services: ["Banquet hall", "Restaurant", "Residency", "Coffee shop", "Children's park"],

  address: {
    locality: "Doghare",
    street: "Tulsipur-9, Doghare",
    city: "Tulsipur",
    district: "Dang",
    province: "Lumbini Province",
    country: "Nepal",
    countryCode: "NP",
    oneLine: "Doghare, Tulsipur-9, Dang, Nepal",
    source: "IG, BB, SJ",
  },

  /** GM pin. Note: Sojhai's own map pin is wrong (points to Kathmandu). */
  geo: { latitude: 28.1333106, longitude: 82.2871171, source: "GM" },

  /** The country calling code used to build tel: and WhatsApp links. */
  countryCode: "977",

  phones: [
    { label: "Reception (landline)", display: "082-416155", digits: "82416155", kind: "landline", source: "FB, BB" },
    { label: "Mobile", display: "985-7860011", digits: "9857860011", kind: "mobile", source: "FB, LC" },
    { label: "Mobile", display: "985-7860012", digits: "9857860012", kind: "mobile", source: "FB, LC" },
    { label: "Mobile", display: "985-7860013", digits: "9857860013", kind: "mobile", source: "FB" },
    { label: "Mobile", display: "986-8282249", digits: "9868282249", kind: "mobile", source: "FB, BB" },
    { label: "Mobile & WhatsApp", display: "984-3084204", digits: "9843084204", kind: "mobile", source: "BB" },
  ] satisfies PhoneNumber[],

  /**
   * WhatsApp number. 9843084204 is the only number tagged "WhatsApp" in the
   * public listings (BB). NEEDS CLIENT CONFIRMATION before launch.
   */
  whatsapp: { digits: "9843084204", display: "984-3084204", confirmed: false },

  /** Primary number for single "Call" buttons. */
  primaryPhoneIndex: 0,

  links: {
    facebook: "https://www.facebook.com/metrohospitalitydang",
    instagram: "https://www.instagram.com/metrohospitality12/",
    googleMaps: "https://maps.app.goo.gl/A8cwPTSXuBBgMxwf9",
  },

  /** SJ: "1 Main Hall", capacity "Flexible" (no number published). */
  halls: 1,
  /** SJ: "Morning, Evening, Whole Day". */
  shifts: ["Morning", "Evening", "Whole day"],
  /** SJ: "Catering Service", "Parking Space", "Wi-Fi"; BB: "parking facility with huge space". */
  amenities: ["Catering service", "Spacious parking", "Wi-Fi"],

  /**
   * Not publicly available. Do NOT invent. Fill in once the client confirms.
   * Components hide anything left null.
   */
  pending: {
    email: null as string | null,
    openingHours: null as string | null,
    hallCapacity: null as string | null,
  },
} as const;

export const primaryPhone = site.phones[site.primaryPhoneIndex]!;

/** The number that also takes WhatsApp messages (may equal the primary). */
export const whatsappPhone = site.phones.find((p) => p.digits === site.whatsapp.digits);

/** Reception first, then the WhatsApp line: the two numbers to lead with. */
export const leadPhones = [primaryPhone, ...(whatsappPhone && whatsappPhone !== primaryPhone ? [whatsappPhone] : [])];

/** Every other genuine number, shown as a secondary group. */
export const otherPhones = site.phones.filter((p) => !leadPhones.includes(p));
