/**
 * Copy for the home page chapters that is facts rather than prose.
 *
 * Sources (see src/content/site.ts for the full list):
 *  - The roadside sign (client photo, Dec 2026): "Hotel, Banquet, Lounge,
 *    Children Park, Coffee/Juice", "Tulsipur-9 Dang", "082-416155".
 *  - Instagram bio: "Metro Restaurant, Residency, Banquet, Coffeeshop & Children Park".
 *  - Sojhai listing: shifts, catering, parking, Wi-Fi, occasion types.
 * Nothing here states a capacity, price, package or opening hours.
 */
import type { PhotoId } from "./photos";

export const offerings = [
  { name: "Banquet", text: "The Metro Durbar and Metro Banquet buildings, with a lawn and a paved forecourt for ceremonies." },
  { name: "Hotel", text: "Residency rooms on the same site, for relatives and guests who travel in." },
  { name: "Lounge", text: "Metro Lounge, for meals with family and friends. Catering is available for functions." },
  { name: "Coffee & juice", text: "Espresso drinks and fresh juice from the counter." },
  { name: "Children's park", text: "A park on the grounds for the youngest guests." },
] as const;

/** Occasions listed for the venue on Sojhai, grouped for reading. */
export const occasionGroups = [
  {
    title: "Family ceremonies",
    items: ["Weddings", "Receptions", "Pasni, the rice-feeding ceremony", "Bratabandha, the sacred-thread ceremony", "Birthdays", "Anniversaries", "Social gatherings"],
  },
  {
    title: "Organisations",
    items: ["Corporate events", "Conferences and seminars", "Exhibitions and expos"],
  },
] as const;

export const eventFacts = ["Morning, evening or whole-day functions", "Catering service", "Parking", "Wi-Fi"] as const;

/** The stage sequence in the Celebrate chapter: one photograph per step. */
export const stageSequence: { id: PhotoId; title: string; text: string }[] = [
  {
    id: "stageSofa",
    title: "The stage, dressed for the occasion",
    text: "Drapes, swags and garlands are arranged around the couple's sofa, the birthday chair or the guest of honour.",
  },
  {
    id: "stageThrones",
    title: "A curved, lit ceiling",
    text: "Lights run along the curved ceiling over the stage, with room on either side for family to sit close.",
  },
  {
    id: "hallChairs",
    title: "Chairs set to your guest list",
    text: "Covered chairs in rows facing the stage. Tell the team how many guests you expect and they set the hall to suit.",
  },
  {
    id: "courtyardDusk",
    title: "Floral arches in the courtyard",
    text: "Arches and drapes line the way from the courtyard to the door.",
  },
];
