import { photos, type Photo } from "./photos";

export interface EditorialItem {
  slug: string;
  title: string;
  heading: string;
  text: string;
  detail: string;
  photo?: Photo;
  requiredPhoto?: string;
  questions: string[];
}

export const experiences: EditorialItem[] = [
  {
    slug: "banquet",
    title: "The Banquet",
    heading: "Room for your occasion.",
    text: "The main hall brings guests together beneath Metro’s arched, timber-ribbed ceiling. A decorated stage gives the gathering a natural centre.",
    detail:
      "Visit the hall to discuss a seating arrangement for your guest count. Morning, evening and whole-day functions are listed; confirm the dates and arrangements directly with the team.",
    photo: photos.hallWide,
    questions: [
      "How many guests will attend?",
      "What seating arrangement suits the occasion?",
      "Will you need catering and a stage setting?",
    ],
  },
  {
    slug: "restaurant",
    title: "The Restaurant",
    heading: "A table. A conversation. Time together.",
    text: "The restaurant is part of Metro’s five hospitality experiences, at the same Doghare address as the banquet.",
    detail:
      "For a family meal or a gathering around the table, ask the team about current menus, serving times and group dining arrangements. Menus and prices are available directly from Metro.",
    requiredPhoto: "Restaurant dining photograph",
    questions: [
      "What is on the current menu?",
      "When is the restaurant open?",
      "Can a table be arranged for our group?",
    ],
  },
  {
    slug: "residency",
    title: "The Residency",
    heading: "Let the journey end here.",
    text: "For guests travelling to Tulsipur, Metro’s residency brings accommodation into the same destination as the celebration.",
    detail:
      "Speak with the team about available room types, dates, rates and what is included. Confirm access requirements before arranging a stay.",
    requiredPhoto: "Residency room photograph",
    questions: [
      "Which room types are available?",
      "What are the check-in and check-out times?",
      "What facilities and access does each room offer?",
    ],
  },
  {
    slug: "coffee-shop",
    title: "The Coffee Shop",
    heading: "A quieter part of the day.",
    text: "A coffee shop is part of the Metro Hospitality destination. Make time for a conversation before the gathering, or a pause after it.",
    detail:
      "Ask Metro about the current drinks menu, opening times and seating. Plan a pause between your journey and the occasion, or meet for a conversation.",
    requiredPhoto: "Coffee shop photograph",
    questions: [
      "What drinks are currently served?",
      "What are the coffee shop hours?",
      "Is seating available for a small group?",
    ],
  },
  {
    slug: "childrens-park",
    title: "The Children’s Park",
    heading: "Little guests belong here, too.",
    text: "A children’s park completes Metro’s family-focused mix of facilities, alongside the banquet, restaurant, residency and coffee shop.",
    detail:
      "Before your visit, ask about current play facilities, suitable ages, access and supervision arrangements. Children should be accompanied by a responsible adult.",
    requiredPhoto: "Children’s park photograph",
    questions: [
      "Which play facilities are available?",
      "Are there age or access restrictions?",
      "What supervision arrangements are needed?",
    ],
  },
];

export const occasions: EditorialItem[] = [
  {
    slug: "weddings",
    title: "Weddings",
    heading: "The beginning of your next chapter.",
    text: "From the first arrival in the courtyard to the moment on stage, discover a setting for a day shared with the people closest to you.",
    detail:
      "Walk through the entrance, main hall and stage with Metro’s team. Discuss your ceremony sequence, guest list, seating and catering together, with time to consider what matters to your families.",
    photo: photos.stageThrones,
    questions: [
      "Your preferred date and ceremony timings",
      "Expected guest count and seating",
      "Stage decoration and catering requirements",
    ],
  },
  {
    slug: "receptions",
    title: "Receptions",
    heading: "Bring everyone into the celebration.",
    text: "A decorated stage, a gathering in the hall and a meal shared together. Explore how the spaces could work for your reception.",
    detail:
      "Use a visit to plan the arrival, introductions, stage photographs and meal. The published venue photographs show previous settings; your own decoration and arrangements should be agreed directly with Metro.",
    photo: photos.stageSofaWide,
    questions: [
      "Arrival and meal timings",
      "Guest count and stage arrangement",
      "Menu choices and dietary requirements",
    ],
  },
  {
    slug: "traditional-ceremonies",
    title: "Pasni & Bratabandha",
    heading: "For the traditions that bring us together.",
    text: "Make space for family, ceremony and a shared meal. Talk with Metro about a pasni, bratabandha or engagement.",
    detail:
      "Every family follows its own traditions. Explain your ceremony requirements, timings and any special preparations to the team so they can confirm suitable arrangements before you make plans.",
    photo: photos.stageSofa,
    questions: [
      "Ceremony sequence and preparation needs",
      "Family seating and guest count",
      "Meal timing and dietary requirements",
    ],
  },
  {
    slug: "corporate-events",
    title: "Corporate events",
    heading: "A different setting for coming together.",
    text: "Explore the main hall for a seminar, company gathering or professional event in Tulsipur.",
    detail:
      "Discuss your agenda, seating and catering with Metro. Wi-Fi is listed as an amenity; confirm presentation equipment, power arrangements and connectivity requirements with the team before your event.",
    photo: photos.hallWide,
    questions: [
      "Agenda, duration and delegate numbers",
      "Presentation equipment and connectivity",
      "Seating, refreshments and catering",
    ],
  },
  {
    slug: "family-gatherings",
    title: "Birthdays & gatherings",
    heading: "An occasion to have everyone here.",
    text: "Birthdays, anniversaries, engagements and social gatherings deserve time together. Start with the people you want around you.",
    detail:
      "Tell Metro what you are celebrating, how many guests you expect and the kind of gathering you have in mind. The team can discuss suitable spaces, catering and current availability.",
    photo: photos.courtyardWide,
    questions: [
      "What are you celebrating?",
      "How many guests are coming?",
      "What meal and decoration arrangements do you need?",
    ],
  },
];

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Our Story" },
  { href: "/venue", label: "The Venue" },
  { href: "/celebrations", label: "Celebrations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export const editorialRoutes = [
  "/about",
  "/venue",
  "/celebrations",
  ...occasions.map((x) => `/celebrations/${x.slug}`),
  "/experiences",
  ...experiences
    .filter((x) => x.slug !== "banquet")
    .map((x) => `/experiences/${x.slug}`),
  "/gallery",
];

/** Section-to-asset manifest. Missing entries deliberately render labelled placeholders. */
export const assetManifest = {
  exterior: photos.loungeExterior as Photo | null,
  hero: photos.stageThrones,
  story: photos.courtyardWide,
  architecture: photos.hallWide,
  arrival: photos.entrance,
  gathering: photos.hallWide,
  celebration: photos.stageSofaWide,
  evening: photos.afterDark,
  restaurant: null,
  residency: null,
  coffee: null,
  park: null,
  culinary: null,
};
