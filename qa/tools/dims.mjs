import sharp from "sharp";
import fs from "fs";
import crypto from "crypto";
import path from "path";
for (const dir of process.argv.slice(2)) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    const m = await sharp(p).metadata();
    const h = crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 12);
    console.log(`${m.width}x${m.height}\t${h}\t${(fs.statSync(p).size/1024).toFixed(0)}K\t${p}`);
  }
}
