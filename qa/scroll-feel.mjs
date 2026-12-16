/**
 * Scroll-feel check. Measures how a 600px wheel scroll plays out over time
 * on desktop (Lenis) and confirms phones keep native scrolling without
 * downloading Lenis.
 *
 *   node qa/scroll-feel.mjs [baseUrl]
 *
 * Reference (siddharthahospitality.com, GSAP ScrollSmoother smooth 1.5):
 *   ~175ms: 46%   ~450ms: 85%   ~1.1s: 99%+
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch();

// Desktop: mouse wheel, smooth scrolling expected.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.classList.contains("lenis"), null, { timeout: 5000 });
  await page.mouse.move(700, 450);
  const t0 = Date.now();
  await page.mouse.wheel(0, 600);
  const samples = [];
  for (let i = 0; i < 40; i++) {
    samples.push([Date.now() - t0, await page.evaluate(() => window.scrollY)]);
    await page.waitForTimeout(30);
  }
  const at = (ms) => samples.find(([t]) => t >= ms)?.[1] ?? 0;
  const pct = (ms) => `${Math.round((at(ms) / 600) * 100)}%`;
  console.log(`desktop lenis: 175ms ${pct(175)} | 450ms ${pct(450)} | 1100ms ${pct(1100)} | final ${Math.round(samples.at(-1)[1])}px`);

  // Anchor link glides and lands below the header.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Occasions" }).click();
  await page.waitForTimeout(250);
  const mid = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(1800);
  const end = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    top: Math.round(document.getElementById("occasions").getBoundingClientRect().top),
    hash: location.hash,
  }));
  console.log(`anchor: mid-flight y=${Math.round(mid)} -> end y=${end.y}, section top=${end.top}px, hash=${end.hash}`);
  await page.close();
}

// Phone: touch device, no Lenis download, native scrolling.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const lenisRequests = [];
  page.on("request", (r) => /lenis/i.test(r.url()) && lenisRequests.push(r.url()));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  const hasLenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
  // A JS chunk may be shared; check whether any loaded script contains Lenis code.
  const lenisInScripts = await page.evaluate(async () => {
    const srcs = [...document.scripts].map((s) => s.src).filter(Boolean);
    for (const s of srcs) {
      const t = await (await fetch(s)).text();
      if (t.includes("lenisVersion")) return s.split("/").pop();
    }
    return null;
  });
  console.log(`phone: lenis active=${hasLenis}, lenis requests=${lenisRequests.length}, lenis code in initial scripts=${lenisInScripts ?? "no"}`);
  await ctx.close();
}

await browser.close();
