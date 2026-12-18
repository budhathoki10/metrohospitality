/** node qa/tools/contact-sheet.mjs <dir> <out.jpg> <cols> <thumbWidth> [filter-regex] */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const [dir, out, colsArg, twArg, filter] = process.argv.slice(2);
const cols = Number(colsArg), tw = Number(twArg);
const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && (!filter || new RegExp(filter).test(f))).sort();
const thumbs = [];
for (const f of files) {
  const buf = await sharp(path.join(dir, f)).resize({ width: tw }).jpeg({ quality: 82 }).toBuffer();
  const m = await sharp(buf).metadata();
  thumbs.push({ buf, h: m.height, f });
}
const th = Math.max(...thumbs.map((t) => t.h));
const rows = Math.ceil(thumbs.length / cols);
const label = 18;
const composites = [];
thumbs.forEach((t, i) => {
  const x = (i % cols) * (tw + 8), y = Math.floor(i / cols) * (th + label + 8);
  composites.push({ input: t.buf, left: x, top: y + label });
  const svg = `<svg width="${tw}" height="${label}"><text x="2" y="14" font-family="Arial" font-size="13" fill="#000">${t.f}</text></svg>`;
  composites.push({ input: Buffer.from(svg), left: x, top: y });
});
await sharp({ create: { width: cols * (tw + 8), height: rows * (th + label + 8), channels: 3, background: "#ddd" } })
  .composite(composites).jpeg({ quality: 80 }).toFile(out);
console.log(out, files.length);
