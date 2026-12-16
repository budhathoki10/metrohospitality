/**
 * Registry of venue photographs. All six are real photographs of Metro
 * Hospitality published on the venue's Bihebazaar listing (May 2022).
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
} satisfies Record<string, Photo>;

/** Uncropped frames for the lightbox, in walk-through order. */
export const gallery: (Photo & { caption: string })[] = [
  { src: fullCourtyardArch, caption: "The courtyard at dusk", alt: photos.courtyardWide.alt },
  { src: fullEntrance, caption: "The banquet entrance", alt: photos.entrance.alt },
  { src: fullHall, caption: "The main hall", alt: photos.hall.alt },
  { src: fullStageThrones, caption: "The stage", alt: photos.stageThrones.alt },
  { src: fullStageSofa, caption: "A stage set for a function", alt: photos.stageSofaWide.alt },
  { src: fullAfterDark, caption: "Metro after dark", alt: photos.afterDark.alt },
];

/** Index into `gallery` for each section photo, so a tap opens the matching frame. */
export const galleryIndex = {
  heroArch: 0,
  entrance: 1,
  hall: 2,
  stageThrones: 3,
  stageSofa: 4,
  afterDark: 5,
} as const;
