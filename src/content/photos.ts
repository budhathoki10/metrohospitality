/**
 * Registry of Metro Hospitality's photographs.
 *
 * All photographs are the venue's own: from its Bihebazaar listing (2022)
 * and sent by the client in December 2026. None are AI-generated or
 * retouched beyond crop, exposure and a mild warmth correction.
 * Prepared copies are made by scripts/prepare-photos.mjs from assets/source/
 * (the originals are never overwritten); see qa/photo-manifest.json.
 *
 * Alt text describes only what is visible in the frame.
 */
import type { StaticImageData } from "next/image";

import durbarClouds from "@/assets/photos/durbar-clouds.jpg";
import durbarRedCarpet from "@/assets/photos/durbar-red-carpet.jpg";
import hallAisle from "@/assets/photos/hall-aisle.jpg";
import banquetLawn from "@/assets/photos/banquet-lawn.jpg";
import banquetThroughGate from "@/assets/photos/banquet-through-gate.jpg";
import banquetEntrance from "@/assets/photos/banquet-entrance.jpg";
import teamNamaste from "@/assets/photos/team-namaste.jpg";
import baristas from "@/assets/photos/baristas.jpg";
import roomTwin from "@/assets/photos/room-twin.jpg";
import loungeGate from "@/assets/photos/lounge-gate.jpg";
import loungeFacade from "@/assets/photos/lounge-facade.jpg";
import loungeStorefront from "@/assets/photos/lounge-storefront.jpg";
import signage from "@/assets/photos/signage.jpg";
import stageSofa from "@/assets/photos/stage-sofa.jpg";
import stageThrones from "@/assets/photos/stage-thrones.jpg";
import hallChairs from "@/assets/photos/hall-chairs.jpg";
import kitchenPlates from "@/assets/photos/kitchen-plates.jpg";
import afterDark from "@/assets/photos/after-dark.jpg";
import courtyardDusk from "@/assets/venue/full-courtyard-arch.jpg";

/** Signature photographs define the brand; supporting ones explain a service; documentary ones show the place as it is. */
export type PhotoTier = "signature" | "supporting" | "documentary";

export type GalleryCategory = "venue" | "celebrations" | "stay-dine" | "people";

export interface Photo {
  src: StaticImageData;
  alt: string;
  /** Short caption for the lightbox and the lookbook. */
  caption: string;
  /** Default CSS object-position for crops. */
  focus: string;
  category: GalleryCategory;
  tier: PhotoTier;
}

export const photos = {
  durbarClouds: {
    src: durbarClouds,
    alt: "The cream two-storey Metro Durbar building with arched windows, a blue roofline and its Metro Durbar and Metro Hall signs, behind a paved forecourt and lawns under a sky of white clouds",
    caption: "Metro Durbar",
    focus: "50% 62%",
    category: "venue",
    tier: "signature",
  },
  durbarRedCarpet: {
    src: durbarRedCarpet,
    alt: "A red carpet across the paved forecourt to a floral arch of pink and white flowers at the Metro Durbar entrance, with two guests on the balcony above",
    caption: "The red carpet at Metro Durbar",
    focus: "50% 55%",
    category: "celebrations",
    tier: "signature",
  },
  hallAisle: {
    src: hallAisle,
    alt: "A white aisle lined with pink, peach and yellow flowers running through the banquet hall to a draped stage under an arched ceiling",
    caption: "The hall dressed in flowers",
    focus: "50% 55%",
    category: "celebrations",
    tier: "signature",
  },
  banquetLawn: {
    src: banquetLawn,
    alt: "The Metro Banquet building beside a wide green lawn, with a red-carpeted walkway under red and white drapes on a clear day",
    caption: "The banquet lawn",
    focus: "55% 58%",
    category: "venue",
    tier: "signature",
  },
  banquetThroughGate: {
    src: banquetThroughGate,
    alt: "Looking through the gateway at the Metro Banquet entrance, framed by pink and white floral arches, trees and a clipped shrub",
    caption: "Through the gate to Metro Banquet",
    focus: "50% 55%",
    category: "celebrations",
    tier: "supporting",
  },
  banquetEntrance: {
    src: banquetEntrance,
    alt: "The Metro Banquet entrance with its sign above glass doors, framed by pink and white drapes and columns of flowers",
    caption: "The banquet entrance, dressed for a function",
    focus: "50% 40%",
    category: "celebrations",
    tier: "supporting",
  },
  stageSofa: {
    src: stageSofa,
    alt: "A stage backdrop of white drapes, pink swags and flower garlands behind a red tufted sofa and blue covered chairs",
    caption: "A stage set for a function",
    focus: "50% 50%",
    category: "celebrations",
    tier: "supporting",
  },
  stageThrones: {
    src: stageThrones,
    alt: "A decorated stage with two gold throne chairs between maroon sofas, a floral backdrop and a softly lit curved ceiling",
    caption: "The stage",
    focus: "50% 55%",
    category: "celebrations",
    tier: "supporting",
  },
  hallChairs: {
    src: hallChairs,
    alt: "Rows of red and blue covered chairs set out in the main hall beneath an arched, timber-ribbed ceiling",
    caption: "The main hall",
    focus: "50% 50%",
    category: "venue",
    tier: "supporting",
  },
  courtyardDusk: {
    src: courtyardDusk,
    alt: "A floral arch of pink, peach and white drapes over the paved courtyard walkway at dusk, leading towards the banquet entrance",
    caption: "The courtyard at dusk",
    focus: "50% 50%",
    category: "celebrations",
    tier: "supporting",
  },
  roomTwin: {
    src: roomTwin,
    alt: "A residency room with beds made in white and red, a towel folded into swans and a blue marble floor",
    caption: "A residency room",
    focus: "50% 45%",
    category: "stay-dine",
    tier: "supporting",
  },
  kitchenPlates: {
    src: kitchenPlates,
    alt: "Rows of plated meals of rice, curried meat, onion and cucumber lined up on the pass in Metro's kitchen",
    caption: "From the Metro kitchen",
    focus: "50% 60%",
    category: "stay-dine",
    tier: "supporting",
  },
  loungeFacade: {
    src: loungeFacade,
    alt: "The red and blue Metro Lounge building, with its sign over a glass shopfront that reads Welcome in Metro Hospitality",
    caption: "Metro Lounge",
    focus: "50% 50%",
    category: "stay-dine",
    tier: "supporting",
  },
  loungeStorefront: {
    src: loungeStorefront,
    alt: "The Metro Lounge storefront with menu pictures on the glass and an open door, seen from the paved forecourt",
    caption: "The lounge and coffee counter",
    focus: "45% 50%",
    category: "stay-dine",
    tier: "documentary",
  },
  loungeGate: {
    src: loungeGate,
    alt: "The red and blue Metro Lounge buildings on either side of the lane into the grounds, seen from the road",
    caption: "Metro Lounge from the road",
    focus: "50% 50%",
    category: "venue",
    tier: "documentary",
  },
  signage: {
    src: signage,
    alt: "The tall red Metro Hospitality sign by the road listing Hotel, Banquet, Lounge, Children Park and Coffee/Juice, with the address Tulsipur-9 Dang and phone numbers",
    caption: "The sign by the road",
    focus: "50% 40%",
    category: "venue",
    tier: "documentary",
  },
  afterDark: {
    src: afterDark,
    alt: "Metro Hospitality's lounge buildings lit with coloured string lights at dusk as a car arrives",
    caption: "Metro after dark",
    focus: "60% 55%",
    category: "venue",
    tier: "documentary",
  },
  teamNamaste: {
    src: teamNamaste,
    alt: "Two members of the Metro front-of-house team greeting with a namaste at the reception desk, a colleague behind them",
    caption: "The team at reception",
    focus: "50% 40%",
    category: "people",
    tier: "signature",
  },
  baristas: {
    src: baristas,
    alt: "Two smiling baristas holding up portafilters in front of the espresso machine at the Metro coffee counter",
    caption: "At the coffee counter",
    focus: "50% 40%",
    category: "people",
    tier: "supporting",
  },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof photos;

/**
 * The lookbook and lightbox, in the order of the visit: arrive, celebrate,
 * stay and dine, meet the team, then the place as documented (lawn, night, lane, sign).
 */
export const galleryOrder: PhotoId[] = [
  "durbarClouds",
  "durbarRedCarpet",
  "banquetThroughGate",
  "hallAisle",
  "stageThrones",
  "stageSofa",
  "banquetEntrance",
  "courtyardDusk",
  "hallChairs",
  "roomTwin",
  "kitchenPlates",
  "loungeFacade",
  "teamNamaste",
  "baristas",
  "banquetLawn",
  "afterDark",
  "loungeGate",
  "loungeStorefront",
  "signage",
];

export const gallery: (Photo & { id: PhotoId })[] = galleryOrder.map((id) => ({ id, ...photos[id] }));

export const galleryCategories: { id: GalleryCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "venue", label: "The venue" },
  { id: "celebrations", label: "Celebrations" },
  { id: "stay-dine", label: "Stay & dine" },
  { id: "people", label: "People" },
];
