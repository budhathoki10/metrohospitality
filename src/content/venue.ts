/**
 * The walk through Metro Hospitality, told as four chapters, from the gate
 * to the stage and on into the evening. Every fact is verified (see
 * src/content/site.ts for sources); captions only describe what the
 * photographs show.
 */
import { galleryIndex, photos, type Photo } from "./photos";

export interface Chapter {
  id: string;
  /** Short chapter name, used in the chapter index. */
  name: string;
  title: string;
  text: string;
  facts: string[];
  photo: Photo;
  /** CSS object-position for the frame's crop. */
  focus: string;
  /** Index into the lightbox gallery. */
  gallery: number;
  /** "night" turns the whole section dark while this chapter is active. */
  tone: "day" | "night";
}

export const chapters: Chapter[] = [
  {
    id: "arrive",
    name: "Arrive",
    title: "Guests arrive under the Metro Banquet sign.",
    text: "The banquet entrance opens off the courtyard in Doghare, Tulsipur, dressed here with flowers and drapes for a function.",
    facts: ["Spacious parking", "Morning, evening or whole-day functions"],
    photo: photos.entrance,
    focus: "50% 30%",
    gallery: galleryIndex.entrance,
    tone: "day",
  },
  {
    id: "gather",
    name: "Gather",
    title: "One main hall, arranged for your guest count.",
    text: "An arched, timber-ribbed ceiling and daylight from tall windows. Capacity is flexible, so tell the team how many guests you expect.",
    facts: ["One main hall", "Catering service", "Wi-Fi"],
    photo: photos.hallWide,
    focus: "45% 55%",
    gallery: galleryIndex.hall,
    tone: "day",
  },
  {
    id: "celebrate",
    name: "Celebrate",
    title: "A stage for the moment everyone came for.",
    text: "For the couple, the birthday child or the guest of honour, framed by a softly lit curved ceiling.",
    facts: ["Weddings and receptions", "Pasni and bratabandha", "Birthdays and anniversaries"],
    photo: photos.stageThrones,
    focus: "50% 55%",
    gallery: galleryIndex.stageThrones,
    tone: "day",
  },
  {
    id: "after-dark",
    name: "After dark",
    title: "When the lights come on, the evening carries on.",
    text: "The restaurant and coffee shop share the same address as the banquet hall. Guests who travel in can stay in the residency rooms, and the youngest have a children's park of their own.",
    facts: ["Restaurant and coffee shop", "Residency rooms", "Children's park"],
    photo: photos.afterDark,
    focus: "62% 55%",
    gallery: galleryIndex.afterDark,
    tone: "night",
  },
];
