import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/content/site";

const isMobile = (name: string) => name === "mobile";

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
}

/** Headless Chromium renders WebGL in software; tests that are not about the 3D chapter skip it. */
async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
}

test.describe("structure and SEO", () => {
  test("home has one h1, metadata and valid JSON-LD", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Where every moment");
    await expect(page).toHaveTitle(/Metro Hospitality, Tulsipur/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Doghare, Tulsipur-9, Dang/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);

    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld["@type"]).toBe("EventVenue");
    expect(ld.geo.latitude).toBe(site.geo.latitude);
    expect(ld.telephone).toHaveLength(site.phones.length);
    // Only verified facts: no ratings, prices or capacity.
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.priceRange).toBeUndefined();
    expect(ld.maximumAttendeeCapacity).toBeUndefined();
  });

  test("home presents its eight chapters in order", async ({ page }) => {
    await page.goto("/");
    const ids = await page.locator("main > section[id]").evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(["welcome", "story", "celebrate", "stay-dine", "people", "gallery", "visit"]);
  });

  test("contact page has its own title and canonical", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("h1")).toContainText("Plan your");
    await expect(page).toHaveTitle(/^Contact \| Metro Hospitality/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/contact$/);
  });

  test("sitemap, robots, manifest, icons and OG image respond", async ({ request }) => {
    for (const path of ["/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/icon.png", "/apple-icon.png", "/opengraph-image.jpg"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
    }
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/contact");
  });

  test("unknown routes render the branded 404", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1")).toContainText("doesn't lead");
    await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });
});

test.describe("honest, contact-only experience", () => {
  test("no page offers or implies online booking", async ({ page }) => {
    for (const path of ["/", "/contact"]) {
      await page.goto(path);
      const text = (await page.locator("body").innerText()).toLowerCase();
      expect(text, path).not.toMatch(/book now|book online|reserve now|booking confirmed|reservation confirmed|add to cart/);
      await expect(page.locator("form")).toHaveCount(0);
    }
  });

  test("no invented figures: capacities, prices or ratings", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/\b\d{2,4}\s*(guests|people|pax|seats)\b/i);
    expect(text).not.toMatch(/(rs\.?|npr|रु)\s*\d/i);
    expect(text).not.toMatch(/★|\b\d(\.\d)?\s*\/\s*5\b/);
  });

  test("every phone number is a valid tel: link", async ({ page }) => {
    await page.goto("/contact");
    const hrefs = await page.locator('main a[href^="tel:"]').evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    const unique = [...new Set(hrefs)];
    expect(unique).toHaveLength(site.phones.length);
    for (const h of unique) expect(h).toMatch(/^tel:\+977\d{8,10}$/);
    expect(unique).toContain("tel:+97782416155");
  });

  test("WhatsApp, directions and social links are correct and open safely", async ({ page }) => {
    await page.goto("/");
    const wa = page.locator('a[href^="https://wa.me/"]');
    expect(await wa.count()).toBeGreaterThanOrEqual(3);
    for (const href of await wa.evaluateAll((els) => els.map((e) => e.getAttribute("href")!))) {
      expect(href.startsWith(`https://wa.me/977${site.whatsapp.digits}`)).toBe(true);
      expect(new URL(href).searchParams.get("text")).toMatch(/^Namaste!/);
    }
    const external = page.locator('a[target="_blank"]');
    for (const rel of await external.evaluateAll((els) => els.map((e) => e.getAttribute("rel")))) {
      expect(rel).toContain("noopener");
    }
    await expect(page.locator(`a[href="${site.links.facebook}"]`).first()).toBeAttached();
    await expect(page.locator(`a[href="${site.links.instagram}"]`).first()).toBeAttached();
    await expect(page.locator('a[href*="google.com/maps/dir/?api=1&destination=28.1333106,82.2871171"]').first()).toBeAttached();
  });

  test("rooms and menus ask a pre-filled WhatsApp question", async ({ page }) => {
    await page.goto("/");
    for (const topic of ["the residency rooms", "the lounge and catering menus"]) {
      await expect(page.locator(`#stay-dine a[href^="https://wa.me/"][href*="${encodeURIComponent(topic)}"]`)).toHaveCount(1);
    }
  });

  test("internal links all resolve", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!))]);
    for (const href of hrefs) {
      const [path, hash] = href.split("#");
      if (path) {
        const res = await request.get(path);
        expect(res.status(), href).toBe(200);
      }
      if (hash && (!path || path === "/")) await expect(page.locator(`#${hash}`), href).toBeAttached();
    }
  });
});

test.describe("interactions", () => {
  test("call sheet lists every number and closes with Escape", async ({ page }, info) => {
    await page.goto("/");
    await page.locator("#celebrate").scrollIntoViewIfNeeded();
    const trigger = page.locator("#celebrate").getByRole("link", { name: "Call the venue" });
    // A tel: link (works without JavaScript) that opens the chooser once hydrated.
    await expect(trigger).toHaveAttribute("href", /^tel:/);
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Call Metro Hospitality" });
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('a[href^="tel:"]')).toHaveCount(site.phones.length);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    if (!isMobile(info.project.name)) await expect(trigger).toBeFocused();
  });

  test("lightbox opens from a photo, navigates with arrow keys and closes", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/");
    await page.locator("#people").getByRole("button", { name: "View larger: The team at reception" }).click();
    await expect(page.getByRole("dialog", { name: "The team at reception" })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("dialog", { name: "At the coffee counter" })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("dialog", { name: "The banquet lawn" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("dialog", { name: "At the coffee counter" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("gallery filters, and the lightbox browses within the filter", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/");
    const gallery = page.locator("#gallery");
    await gallery.scrollIntoViewIfNeeded();
    const tiles = gallery.locator("ul > li");
    const all = await tiles.count();
    expect(all).toBeGreaterThanOrEqual(15);
    await gallery.getByRole("button", { name: /^People/ }).click();
    await expect(gallery.getByRole("button", { name: /^People/ })).toHaveAttribute("aria-pressed", "true");
    await expect(tiles).toHaveCount(2);
    await tiles.first().getByRole("button").click();
    const box = page.locator("dialog[open]");
    await expect(box.getByText("1 / 2")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(box.getByText("2 / 2")).toBeVisible();
    await page.keyboard.press("Escape");
    await gallery.getByRole("button", { name: /^All/ }).click();
    await expect(tiles).toHaveCount(all);
  });

  test("map loads only on request", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("iframe")).toHaveCount(0);
    // A Google Maps link without JavaScript; loads the embed in place once hydrated.
    await page.getByRole("link", { name: "Show map" }).click();
    await expect(page.locator("iframe")).toHaveAttribute("src", /google\.com\/maps\?q=28\.1333106,82\.2871171/);
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("desktop nav marks the current page and chapter", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop navigation only");
    await disableWebGL(page);
    await page.goto("/contact");
    // Contact is the header's primary action ("Plan your event"), not repeated in the chapter nav.
    await expect(page.locator("header").getByRole("link", { name: "Plan your event" })).toHaveAttribute("aria-current", "page");
    await page.goto("/");
    await page.evaluate(() => document.getElementById("stay-dine")!.scrollIntoView());
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Stay & dine" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("header is a solid ivory bar from the first paint, so the logo and nav keep their contrast", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/");
    const header = page.locator("header").first();
    const alpha = () =>
      header.evaluate((el) => {
        const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)!.map(Number);
        return m[3] ?? 1;
      });
    expect(await alpha()).toBeGreaterThanOrEqual(0.9);
    await page.evaluate(() => window.scrollTo(0, document.getElementById("story")!.offsetTop + 200));
    await page.evaluate(() => window.scrollTo(0, document.getElementById("story")!.offsetTop + 100));
    expect(await alpha()).toBeGreaterThanOrEqual(0.9);
  });

  test("mobile menu opens, navigates and closes", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "mobile menu only");
    await disableWebGL(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: /Celebrate/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#celebrate$/);
    await page.getByRole("button", { name: "Menu" }).click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("mobile action bar appears only after the hero actions scroll away", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "mobile bar only");
    await disableWebGL(page);
    await page.goto("/");
    const bar = page.getByRole("navigation", { name: "Quick contact", includeHidden: true });
    await expect(bar).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, document.getElementById("story")!.offsetTop + 200));
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: /Directions/ })).toHaveAttribute("href", /destination=28\.1333106/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).toBeHidden();
  });
});

test.describe("Discover (3D chapter)", () => {
  async function scrollDiscoverTo(page: Page, p: number) {
    await page.evaluate((p) => {
      const s = document.getElementById("welcome")!;
      window.scrollTo(0, s.offsetTop + (s.offsetHeight - window.innerHeight) * p);
    }, p);
  }
  const activeCaption = (page: Page) => page.locator("#welcome .discover-step[data-active]").locator("h1, h2");

  test("the opening paints before any 3D is requested: the model waits for the load event", async ({ page }) => {
    const glb: number[] = [];
    page.on("request", (r) => {
      if (/\.glb$|draco/.test(r.url())) glb.push(Date.now());
    });
    let loadedAt = 0;
    page.on("load", () => (loadedAt = Date.now()));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(page.locator("#welcome picture img")).toHaveJSProperty("complete", true);
    await expect.poll(() => glb.length, { timeout: 15_000 }).toBeGreaterThan(0);
    expect(loadedAt).toBeGreaterThan(0);
    expect(Math.min(...glb)).toBeGreaterThanOrEqual(loadedAt);
  });

  test("captions follow the scroll, forwards and back", async ({ page }) => {
    await page.goto("/");
    // The walk-through (and its scroll travel) only exists once the 3D scene is on its way.
    await page.mouse.wheel(0, 200);
    await expect(page.locator("#welcome .discover-canvas")).toBeAttached({ timeout: 20_000 });
    for (const [p, text] of [
      [0.05, "Your family's big day, at Metro Durbar."],
      [0.38, "Lawns on either side"],
      [0.62, "Metro Hall, under the balcony."],
      [0.97, "Then the red carpet goes down."],
      [0.38, "Lawns on either side"],
    ] as const) {
      await scrollDiscoverTo(page, p);
      await expect(activeCaption(page)).toContainText(text);
    }
  });

  test("without WebGL a single labelled still screen stands in: no pinning, no scroll instruction", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/");
    await page.mouse.wheel(0, 200);
    await page.evaluate(() => document.getElementById("welcome")!.scrollIntoView());
    await page.waitForTimeout(800);
    const discover = page.locator("#welcome");
    await expect(discover.locator("canvas")).toHaveCount(0);
    await expect(discover).toContainText("Metro Durbar in 3D, modelled from the venue's photographs.");
    await expect(discover).not.toContainText(/scroll/i);
    const { height, viewport } = await discover.evaluate((el) => ({ height: (el as HTMLElement).offsetHeight, viewport: window.innerHeight }));
    expect(height).toBeLessThanOrEqual(Math.max(viewport, 576) + 1);
    await expect(discover.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(discover.getByRole("link", { name: "Plan your event" })).toBeVisible();
  });

  test("with reduced motion the 3D scene is never downloaded", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const glb: string[] = [];
    page.on("request", (r) => {
      if (/\.glb$/.test(r.url())) glb.push(r.url());
    });
    await page.goto("http://localhost:3100/");
    await page.evaluate(() => document.getElementById("welcome")!.scrollIntoView());
    await page.waitForTimeout(2000);
    await expect(page.locator("#welcome canvas")).toHaveCount(0);
    expect(glb).toEqual([]);
    await context.close();
  });

  test("with WebGL, the live scene loads and takes over from the poster", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "one software-WebGL run is enough");
    test.setTimeout(90_000);
    await page.goto("/");
    await scrollDiscoverTo(page, 0);
    await expect(page.locator("#welcome canvas")).toBeAttached({ timeout: 20_000 });
    await expect(page.locator("#welcome .discover-canvas[data-ready]")).toBeAttached({ timeout: 60_000 });
  });
});

test.describe("celebrate", () => {
  test("the stage frame follows the caption in view (desktop)", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "pinned frame is desktop only");
    await disableWebGL(page);
    await page.goto("/");
    const steps = page.locator("#celebrate ol > li");
    await expect(steps).toHaveCount(4);
    for (const i of [0, 2, 3, 1]) {
      await steps.nth(i).evaluate((el) => {
        const r = el.getBoundingClientRect();
        window.scrollTo(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2);
      });
      // The frame follows on the next animation frame, so poll rather than read once.
      await expect
        .poll(() => page.locator("#celebrate .seq-img").evaluateAll((els) => els.findIndex((e) => e.hasAttribute("data-shown"))))
        .toBe(i);
      await expect(page.locator("#celebrate .seq-img[data-shown]")).toHaveCount(1);
    }
  });
});

test.describe("celebrate sequence stays in step under stress", () => {
  const shownIndex = (page: Page) =>
    page.locator("#celebrate .seq-img").evaluateAll((els) => els.findIndex((e) => e.hasAttribute("data-shown")));
  const centreStep = (page: Page, i: number) =>
    page.locator("#celebrate ol > li").nth(i).evaluate((el) => {
      const r = el.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2);
    });

  test("rapid jumps, reverse scrolling and a resize never leave the photograph behind the caption", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "pinned frame is desktop only");
    await disableWebGL(page);
    await page.goto("/");
    for (const i of [3, 0, 2, 1, 3, 2, 0, 1]) {
      await centreStep(page, i);
      await expect.poll(() => shownIndex(page)).toBe(i);
    }
    await page.setViewportSize({ width: 1100, height: 700 });
    await centreStep(page, 2);
    await expect.poll(() => shownIndex(page)).toBe(2);
    await page.setViewportSize({ width: 1440, height: 900 });
    await centreStep(page, 1);
    await expect.poll(() => shownIndex(page)).toBe(1);
  });

  test("on phones every caption carries its own photograph", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "phone layout only");
    await disableWebGL(page);
    await page.goto("/");
    const steps = page.locator("#celebrate ol > li");
    await expect(steps).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(steps.nth(i).locator("img")).toHaveCount(1);
  });
});

test.describe("scrolling", () => {
  test.beforeEach(async ({ page }) => disableWebGL(page));

  test("smooth scrolling runs on mouse devices only, and never ships to phones", async ({ page }, info) => {
    await page.goto("/");
    if (isMobile(info.project.name)) {
      await page.waitForTimeout(1500);
      await expect(page.locator("html")).not.toHaveClass(/lenis/);
      expect(await page.evaluate(() => "lenisVersion" in window)).toBe(false);
    } else {
      await expect(page.locator("html")).toHaveClass(/lenis/, { timeout: 5000 });
    }
  });

  test("with reduced motion, smooth scrolling stays off", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    await page.waitForTimeout(1500);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    await context.close();
  });

  test("chapter links glide to the chapter and land below the header", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop navigation");
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/, { timeout: 5000 });
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Celebrate" }).click();
    await expect(page).toHaveURL(/#celebrate$/);
    await expect
      .poll(async () => Math.round(await page.locator("#celebrate").evaluate((el) => el.getBoundingClientRect().top)), { timeout: 10000 })
      // Exactly the header height (76px): no strip of the previous chapter above the heading.
      .toBe(76);
  });

  test("header hides while scrolling down and returns when scrolling up", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header").first();
    const top = () => header.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    for (const y of [400, 900, 1400]) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(80);
    }
    await expect.poll(top).toBeLessThan(-40);
    await page.evaluate(() => window.scrollTo(0, 1100));
    await expect.poll(top).toBe(0);
  });

  test("no horizontal overflow on any page", async ({ page }) => {
    for (const path of ["/", "/contact", "/no-such-page"]) {
      await page.goto(path);
      await scrollThrough(page);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("accessibility", () => {
  for (const path of ["/", "/contact", "/no-such-page"]) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await disableWebGL(page);
      await page.goto(path);
      await scrollThrough(page);
      // Scan from the top: the fixed mobile contact bar is hidden there.
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }

  test("every image has alt text, and empty alt only where something else names it", async ({ page }) => {
    await disableWebGL(page);
    await page.goto("/");
    const missing = await page.locator("img").evaluateAll((imgs) => imgs.filter((i) => !i.hasAttribute("alt")).length);
    expect(missing).toBe(0);
    const unnamed = await page
      .locator("img[alt='']")
      .evaluateAll(
        (imgs) =>
          imgs.filter((i) => !i.closest("button[aria-label]") && !i.closest("[aria-hidden='true']") && !i.closest(".discover-still"))
            .length,
      );
    expect(unnamed).toBe(0);
  });

  test("with reduced motion, all content is visible without scrolling animations", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    await expect(page.locator("html")).not.toHaveClass(/motion-ok/);
    const hidden = await page
      .locator("[data-rise],[data-unveil],[data-arch],[data-lines] .line > span")
      .evaluateAll((els) =>
        els.filter((e) => {
          const s = getComputedStyle(e);
          return s.opacity !== "1" || (s.clipPath !== "none" && s.clipPath !== "") || (s.transform !== "none" && s.transform !== "");
        }).length,
      );
    expect(hidden).toBe(0);
    await context.close();
  });
});
