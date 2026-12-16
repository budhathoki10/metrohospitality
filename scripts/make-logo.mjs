/**
 * Extracts Metro Hospitality's official logo from the Facebook profile
 * picture (assets/source/logo-facebook-profile.jpg, the only public copy).
 *
 * The logo sits on a white panel. Instead of cutting it out, white is
 * removed mathematically ("un-matting"): alpha comes from how far each
 * pixel is from white and colour is recovered from alpha. Edges stay smooth
 * and colours stay faithful. Outputs:
 *   src/assets/brand/logo.png        full-colour logo, transparent
 *   src/app/icon.png, src/app/apple-icon.png   the roof + H mark
 *
 * Replace the source with an original vector/PNG from the client when available.
 */
import sharp from "sharp";
import { mkdir, rm } from "node:fs/promises";

const SRC = "assets/source/logo-facebook-profile.jpg";
// White panel holding the logo, excluding the phone-number line below it.
const PANEL = { left: 36, top: 156, width: 603, height: 262 };

await mkdir("src/assets/brand", { recursive: true });

const { data, info } = await sharp(SRC).extract(PANEL).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

function unmatte(mode) {
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0, o = 0; i < data.length; i += 3, o += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    // Distance from white; ignore JPEG noise near white.
    let a = (255 - Math.min(r, g, b)) / 255;
    a = Math.min(1, Math.max(0, (a - 0.06) / 0.88));
    if (mode === "white") {
      out[o] = out[o + 1] = out[o + 2] = 255;
    } else {
      // Recover the original colour composited over white: c = (c' - (1 - a) * 255) / a
      const un = (c) => (a > 0.01 ? Math.round(Math.min(255, Math.max(0, (c - (1 - a) * 255) / a))) : 0);
      out[o] = un(r);
      out[o + 1] = un(g);
      out[o + 2] = un(b);
    }
    out[o + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width, height, channels: 4 } });
}

// A single-colour white variant was tested and rejected: the green H turns
// translucent and the red swoosh disappears. The site keeps the logo on light surfaces.
for (const [mode, file] of [["colour", "logo.png"]]) {
  const buf = await unmatte(mode).png().toBuffer();
  const trimmed = await sharp(buf).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
  await sharp(trimmed.data).toFile(`src/assets/brand/${file}`);
  console.log(`${file.padEnd(16)} ${trimmed.info.width}x${trimmed.info.height}`);
}

// Favicon / touch icon: the roof + H mark (left part of the logo) on white.
const MARK = { left: 0, top: 10, width: 205, height: 252 };
const markPng = await unmatte("colour").extract(MARK).png().toBuffer();
const markTrim = await sharp(markPng).trim({ threshold: 1 }).toBuffer();
async function writeIcon(size, pad, file) {
  const inner = size - pad * 2;
  const mark = await sharp(markTrim)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#ffffff" } })
    .composite([{ input: mark, gravity: "centre" }])
    .png()
    .toFile(file);
}
await writeIcon(64, 6, "src/app/icon.png");
await writeIcon(180, 22, "src/app/apple-icon.png");
await rm("src/app/icon.svg", { force: true });
console.log("icon.png 64x64, apple-icon.png 180x180");
