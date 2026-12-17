/**
 * Builds the web-ready venue photographs from the untouched masters in
 * assets/source/. Only honest processing is applied: art-directed crops
 * (removing clutter such as a parked car and overhead wires), resizing and
 * light output sharpening. Decor colours are never altered.
 *
 * Run: npm run photos            -> writes src/assets/venue/*.jpg (statically imported)
 *      npm run photos -- --preview <dir>  also writes 600px previews
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = "assets/source";
const OUT = "src/assets/venue";

/**
 * Crop boxes are in source pixels. p1-p6 are 2048 x 1365 (Bihebazaar, 2022).
 * p7-p15 came from the client over WhatsApp (Dec 2026); the four marked
 * "screenshot" are phone screenshots of Facebook posts, cropped to the photo.
 */
const outputs = [
  // P6: courtyard floral arch at dusk, the hero. Tall crop excludes the car (left) and most wires.
  { src: "p6-courtyard-arch.jpg", out: "hero-courtyard-arch.jpg", crop: { left: 600, top: 130, width: 956, height: 1130 } },
  // P6 wide (tablet hero / Open Graph): starts right of the parked car.
  { src: "p6-courtyard-arch.jpg", out: "courtyard-wide.jpg", crop: { left: 420, top: 230, width: 1628, height: 1018 } },
  // P1: entrance with the METRO BANQUET sign; trims the event welcome board on the left edge.
  { src: "p1-entrance.jpg", out: "entrance.jpg", crop: { left: 130, top: 0, width: 1918, height: 1279 } },
  // P3: main hall, portrait crop (photo has slight motion blur, shown smaller).
  { src: "p3-hall.jpg", out: "hall.jpg", crop: { left: 180, top: 0, width: 1092, height: 1365 } },
  // P5: stage with throne chairs, square-ish for the arch frame; trims the side table.
  { src: "p5-stage-thrones.jpg", out: "stage-thrones.jpg", crop: { left: 300, top: 0, width: 1448, height: 1365 } },
  // P2: stage with sofa, portrait for the Occasions arch.
  { src: "p2-stage-sofa.jpg", out: "stage-sofa.jpg", crop: { left: 480, top: 0, width: 1020, height: 1365 } },
  // P2 landscape for the short mobile arch.
  { src: "p2-stage-sofa.jpg", out: "stage-sofa-wide.jpg", crop: { left: 0, top: 0, width: 2048, height: 1365 } },
  // P4: restaurant, Metro Lounge and coffee shop at dusk, cinematic band.
  { src: "p4-after-dark.jpg", out: "after-dark.jpg", crop: { left: 0, top: 150, width: 2048, height: 1100 } },
  // ---- Client photos, Dec 2026 ----
  // P8: the two-storey Metro Durbar building (Metro Hall). Trims empty sky.
  { src: "p8-durbar-facade.jpg", out: "durbar-facade.jpg", crop: { left: 0, top: 230, width: 1600, height: 970 } },
  // P12 (screenshot): Metro Durbar dressed with a red carpet and floral arch.
  { src: "p12-durbar-red-carpet-screenshot.jpg", out: "durbar-carpet.jpg", crop: { left: 0, top: 312, width: 738, height: 850 } },
  // P9: the banquet building, lawn and red-carpet mandap in daylight. Trims sky.
  { src: "p9-banquet-lawn.jpg", out: "banquet-lawn.jpg", crop: { left: 0, top: 300, width: 1600, height: 900 } },
  // P15: the hall aisle lined with flowers, portrait.
  { src: "p15-hall-aisle.jpg", out: "hall-aisle.jpg", crop: null },
  // P10: plated meals coming off the kitchen pass, portrait 4:5.
  { src: "p10-kitchen-plates.jpg", out: "kitchen-plates.jpg", crop: { left: 0, top: 100, width: 1200, height: 1500 } },
  // P7: a residency twin room, portrait 4:5; the floor below the bed is trimmed.
  { src: "p7-room-twin.jpg", out: "room-twin.jpg", crop: { left: 0, top: 40, width: 900, height: 1125 } },
  // P13 (screenshot): the larger residency room photo from the post collage.
  { src: "p13-rooms-collage-screenshot.jpg", out: "room-wide.jpg", crop: { left: 0, top: 402, width: 738, height: 482 } },
  // P14 (screenshot): two baristas at the coffee shop's espresso machine.
  { src: "p14-baristas-screenshot.jpg", out: "baristas.jpg", crop: { left: 0, top: 556, width: 738, height: 496 } },
  // P11 (screenshot): front-of-house team greeting with a namaste at reception.
  { src: "p11-team-namaste-screenshot.jpg", out: "team-namaste.jpg", crop: { left: 0, top: 396, width: 738, height: 740 } },
  ...["p8-durbar-facade", "p9-banquet-lawn", "p10-kitchen-plates", "p7-room-twin"].map((n) => ({
    src: `${n}.jpg`,
    out: `full-${n.replace(/^p\d+-/, "")}.jpg`,
    crop: null,
  })),
  // Full, uncropped frames for the lightbox (honest, as photographed).
  ...["p1-entrance", "p2-stage-sofa", "p3-hall", "p4-after-dark", "p5-stage-thrones", "p6-courtyard-arch"].map((n) => ({
    src: `${n}.jpg`,
    out: `full-${n.slice(3)}.jpg`,
    crop: null,
  })),
];

const previewIdx = process.argv.indexOf("--preview");
const previewDir = previewIdx > -1 ? process.argv[previewIdx + 1] : null;

await mkdir(OUT, { recursive: true });
if (previewDir) await mkdir(previewDir, { recursive: true });

for (const o of outputs) {
  let img = sharp(path.join(SRC, o.src)).rotate();
  if (o.crop) img = img.extract(o.crop);
  const buf = await img.sharpen({ sigma: 0.5 }).jpeg({ quality: 86, mozjpeg: true, progressive: true }).toBuffer();
  await sharp(buf).toFile(path.join(OUT, o.out));
  const meta = await sharp(buf).metadata();
  console.log(`${o.out.padEnd(28)} ${meta.width}x${meta.height}  ${(buf.length / 1024).toFixed(0)} KB`);
  if (previewDir) await sharp(buf).resize({ width: 520 }).jpeg({ quality: 70 }).toFile(path.join(previewDir, o.out));
}
