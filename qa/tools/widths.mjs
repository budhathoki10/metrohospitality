// Full-page screenshots of a route at the required widths (production build, GPU WebGL).
// usage: node qa/tools/widths.mjs <url> <outDir> [reduced]
import { chromium } from "@playwright/test";
import fs from "node:fs";
const [url, out, reduced] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const report = [];
for (const w of widths) {
  const h = w < 768 ? 844 : w < 1280 ? 1024 : w < 1920 ? 900 : 1080;
  const mobile = w < 1024;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url, { waitUntil: "networkidle" });
  // Walk the page so lazy images and reveals run, then return to the top.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.7)) {
    await page.evaluate((t) => window.scrollTo(0, t), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/top-${w}.png` });
  report.push({ w, h, overflow, errors: errors.slice(0, 3) });
  await ctx.close();
}
console.log(JSON.stringify(report));
await browser.close();
