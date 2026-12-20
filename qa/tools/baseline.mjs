// Screenshots at the six review viewports: the home page section by section (viewport shots after a
// visitor-like scroll, so reveals and lazy images have played) and the contact page in full.
// Also reports horizontal overflow per viewport.
// usage: node qa/tools/baseline.mjs <origin> <outDir> [viewport names...]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [origin, out, ...only] = process.argv.slice(2);
const VIEWPORTS = { desktop: [1440, 900], laptop: [1280, 800], tabletL: [1024, 768], tabletP: [768, 1024], mobile: [390, 844], small: [360, 800] };
const SECTIONS = ["welcome", "story", "discover", "celebrate", "stay-dine", "people", "gallery", "visit"];
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const report = {};

await Promise.all(
  Object.entries(VIEWPORTS)
    .filter(([name]) => !only.length || only.includes(name))
    .map(async ([name, [w, h]]) => {
      const mobile = w < 1024;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
      await page.goto(`${origin}/`, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/${name}-00-hero.png` });
      // Walk the page once so lazy images load and reveals play.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += Math.round(h * 0.6)) {
        await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
        await page.waitForTimeout(90);
      }
      for (const [i, id] of SECTIONS.entries()) {
        await page.evaluate((s) => document.getElementById(s)?.scrollIntoView({ behavior: "instant" }), id);
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${out}/${name}-${String(i + 1).padStart(2, "0")}-${id}.png` });
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const sectionHeights = await page.evaluate((ids) => Object.fromEntries(ids.map((s) => [s, document.getElementById(s)?.offsetHeight])), SECTIONS);
      await page.goto(`${origin}/contact`, { waitUntil: "load" });
      await page.waitForTimeout(800);
      const ch = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < ch; y += Math.round(h * 0.6)) {
        await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
        await page.waitForTimeout(80);
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${out}/${name}-contact.png`, fullPage: true });
      const contactOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      report[name] = { w, h, homeHeight: height, overflow, contactOverflow, sectionHeights, errors: [...new Set(errors)] };
      await ctx.close();
    }),
);
console.log(JSON.stringify(report, null, 1));
await browser.close();
