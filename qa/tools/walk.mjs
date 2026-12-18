/**
 * Viewport screenshots stepping down a whole page, for section-by-section review.
 * node qa/tools/walk.mjs <url> <outDir> <width> <height> [reduced]
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
const [url, out, w, h, reduced] = process.argv.slice(2);
const width = +w, height = +h, mobile = width < 1024;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? "reduce" : "no-preference" });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "networkidle" });
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const step = Math.round(height * 0.92);
let i = 0;
for (let y = 0; y < total; y += step) {
  await page.evaluate((t) => window.scrollTo(0, t), y);
  await page.waitForTimeout(reduced ? 350 : 900);
  await page.screenshot({ path: `${out}/${String(i++).padStart(3, "0")}.png` });
}
console.log(`${i} frames, page height ${total}`);
await browser.close();
