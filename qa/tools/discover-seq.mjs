/**
 * Forward then reverse frames through the pinned Discover chapter (motion on, real GPU).
 * Logs, per stop: scroll progress, which caption is active, and the render mode.
 *   node qa/tools/discover-seq.mjs <url> <outDir> <width>x<height> [stops=10]
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [url, out, size, stopsArg] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const stops = Number(stopsArg ?? 10);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const mobile = width < 1024;
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "networkidle" });

const { top, range } = await page.evaluate(() => {
  const s = document.getElementById("discover");
  return { top: s.offsetTop, range: s.offsetHeight - innerHeight };
});
// Approach from above so the scene loads the way a visitor would meet it.
await page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), top - height);
await page.waitForTimeout(4000);

const state = () =>
  page.evaluate(() => {
    const s = document.getElementById("discover");
    const active = s.querySelector("[data-active]");
    const wrap = s.querySelector(".discover-canvas");
    return {
      mode: wrap ? (wrap.hasAttribute("data-ready") ? "3d" : "loading") : "still",
      caption: active?.querySelector("p.font-serif")?.textContent?.trim() ?? null,
    };
  });

const positions = Array.from({ length: stops + 1 }, (_, k) => Math.round(top + (range * k) / stops));
const log = [];
let n = 0;
for (const [dir, list] of [["fwd", positions], ["rev", [...positions].reverse()]]) {
  for (const y of list) {
    await page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), y);
    await page.waitForTimeout(1100);
    const p = +((y - top) / range).toFixed(2);
    const s = await state();
    await page.screenshot({ path: `${out}/${String(n++).padStart(2, "0")}-${dir}-p${p}.png` });
    log.push({ dir, p, ...s });
  }
}
const fwd = log.filter((l) => l.dir === "fwd");
const rev = log.filter((l) => l.dir === "rev").reverse();
const mismatches = fwd.filter((f, i) => f.caption !== rev[i].caption).map((f) => f.p);
console.log(JSON.stringify({ log, mismatches, errors }, null, 1));
await browser.close();
