// Before/after first viewport (after = current production build on :3101, before = captured earlier in qa/final/before).
import { chromium } from "@playwright/test";
import sharp from "sharp";
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [tag, w, h, mobile, beforeFile] of [["desktop-1440", 1440, 900, false, "qa/final/before/d1440/01-y0.png"], ["mobile-390", 390, 844, true, "qa/final/before/m390/01-y0.png"]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
  await page.goto("http://localhost:3101/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `qa/final/compare/after-hero-${tag}.png` });
  const before = await sharp(beforeFile).resize({ width: w }).toBuffer();
  const after = await sharp(`qa/final/compare/after-hero-${tag}.png`).toBuffer();
  const lab = (t) => Buffer.from(`<svg width="${w}" height="30"><rect width="100%" height="100%" fill="#171F1C"/><text x="10" y="21" font-family="Arial" font-size="16" fill="#F5F0E7">${t}</text></svg>`);
  await sharp({ create: { width: w * 2 + 16, height: h + 30, channels: 3, background: "#888" } })
    .composite([{ input: lab("BEFORE"), left: 0, top: 0 }, { input: before, left: 0, top: 30 }, { input: lab("AFTER"), left: w + 16, top: 0 }, { input: after, left: w + 16, top: 30 }])
    .jpeg({ quality: 84 }).toFile(`qa/final/compare/hero-before-after-${tag}.jpg`);
  await page.close();
}
await browser.close();
