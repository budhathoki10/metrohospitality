/**
 * Occasion types listed for the venue on Sojhai (sojhai.com/banquets/metro-hospitality):
 * "Wedding, Birthday Party, Corporate Event, Conference & Seminar, Reception,
 *  Anniversary, Exhibition & Expo, Pasni, Bratabandha, Social Gathering & Party".
 * Ordered here from family ceremonies to organisational events.
 */
export interface Occasion {
  name: string;
  /** Short gloss, mainly for visitors unfamiliar with Nepali ceremonies. */
  note?: string;
  group: "family" | "organisation";
}

export const occasions: Occasion[] = [
  { name: "Wedding", group: "family" },
  { name: "Reception", group: "family" },
  { name: "Pasni", note: "Rice-feeding ceremony", group: "family" },
  { name: "Bratabandha", note: "Sacred thread ceremony", group: "family" },
  { name: "Birthday party", group: "family" },
  { name: "Anniversary", group: "family" },
  { name: "Social gathering", group: "family" },
  { name: "Corporate event", group: "organisation" },
  { name: "Conference & seminar", group: "organisation" },
  { name: "Exhibition & expo", group: "organisation" },
];
