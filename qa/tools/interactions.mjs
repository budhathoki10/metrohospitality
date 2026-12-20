// Interaction smoke test: does the page hydrate, and do the key controls work?
// Usage: node qa/tools/interactions.mjs <url> [width] [height]
// Pass a URL whose host is not localhost (e.g. http://metro.test:3100/, mapped to 127.0.0.1
// via --host-resolver-rules) to reproduce a tunnelled preview such as ngrok.
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:3100/";
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 900);
const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP metro.test 127.0.0.1, MAP preview.ngrok-free.app 127.0.0.1"] });
const page = await browser.newPage({ viewport: { width, height } });
const errors = [];
const failed = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
page.on("response", (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url().slice(0, 120)}`));

const results = {};
const check = async (name, fn) => {
  try {
    results[name] = await fn();
  } catch (e) {
    results[name] = `FAIL: ${e.message.split("\n")[0]}`;
  }
};

await page.goto(url, { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(2500);
await check("hydrated (motion-ok class)", () => page.evaluate(() => document.documentElement.classList.contains("motion-ok")));

await check("gallery filter People", async () => {
  const btn = page.getByRole("button", { name: /^People/ });
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await page.waitForTimeout(300);
  const pressed = await btn.getAttribute("aria-pressed");
  const tiles = await page.locator("#gallery ul > li").count();
  return `aria-pressed=${pressed} tiles=${tiles}`;
});
await check("gallery filter counts", async () => {
  const out = {};
  for (const b of await page.locator('#gallery [role="group"] button').all()) {
    await b.click();
    await page.waitForTimeout(150);
    out[(await b.innerText()).replace(/\s+/g, " ")] = await page.locator("#gallery ul > li").count();
  }
  return JSON.stringify(out);
});
await check("lightbox opens + Esc", async () => {
  await page.locator("#gallery ul > li button").first().click();
  await page.waitForTimeout(400);
  const open = await page.locator("dialog[open]").count();
  await page.keyboard.press("ArrowRight");
  const counter = await page.locator("dialog[open] [aria-live]").first().innerText().catch(() => "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);
  return `open=${open} counter="${counter.trim()}" afterClose=${await page.locator("dialog[open]").count()} focus=${focused}`;
});
await check("call dialog", async () => {
  const btn = width >= 1024 ? page.locator("header").getByRole("link", { name: /^call$/i }).first() : page.getByRole("link", { name: /call the venue/i }).first();
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await page.waitForTimeout(300);
  const open = await page.locator("dialog[open] a[href^='tel:']").count();
  await page.keyboard.press("Escape");
  return `tel links in open dialog=${open}`;
});
await check("show map", async () => {
  const btn = page.getByRole("link", { name: "Show map" }).first();
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await page.waitForTimeout(500);
  return `iframes=${await page.locator("iframe").count()}`;
});
await check("stage sequence sync", async () => {
  const out = [];
  const steps = page.locator("#celebrate ol > li");
  const n = await steps.count();
  for (let i = 0; i < n; i++) {
    await steps.nth(i).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight / 2 + el.offsetHeight / 2));
    await page.waitForTimeout(400);
    out.push(await page.evaluate(() => [...document.querySelectorAll("#celebrate .seq-img")].findIndex((e) => e.hasAttribute("data-shown"))));
  }
  return out.join(",");
});
await check("discover mode caption", async () => {
  await page.locator("#discover").scrollIntoViewIfNeeded();
  await page.waitForTimeout(6000);
  return page.locator("#discover p.absolute").last().innerText();
});

await check("anchor landing #celebrate (stable after 3D upgrade)", async () => {
  await page.goto(new URL("#celebrate", url).href, { waitUntil: "load" });
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, 40);
  const tops = [];
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(1000);
    tops.push(Math.round(await page.evaluate(() => document.getElementById("celebrate").getBoundingClientRect().top)));
  }
  return `celebrate top over 6s: ${tops.join(",")}`;
});

console.log(JSON.stringify({ url, width, results, errors: [...new Set(errors)].slice(0, 10), failed: [...new Set(failed)].slice(0, 10) }, null, 2));
await browser.close();
