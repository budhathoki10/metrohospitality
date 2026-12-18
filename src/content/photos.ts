/**
 * Registry of venue photographs. The first six are the venue's own photos from
 * its Bihebazaar listing (May 2022); the rest were sent by the client over
 * WhatsApp in December 2026.
 * Replace a photo by swapping its import; every component reads from here.
 *
 * Crops are produced by scripts/process-photos.mjs from assets/source/.
 */
import type { StaticImageData } from "next/image";

import heroCourtyardArch from "@/assets/venue/hero-courtyard-arch.jpg";
import courtyardWide from "@/assets/venue/courtyard-wide.jpg";
import entrance from "@/assets/venue/entrance.jpg";
import hall from "@/assets/venue/hall.jpg";
import stageThrones from "@/assets/venue/stage-thrones.jpg";
import stageSofa from "@/assets/venue/stage-sofa.jpg";
import stageSofaWide from "@/assets/venue/stage-sofa-wide.jpg";
import afterDark from "@/assets/venue/after-dark.jpg";
import fullEntrance from "@/assets/venue/full-entrance.jpg";
import fullStageSofa from "@/assets/venue/full-stage-sofa.jpg";
import fullHall from "@/assets/venue/full-hall.jpg";
import fullAfterDark from "@/assets/venue/full-after-dark.jpg";
import fullStageThrones from "@/assets/venue/full-stage-thrones.jpg";
import fullCourtyardArch from "@/assets/venue/full-courtyard-arch.jpg";
import durbarFacade from "@/assets/venue/durbar-facade.jpg";
import durbarCarpet from "@/assets/venue/durbar-carpet.jpg";
import banquetLawn from "@/assets/venue/banquet-lawn.jpg";
import hallAisle from "@/assets/venue/hall-aisle.jpg";
import kitchenPlates from "@/assets/venue/kitchen-plates.jpg";
import roomTwin from "@/assets/venue/room-twin.jpg";
import roomWide from "@/assets/venue/room-wide.jpg";
import baristas from "@/assets/venue/baristas.jpg";
import teamNamaste from "@/assets/venue/team-namaste.jpg";
import fullDurbarFacade from "@/assets/venue/full-durbar-facade.jpg";
import fullBanquetLawn from "@/assets/venue/full-banquet-lawn.jpg";
import fullKitchenPlates from "@/assets/venue/full-kitchen-plates.jpg";
import fullRoomTwin from "@/assets/venue/full-room-twin.jpg";

export interface Photo {
  src: StaticImageData;
  alt: string;
}

export const photos = {
  heroArch: {
    src: heroCourtyardArch,
    alt: "A floral arch of pink, peach and white drapes over the paved courtyard walkway leading to the Metro banquet entrance at dusk",
  },
  courtyardWide: {
    src: courtyardWide,
    alt: "The Metro Hospitality courtyard at dusk, with a draped floral walkway, lawn and trees in front of the banquet building",
  },
  entrance: {
    src: entrance,
    alt: "The Metro Banquet entrance with its sign above glass doors, framed by pink and white drapes and flower columns",
  },
  hall: {
    src: hall,
    alt: "The main hall set with rows of red and blue covered chairs beneath an arched timber-ribbed ceiling",
  },
  stageThrones: {
    src: stageThrones,
    alt: "A decorated stage with two gold throne chairs between maroon sofas, a floral backdrop and a softly lit curved ceiling",
  },
  stageSofa: {
    src: stageSofa,
    alt: "A stage backdrop of white drapes, pink swags and flower garlands behind a red tufted sofa",
  },
  stageSofaWide: {
    src: stageSofaWide,
    alt: "A stage backdrop of white drapes, pink swags and flower garlands behind a red tufted sofa and blue chairs",
  },
  hallWide: {
    src: fullHall,
    alt: "The main hall set with rows of red and blue covered chairs beneath an arched timber-ribbed ceiling, lit by tall windows",
  },
  afterDark: {
    src: afterDark,
    alt: "Metro Hospitality's restaurant and lounge buildings lit with string lights at dusk as a car arrives",
  },
  durbarFacade: {
    src: durbarFacade,
    alt: "The cream two-storey Metro Durbar building with a blue roofline, arched windows and the Metro Hall sign over a paved forecourt",
  },
  durbarCarpet: {
    src: durbarCarpet,
    alt: "A red carpet and a pink and white floral arch leading to the Metro Durbar entrance on a sunny day",
  },
  banquetLawn: {
    src: banquetLawn,
    alt: "The Metro Banquet building beside a green lawn, with a red-carpeted walkway under red and white drapes",
  },
  hallAisle: {
    src: hallAisle,
    alt: "A white aisle through the banquet hall, lined with pink, peach and yellow flowers, leading to a draped stage",
  },
  kitchenPlates: {
    src: kitchenPlates,
    alt: "Rows of plated meals of rice, curried meat, onion and cucumber lined up on the pass in Metro's kitchen",
  },
  roomTwin: {
    src: roomTwin,
    alt: "A residency room with two beds made in white and red, a towel folded into swans and a marble floor",
  },
  roomWide: {
    src: roomWide,
    alt: "A bright residency room with two double beds, red cushions and a towel folded into a swan",
  },
  baristas: {
    src: baristas,
    alt: "Two smiling baristas holding up portafilters in front of the espresso machine at the Metro coffee shop",
  },
  teamNamaste: {
    src: teamNamaste,
    alt: "Two members of the Metro front-of-house team greeting with a namaste at the reception desk",
  },
} satisfies Record<string, Photo>;

/** Uncropped frames for the lightbox, in walk-through order. */
export const gallery: (Photo & { caption: string })[] = [
  { src: fullCourtyardArch, caption: "The courtyard at dusk", alt: photos.courtyardWide.alt },
  { src: fullEntrance, caption: "The banquet entrance", alt: photos.entrance.alt },
  { src: fullHall, caption: "The main hall", alt: photos.hall.alt },
  { src: fullStageThrones, caption: "The stage", alt: photos.stageThrones.alt },
  { src: fullStageSofa, caption: "A stage set for a function", alt: photos.stageSofaWide.alt },
  { src: fullAfterDark, caption: "Metro after dark", alt: photos.afterDark.alt },
  { src: fullDurbarFacade, caption: "The Metro Durbar building", alt: photos.durbarFacade.alt },
  { src: durbarCarpet, caption: "The red carpet out at Metro Durbar", alt: photos.durbarCarpet.alt },
  { src: fullBanquetLawn, caption: "The banquet lawn by day", alt: photos.banquetLawn.alt },
  { src: hallAisle, caption: "The hall dressed in flowers", alt: photos.hallAisle.alt },
  { src: fullKitchenPlates, caption: "From the Metro kitchen", alt: photos.kitchenPlates.alt },
  { src: fullRoomTwin, caption: "A residency room", alt: photos.roomTwin.alt },
  { src: baristas, caption: "The coffee shop", alt: photos.baristas.alt },
  { src: teamNamaste, caption: "The team at reception", alt: photos.teamNamaste.alt },
];

/** Index into `gallery` for each section photo, so a tap opens the matching frame. */
export const galleryIndex = {
  heroArch: 0,
  entrance: 1,
  hall: 2,
  stageThrones: 3,
  stageSofa: 4,
  afterDark: 5,
  durbarFacade: 6,
  durbarCarpet: 7,
  banquetLawn: 8,
  hallAisle: 9,
  kitchenPlates: 10,
  roomTwin: 11,
  baristas: 12,
  teamNamaste: 13,
} as const;
