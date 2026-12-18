// Time-to-3D under software (SwiftShader) vs GPU WebGL, parked inside the chapter.
import { chromium } from "@playwright/test";
const [gpu, size = "1440x900"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const browser = await chromium.launch({ args: gpu === "gpu" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : [] });
const mobile = w < 1024;
const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
await page.goto("http://localhost:3101", { waitUntil: "load" });
const top = await page.evaluate(() => document.getElementById("discover").offsetTop);
const t0 = Date.now();
await page.evaluate((t) => scrollTo({ top: t - innerHeight * 1.2, behavior: "instant" }), top);
let mode = "still";
for (let i = 0; i < 80; i++) {
  mode = await page.evaluate(() => { const c = document.querySelector(".discover-canvas"); return c ? (c.hasAttribute("data-ready") ? "3d" : "loading") : "still"; });
  if (i === 6) await page.evaluate((t) => scrollTo({ top: t + 300, behavior: "instant" }), top);
  if (mode === "3d") break;
  await page.waitForTimeout(500);
}
console.log(gpu, size, "mode:", mode, "after", Date.now() - t0, "ms", errs.slice(0, 3));
if (mode === "3d") {
  // measure frame cost: scroll through the chapter, count frames drawn
  const fps = await page.evaluate(async (t) => {
    let n = 0; const s = performance.now(); let raf;
    const loop = () => { n++; raf = requestAnimationFrame(loop); }; loop();
    for (let k = 0; k < 40; k++) { scrollTo({ top: t + k * 60, behavior: "instant" }); await new Promise((r) => setTimeout(r, 50)); }
    cancelAnimationFrame(raf); return Math.round((n / (performance.now() - s)) * 1000);
  }, top + 300);
  console.log("raf rate while scrolling in chapter:", fps);
}
await browser.close();
