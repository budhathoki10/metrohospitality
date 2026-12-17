/**
 * Full-page screenshots of the home page below the hero, desktop and phone,
 * with reveals forced visible.  node qa/full-page.mjs [baseUrl] [outDir]
 */
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "qa/screenshots";
const browser = await chromium.launch();
for (const [name, viewport, mobile] of [["desktop", { width: 1440, height: 900 }, false], ["phone", { width: 390, height: 844 }, true]]) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((t) => window.scrollTo(0, t), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(800);
  const top = await page.evaluate(() => { const s = document.querySelector("section.hero"); return s.offsetTop + s.offsetHeight; });
  await page.screenshot({ path: `${out}/rest-${name}.png`, fullPage: true, clip: { x: 0, y: top, width: viewport.width, height: h - top } });
  console.log(name, h - top);
  await ctx.close();
}
await browser.close();
