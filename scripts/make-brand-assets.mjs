/**
 * Generates the Open Graph share image (1200 x 630): the official logo,
 * the headline and the hero photo in the arch, on the neutral canvas.
 * Run after changing the logo, hero photo or headline:
 *   node scripts/make-brand-assets.mjs
 * (Icons come from scripts/make-logo.mjs.)
 */
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const CANVAS = "#F4F4F5";
const INK = "#0B0D12";
const INK3 = "#6B7079";
const NAVY = "#0A2257";

const W = 1200;
const H = 630;
const archW = 400;
const archH = 486;
const archX = 720;
const archY = H - archH - 72;

const arch = `M0 ${archH} V${archW / 2} A${archW / 2} ${archW / 2} 0 0 1 ${archW} ${archW / 2} V${archH} Z`;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${archW}" height="${archH}"><path d="${arch}" fill="#fff"/></svg>`);

const archPhoto = await sharp("src/assets/venue/hero-courtyard-arch.jpg")
  .resize(archW, archH, { fit: "cover", position: "centre" })
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

const logo = await sharp("src/assets/brand/logo.png").resize({ height: 72 }).png().toBuffer();

const font = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <text font-family="${font}" font-size="62" font-weight="600" letter-spacing="-1.5" fill="${INK}">
    <tspan x="78" y="268">Your celebration,</tspan>
    <tspan x="78" y="342">from the gate</tspan>
    <tspan x="78" y="416" fill="${INK3}">to the stage.</tspan>
  </text>
  <rect x="80" y="476" width="324" height="40" rx="4" fill="none" stroke="${NAVY}" stroke-opacity="0.45" stroke-dasharray="4 3"/>
  <path d="M96 492.5l7-4.2 7 4.2v5.8l-7-4.2-7 4.2z" fill="${NAVY}"/>
  <text x="120" y="502" font-family="${font}" font-size="17" font-weight="600" letter-spacing="1.6" fill="${NAVY}">DOGHARE, TULSIPUR · DANG</text>
</svg>`);

const og = await sharp({ create: { width: W, height: H, channels: 3, background: CANVAS } })
  .composite([
    { input: logo, left: 78, top: 76 },
    { input: archPhoto, left: archX, top: archY },
    { input: overlay, left: 0, top: 0 },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toBuffer();

await writeFile("src/app/opengraph-image.jpg", og);
await writeFile(
  "src/app/opengraph-image.alt.txt",
  "Metro Hospitality, Doghare, Tulsipur, Dang: Your celebration, from the gate to the stage. A floral arch walkway leading to the banquet entrance.",
);
console.log("Wrote src/app/opengraph-image.jpg");
