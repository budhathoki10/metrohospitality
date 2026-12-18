/**
 * Capture sequential viewport frames while scrolling a page (real rendering, motion on).
 *   node qa/tools/scroll-frames.mjs <url> <outDir> <width>x<height> [stepFraction=0.85] [maxFrames=40]
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [url, out, size, stepArg, maxArg] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const step = Number(stepArg ?? 0.85);
const max = Number(maxArg ?? 40);
await mkdir(out, { recursive: true });
const gpu = process.env.GPU === "1";
const browser = await chromium.launch({ args: gpu ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const mobile = width < 1024;
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let i = 0;
for (let y = 0; y < total && i < max; y += Math.round(height * step), i++) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${String(i).padStart(2, "0")}-${y}.png` });
}
console.log(JSON.stringify({ total, frames: i, errors }, null, 1));
await browser.close();
