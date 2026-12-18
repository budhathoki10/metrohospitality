// Viewport shot at the top of each named section after slow scrolling (so reveals have played).
// usage: node qa/tools/sections.mjs <url> <outDir> <w>x<h> id1,id2,...
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const [url, out, size, ids] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const mobile = w < 1024;
const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(1500);
for (const id of ids.split(",")) {
  const [sel, off = "0"] = id.split("+");
  const top = await page.evaluate((s) => { const el = document.getElementById(s); return el.getBoundingClientRect().top + scrollY; }, sel);
  const target = Math.max(0, top - 76 + Number(off));
  // approach in steps, the way a visitor would
  const from = await page.evaluate(() => scrollY);
  const steps = 8;
  for (let i = 1; i <= steps; i++) { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from + ((target - from) * i) / steps); await page.waitForTimeout(120); }
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/${sel}${off !== "0" ? "-" + off : ""}.png` });
}
await browser.close();
