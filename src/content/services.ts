/**
 * The five parts of Metro Hospitality named in the venue's Instagram bio:
 * "Metro Restaurant, Residency, Banquet, Coffeeshop & Children Park".
 *
 * Copy describes only what the photographs show or the listings state.
 * Nothing here quotes a price, a capacity or opening hours (not public yet).
 */
import { galleryIndex, photos, type Photo } from "./photos";

export type ServiceArt = "banquet" | "restaurant" | "residency" | "coffee" | "park";

export interface Service {
  id: string;
  /** Short name used in the 3D map labels and headings. */
  name: string;
  title: string;
  text: string;
  /** Pre-filled WhatsApp question topic, e.g. "the residency rooms". */
  askAbout: string;
  /** Visible link label. */
  askLabel: string;
  art: ServiceArt;
  /** The children's park has no photograph yet, so it is shown as an illustration. */
  photo: (Photo & { gallery: number; focus: string }) | null;
}

export const services: Service[] = [
  {
    id: "banquet",
    name: "Banquet",
    title: "A hall and a lawn for the big day",
    text: "Seat your guests in the main hall, and use the lawn outside for the mandap, the red carpet and photos. Book a morning, evening or whole-day function.",
    askAbout: "the banquet hall and lawn",
    askLabel: "Ask about a date on WhatsApp",
    art: "banquet",
    photo: { ...photos.banquetLawn, gallery: galleryIndex.banquetLawn, focus: "60% 55%" },
  },
  {
    id: "restaurant",
    name: "Restaurant",
    title: "One kitchen for daily meals and wedding feasts",
    text: "The same kitchen cooks for restaurant guests and caters for functions at the hall.",
    askAbout: "the restaurant and catering menus",
    askLabel: "Ask about menus on WhatsApp",
    art: "restaurant",
    photo: { ...photos.kitchenPlates, gallery: galleryIndex.kitchenPlates, focus: "50% 60%" },
  },
  {
    id: "residency",
    name: "Residency",
    title: "Rooms for relatives coming from far away",
    text: "Guests from out of town can stay a few steps from the hall, in clean, bright rooms with fresh linen.",
    askAbout: "the residency rooms",
    askLabel: "Ask about rooms on WhatsApp",
    art: "residency",
    photo: { ...photos.roomTwin, gallery: galleryIndex.roomTwin, focus: "50% 45%" },
  },
  {
    id: "coffee",
    name: "Coffee shop",
    title: "Fresh coffee on site",
    text: "Coffee made on an espresso machine, served by the coffee shop team. Stop in when you come to see the hall.",
    askAbout: "the coffee shop",
    askLabel: "Ask the coffee shop on WhatsApp",
    art: "coffee",
    photo: { ...photos.baristas, gallery: galleryIndex.baristas, focus: "50% 40%" },
  },
  {
    id: "park",
    name: "Children's park",
    title: "A park for the children",
    text: "While the adults talk, children can play in their own park on the grounds.",
    askAbout: "the children's park",
    askLabel: "Ask about the park on WhatsApp",
    art: "park",
    photo: null,
  },
];
