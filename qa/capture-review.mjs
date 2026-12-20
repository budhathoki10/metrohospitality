import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3101";
const label = process.argv[3] ?? "after";
const folder = `qa/screenshots/review-${label}`;
await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ reducedMotion: "reduce" });
const page = await context.newPage();
const evidence = [];
for (const [width, height] of [[1440,900],[1920,1080],[768,1024],[390,844],[320,844]]) {
  await page.setViewportSize({ width, height });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator("img").evaluateAll(images => images.forEach(img => img.loading = "eager"));
  await page.waitForFunction(() => [...document.images].every(img => img.complete));
  await page.screenshot({ path: `${folder}/home-${width}.png`, fullPage: true });
  await page.screenshot({ path: `${folder}/hero-${width}.png` });
  evidence.push(await page.evaluate(({width,height}) => ({width,height,scrollHeight:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,navSize:getComputedStyle(document.querySelector('.desktop-nav a')).fontSize,bodySize:getComputedStyle(document.querySelector('.hero-copy p')).fontSize,images:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.alt)}), {width,height}));
}
await writeFile(`qa/review-${label}.json`, JSON.stringify({base,label,evidence},null,2));
await browser.close();
console.log(`Captured ${label}: five viewports, full-page and hero screenshots.`);
