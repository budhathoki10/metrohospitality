/**
 * Prepares the client's photographs for the website.
 *
 *   npm run photos:prepare
 *
 * Reads originals from assets/source/ (never modified) and writes edited
 * copies to src/assets/photos/. Edits are deliberately restrained and
 * non-generative: crop away phone-screenshot chrome (status bars, black
 * letterbox bands, coloured app backgrounds), level orientation, small
 * exposure / white-balance / saturation corrections and light sharpening.
 * Nothing is painted in, expanded, upscaled or invented.
 *
 * Next.js (next/image) produces the responsive AVIF/WebP variants at build
 * time, so this script writes one high-quality master per photograph at its
 * native resolution.
 *
 * Also writes qa/photo-manifest.json (dimensions + edits) for the inventory.
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = "assets/source";
const OUT = "src/assets/photos";

/**
 * crop: [left, top, width, height] in source pixels (applied first).
 * tone: brightness / saturation multipliers, hue shift (deg), contrast as
 *       linear(a, b), optional warmth (+ = warmer) applied as a channel tint.
 */
const photos = [
  // ── Client set, December 2026 ────────────────────────────────────────────
  {
    id: "durbar-clouds",
    src: "client-2026-12/durbar-facade-clouds.jpg",
    note: "Metro Durbar under a cloud-filled sky. Straight original, mild contrast.",
    tone: { brightness: 1.0, saturation: 1.04, contrast: [1.06, -6] },
  },
  {
    id: "durbar-red-carpet",
    src: "client-2026-12/durbar-red-carpet-screenshot.png",
    note: "Phone screenshot. Black letterbox bands removed (rows 385–1615).",
    crop: [0, 386, 923, 1228],
    tone: { brightness: 1.0, saturation: 0.98, contrast: [1.03, -3] },
  },
  {
    id: "hall-aisle",
    src: "client-2026-12/hall-aisle-portrait.jpg",
    note: "Floral aisle to the stage. Slight warmth correction for the cool LED cast.",
    tone: { brightness: 1.0, saturation: 1.0, contrast: [1.04, -4], warmth: 4 },
  },
  {
    id: "banquet-lawn",
    src: "client-2026-12/banquet-lawn-day.jpg",
    note: "Metro Banquet with red and white drapes over the walkway. Untouched framing.",
    tone: { brightness: 0.99, saturation: 0.97, contrast: [1.04, -4] },
  },
  {
    id: "banquet-through-gate",
    src: "client-2026-12/banquet-through-gate.jpg",
    note: "Metro Banquet framed by the red gate canopy. Mild contrast only.",
    tone: { brightness: 1.0, saturation: 0.98, contrast: [1.05, -5] },
  },
  {
    id: "team-namaste",
    src: "client-2026-12/team-namaste-screenshot.png",
    note: "Phone screenshot. Maroon app background and status bar cropped away (rows 493–1424).",
    crop: [0, 494, 923, 928],
    tone: { brightness: 1.01, saturation: 0.98, contrast: [1.03, -3] },
  },
  {
    id: "baristas",
    src: "client-2026-12/baristas-screenshot.png",
    note: "Phone screenshot. Black letterbox bands removed (rows 692–1308). Low resolution: supporting use only.",
    crop: [0, 693, 923, 614],
    tone: { brightness: 1.0, saturation: 0.98, contrast: [1.04, -4] },
  },
  {
    id: "room-twin",
    src: "client-2026-12/room-twin.jpg",
    note: "Residency room. Tall phone photo; slight cool-cast correction.",
    tone: { brightness: 1.02, saturation: 0.96, contrast: [1.04, -4], warmth: 3 },
  },
  {
    id: "lounge-gate",
    src: "client-2026-12/lounge-and-gate.jpg",
    note: "Metro Lounge, the gatehouse and the walkway to the banquet.",
    tone: { brightness: 1.0, saturation: 0.95, contrast: [1.04, -4] },
  },
  {
    id: "lounge-facade",
    src: "client-2026-12/lounge-facade-landscape.jpg",
    note: "Metro Lounge, low angle. Strongest of three near-identical lounge frames.",
    tone: { brightness: 1.0, saturation: 0.93, contrast: [1.04, -4] },
  },
  {
    id: "lounge-storefront",
    src: "client-2026-12/lounge-storefront.jpg",
    note: "Lounge storefront with the Welcome in Metro window and bakery displays.",
    tone: { brightness: 1.0, saturation: 0.94, contrast: [1.03, -3] },
  },
  {
    id: "signage",
    src: "client-2026-12/signage-pylon.jpg",
    note: "Roadside pylon listing Hotel, Banquet, Lounge, Children Park, Coffee/Juice. Higher-resolution of two frames.",
    tone: { brightness: 1.0, saturation: 0.95, contrast: [1.03, -3] },
  },

  // ── Venue's earlier listing photographs (2022) ──────────────────────────
  {
    id: "stage-sofa",
    src: "p2-stage-sofa.jpg",
    note: "Stage with floral swags. Saturation eased slightly.",
    tone: { brightness: 1.0, saturation: 0.92, contrast: [1.03, -3] },
  },
  {
    id: "stage-thrones",
    src: "p5-stage-thrones.jpg",
    note: "Throne stage under magenta LEDs. Saturation eased so skin and flowers read naturally.",
    tone: { brightness: 1.0, saturation: 0.84, contrast: [1.03, -3] },
  },
  {
    id: "hall-chairs",
    src: "p3-hall.jpg",
    note: "Main hall with covered chairs and timber ribs.",
    tone: { brightness: 1.0, saturation: 0.88, contrast: [1.04, -4] },
  },
  {
    id: "banquet-entrance",
    src: "p1-entrance.jpg",
    note: "Decorated banquet entrance.",
    tone: { brightness: 0.99, saturation: 0.9, contrast: [1.04, -4] },
  },
  {
    id: "kitchen-plates",
    src: "p10-kitchen-plates.jpg",
    note: "Plated meals on the kitchen pass.",
    tone: { brightness: 1.0, saturation: 0.95, contrast: [1.04, -4] },
  },
  {
    id: "after-dark",
    src: "p4-after-dark.jpg",
    note: "Lounge buildings under coloured lights at dusk. Grainy: gallery only.",
    tone: { brightness: 1.0, saturation: 0.85, contrast: [1.02, -2] },
  },
];

function warmthMatrix(w) {
  // Small, linear channel tint: +w warms (more red, less blue), in percent.
  const k = w / 100;
  return [
    [1 + k, 0, 0],
    [0, 1, 0],
    [0, 0, 1 - k],
  ];
}

await mkdir(OUT, { recursive: true });
const manifest = [];

for (const p of photos) {
  const input = path.join(SRC, p.src);
  const meta = await sharp(input).metadata();
  let img = sharp(input).rotate(); // honour EXIF orientation
  if (p.crop) {
    const [left, top, width, height] = p.crop;
    img = img.extract({ left, top, width, height });
  }
  const t = p.tone ?? {};
  img = img.removeAlpha().modulate({ brightness: t.brightness ?? 1, saturation: t.saturation ?? 1 });
  if (t.contrast) img = img.linear(t.contrast[0], t.contrast[1]);
  if (t.warmth) img = img.recomb(warmthMatrix(t.warmth));
  img = img.sharpen({ sigma: 0.6, m1: 0.4, m2: 1.2 });

  const file = path.join(OUT, `${p.id}.jpg`);
  const info = await img.jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(file);
  manifest.push({
    id: p.id,
    source: path.posix.join(SRC, p.src),
    sourceSize: `${meta.width}x${meta.height}`,
    output: file.replaceAll("\\", "/"),
    outputSize: `${info.width}x${info.height}`,
    aspect: +(info.width / info.height).toFixed(3),
    kb: Math.round(info.size / 1024),
    edits: p.note,
  });
  console.log(`${p.id.padEnd(22)} ${String(info.width).padStart(4)}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}

await writeFile("qa/photo-manifest.json", JSON.stringify(manifest, null, 2) + "\n");
