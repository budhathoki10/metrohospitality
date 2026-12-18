// Transfer sizes: what the home page downloads at load, and what the 3D chapter adds when approached.
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [label, w, h, mobile] of [["desktop 1440", 1440, 900, false], ["phone 390", 390, 844, true]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
  const rows = [];
  page.on("response", async (r) => { try { const b = await r.body(); rows.push({ url: r.url(), type: r.request().resourceType(), bytes: b.length }); } catch {} });
  await page.goto("http://localhost:3101/", { waitUntil: "networkidle" });
  const atLoad = rows.splice(0);
  const top = await page.evaluate(() => document.getElementById("discover").offsetTop);
  await page.mouse.wheel(0, 200);
  await page.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), top);
  await page.waitForTimeout(9000);
  const sum = (a, f = () => true) => Math.round(a.filter(f).reduce((s, r) => s + r.bytes, 0) / 1024);
  const is3d = (r) => /models\/durbar|draco/.test(r.url);
  console.log(label, "| at load KB: total", sum(atLoad), "js", sum(atLoad, (r) => r.type === "script"), "images", sum(atLoad, (r) => r.type === "image"), "fonts", sum(atLoad, (r) => r.type === "font"), "| 3D at load:", sum(atLoad, is3d), "KB");
  console.log("   on approaching Discover: total", sum(rows), "KB; model+lightmaps+sprites+decoder", sum(rows, is3d), "KB; extra JS (scene chunk)", sum(rows, (r) => r.type === "script"), "KB");
  await page.close();
}
await browser.close();
