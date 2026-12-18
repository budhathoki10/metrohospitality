// usage: node qa/tools/shot.mjs <url> <out.png> <w>x<h> [scrollY|#selector] [wait ms]
import { chromium } from "@playwright/test";
const [url, out, size, at, wait = "2500"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const mobile = w < 1024;
const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(Number(wait));
if (at) {
  if (at.startsWith("#")) await page.evaluate((id) => { const el = document.querySelector(id); scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: "instant" }); }, at);
  else await page.evaluate((y) => scrollTo({ top: +y, behavior: "instant" }), at);
  await page.waitForTimeout(1800);
}
await page.screenshot({ path: out });
if (errs.length) console.log("errors", errs);
await browser.close();
