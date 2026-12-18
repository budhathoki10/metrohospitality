// Section-by-section viewport captures (not full-page) so sticky/pinned states are real.
// usage: node qa/tools/before-capture.mjs <url> <outDir> <w>x<h>
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const [url, out, size] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const mobile = w < 1024;
const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("requestfailed", (r) => errors.push("FAILED " + r.url()));
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/00-load-300ms.png` });
await page.waitForTimeout(2500);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const secs = await page.evaluate(() => [...document.querySelectorAll("main > section, main section[id]")].map((s) => ({ id: s.id, top: Math.round(s.getBoundingClientRect().top + scrollY), h: Math.round(s.offsetHeight) })));
let i = 1;
for (let y = 0; y < total - h + 1; y += Math.round(h * 0.85)) {
  await page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), y);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${String(i++).padStart(2, "0")}-y${y}.png` });
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log(JSON.stringify({ w, h, total, overflow, secs, errors: errors.slice(0, 8) }));
await browser.close();
