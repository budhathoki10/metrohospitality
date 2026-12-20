// Screenshots of the 3D opening at fixed scroll progress values, forwards then backwards, once the
// live scene is ready. usage: node qa/tools/opening-seq.mjs <origin> <outDir> <w>x<h>
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [origin, out, size] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
await mkdir(out, { recursive: true });
const mobile = w < 1024;
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=metal"] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.screenshot({ path: `${out}/${w}-00-first-paint.png` });
await page.waitForSelector("#welcome .discover-canvas[data-ready]", { timeout: 90_000 });
await page.waitForTimeout(1200);
const go = async (p) => {
  await page.evaluate((p) => {
    const s = document.getElementById("welcome");
    scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * p);
  }, p);
  await page.waitForTimeout(1600);
};
const seq = [0, 0.15, 0.38, 0.62, 0.8, 1, 0.38];
for (const [i, p] of seq.entries()) {
  await go(p);
  await page.screenshot({ path: `${out}/${w}-${String(i + 1).padStart(2, "0")}-p${p}.png` });
}
console.log(JSON.stringify({ size, errors }));
await browser.close();
