/**
 * Visual QA: full-page screenshots of every route at every target width,
 * plus console-error and horizontal-overflow checks.
 *
 *   node qa/screenshots.mjs [baseUrl]   (default http://localhost:3100)
 *
 * Output: qa/screenshots/<route>-<width>.png
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const widths = [375, 390, 430, 768, 1280, 1440];
const heights = { 375: 812, 390: 844, 430: 932, 768: 1024, 1280: 800, 1440: 900 };
const routes = [
  { name: "home", path: "/" },
  { name: "contact", path: "/contact" },
  { name: "404", path: "/this-page-does-not-exist" },
];

await mkdir("qa/screenshots", { recursive: true });
const browser = await chromium.launch();
let problems = 0;

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: heights[width] },
    deviceScaleFactor: width < 1024 ? 2 : 1,
    isMobile: width < 1024,
    hasTouch: width < 1024,
  });
  for (const route of routes) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => {
      // The 404 route's own document legitimately returns status 404.
      if (route.name === "404" && m.text().includes("status of 404")) return;
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(base + route.path, { waitUntil: "networkidle" });
    // Scroll through so lazy images load and reveals settle.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(heights[width] * 0.7)) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(400);

    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const offenders = [];
      if (doc.scrollWidth > doc.clientWidth) {
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.right > doc.clientWidth + 1 && r.width > 0) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          if (offenders.length > 5) break;
        }
      }
      return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
    });

    await page.screenshot({ path: `qa/screenshots/${route.name}-${width}.png`, fullPage: true });

    const status = [];
    if (overflow.scrollWidth > overflow.clientWidth) status.push(`OVERFLOW ${overflow.scrollWidth}>${overflow.clientWidth} ${overflow.offenders.join(", ")}`);
    if (errors.length) status.push(`CONSOLE ${errors.join(" | ")}`);
    if (status.length) problems++;
    console.log(`${route.name.padEnd(8)} ${String(width).padStart(4)}  ${status.length ? status.join("  ") : "ok"}`);
    await page.close();
  }
  await context.close();
}

await browser.close();
console.log(problems ? `\n${problems} page(s) with problems` : "\nAll pages ok");
process.exitCode = problems ? 1 : 0;
