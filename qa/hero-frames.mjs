/**
 * Visual QA for the 3D hero: screenshots at the start, the map view and the
 * gate view, on desktop and on a phone, plus console errors.
 *
 *   node qa/hero-frames.mjs [baseUrl] [outDir]
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "qa/screenshots";
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const views = [
  { name: "desktop", viewport: { width: 1440, height: 900 }, mobile: false },
  { name: "phone", viewport: { width: 390, height: 844 }, mobile: true },
];
for (const v of views) {
  const ctx = await browser.newContext({ viewport: v.viewport, deviceScaleFactor: v.mobile ? 2 : 1, isMobile: v.mobile, hasTouch: v.mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForSelector(".hero-canvas[data-ready]", { timeout: 30000 }).catch(() => errors.push("3D never became ready"));
  for (const p of [0, 0.45, 0.97]) {
    await page.evaluate((p) => {
      const s = document.querySelector("section.hero");
      const travel = s.offsetHeight - innerHeight;
      window.scrollTo(0, s.offsetTop + travel * p);
    }, p);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${out}/hero-${v.name}-${Math.round(p * 100)}.png` });
  }
  console.log(v.name, errors.length ? errors : "no errors");
  await ctx.close();
}
await browser.close();
