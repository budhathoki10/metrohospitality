// Re-renders the opening's still posters from the live three.js scene at its first camera frame,
// so the poster and the canvas that fades in over it are the same image (no visible handoff).
// usage: node qa/tools/capture-posters.mjs <origin>   (run against `npm start`)
import { chromium } from "@playwright/test";
import sharp from "sharp";

const origin = process.argv[2] ?? "http://localhost:3100";
const TARGETS = [
  // Desktop renderer (full lightmaps) for the wide poster; phone renderer (lite) for the tall one.
  { file: "src/assets/renders/durbar-3d-wide.jpg", viewport: { width: 1600, height: 900 }, scale: 1, mobile: false },
  { file: "src/assets/renders/durbar-3d-tall.jpg", viewport: { width: 430, height: 932 }, scale: 2, mobile: true },
];
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=metal"] });
for (const t of TARGETS) {
  const ctx = await browser.newContext({ viewport: t.viewport, deviceScaleFactor: t.scale, isMobile: t.mobile, hasTouch: t.mobile });
  const page = await ctx.newPage();
  await page.goto(`${origin}/`, { waitUntil: "load" });
  await page.waitForSelector("#welcome .discover-canvas[data-ready]", { timeout: 90_000 });
  await page.addStyleTag({
    content: `header, nextjs-portal, #welcome .sticky > :not(.discover-canvas) { visibility: hidden !important; }
              .discover-canvas { opacity: 1 !important; transition: none !important; }`,
  });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(2500); // let the damped camera settle at p = 0
  const png = await page.locator("#welcome .discover-canvas canvas").screenshot();
  const { width, height } = await sharp(png).metadata();
  await sharp(png).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(t.file);
  console.log(t.file, `${width}x${height}`);
  await ctx.close();
}
await browser.close();
