/**
 * Captures the venue walk at each chapter, on desktop and phone, to review
 * the pinned frame, the photo changes and the day-to-night shift.
 *
 *   node qa/scene-frames.mjs <outDir> [baseUrl]
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const out = process.argv[2] ?? "qa/screenshots/scene";
const base = process.argv[3] ?? "http://localhost:3100";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();

for (const vp of [
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "phone", width: 390, height: 844, mobile: true },
]) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.mobile ? 2 : 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const chapterCount = await page.locator("[data-chapter]").count();
  for (let i = 0; i < chapterCount; i++) {
    // Scroll gradually so the header's hide-on-scroll and the reveals behave as for a person.
    // Same reading line as SceneDriver: mid-screen on desktop, mid lower area on phones.
    const target = await page.locator("[data-chapter]").nth(i).evaluate((el, mobile) => {
      const vh = window.innerHeight;
      let line = vh / 2;
      if (mobile) {
        const pin = document.querySelector("[data-scene-pin]").getBoundingClientRect();
        line = pin.height + (vh - pin.height) * 0.45;
      }
      return window.scrollY + el.getBoundingClientRect().top - line + 60;
    }, vp.mobile);
    const from = await page.evaluate(() => window.scrollY);
    const steps = 8;
    for (let s = 1; s <= steps; s++) {
      await page.evaluate((y) => window.scrollTo(0, y), from + ((target - from) * s) / steps);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1700);
    const state = await page.evaluate(() => {
      const scene = document.getElementById("venue");
      return { active: scene.dataset.active, tone: scene.dataset.tone, caption: scene.querySelector("[data-scene-caption]").textContent };
    });
    console.log(`${vp.name} chapter ${i + 1}: active=${state.active} tone=${state.tone} caption="${state.caption}"`);
    await page.screenshot({ path: `${out}/${vp.name}-${i + 1}.png` });
  }
  await ctx.close();
}
await browser.close();
