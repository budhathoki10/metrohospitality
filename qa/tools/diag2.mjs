import { chromium } from "@playwright/test";
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto("http://localhost:3101", { waitUntil: "load" });
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const seen = new Map();
for (let y = 0; y < total; y += 300) {
  await page.mouse.wheel(0, 300); await page.waitForTimeout(160);
  const rows = await page.evaluate(() => [...document.querySelectorAll("[data-unveil],[data-arch]")].map((el, i) => {
    const r = el.parentElement.getBoundingClientRect(); const img = el.querySelector("img");
    return { i, id: el.parentElement.id || el.parentElement.className.slice(0,30), vis: r.top < innerHeight && r.bottom > 0, isIn: el.classList.contains("is-in"), loaded: img.complete && img.naturalWidth > 0, lazy: img.loading, cs: getComputedStyle(el).clipPath.slice(0,30) };
  }).filter(u => u.vis && (!u.isIn || !u.loaded)));
  for (const r of rows) { const k = r.i; if (!seen.has(k)) seen.set(k, []); seen.get(k).push({ ...r }); }
}
for (const [k, v] of seen) console.log(k, v[0].id, "frames:", v.length, JSON.stringify(v[0]));
await browser.close();
