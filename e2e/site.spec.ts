import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/content/site";
import { occasions } from "../src/content/occasions";

const isMobile = (name: string) => name === "mobile";

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
}

test.describe("structure and SEO", () => {
  test("home has one h1, metadata and valid JSON-LD", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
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

  test("contact page has its own title and canonical", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("h1")).toHaveText("Get in touch");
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
    expect(await wa.count()).toBeGreaterThan(occasions.length);
    for (const href of await wa.evaluateAll((els) => els.map((e) => e.getAttribute("href")!))) {
      expect(href.startsWith(`https://wa.me/977${site.whatsapp.digits}`)).toBe(true);
    }
    const external = page.locator('a[target="_blank"]');
    for (const rel of await external.evaluateAll((els) => els.map((e) => e.getAttribute("rel")))) {
      expect(rel).toContain("noopener");
    }
    await expect(page.locator(`a[href="${site.links.facebook}"]`).first()).toBeAttached();
    await expect(page.locator(`a[href="${site.links.instagram}"]`).first()).toBeAttached();
    await expect(page.locator('a[href*="google.com/maps/dir/?api=1&destination=28.1333106,82.2871171"]').first()).toBeAttached();
  });

  test("each part of the venue asks a pre-filled WhatsApp question", async ({ page }) => {
    await page.goto("/");
    // services.ts imports photos, which Playwright cannot load: the five are listed here.
    const expected = {
      banquet: "the banquet hall and lawn",
      restaurant: "the restaurant and catering menus",
      residency: "the residency rooms",
      coffee: "the coffee shop",
      park: "the children's park",
    };
    await expect(page.locator("#under-one-roof a[data-service]")).toHaveCount(Object.keys(expected).length);
    for (const [id, topic] of Object.entries(expected)) {
      const href = (await page.locator(`a[data-service="${id}"]`).getAttribute("href"))!;
      expect(new URL(href).searchParams.get("text")).toContain(`ask about ${topic}`);
    }
  });

  test("each occasion asks a pre-filled WhatsApp question", async ({ page }) => {
    await page.goto("/");
    const list = page.locator("#occasions a[data-occasion]");
    await expect(list).toHaveCount(occasions.length);
    for (const o of occasions) {
      const link = page.locator(`#occasions a[data-occasion="${o.name}"]`);
      const text = new URL((await link.getAttribute("href"))!).searchParams.get("text")!;
      expect(text).toContain(`ask about holding a ${o.name.toLowerCase()}`);
    }
  });

  test("internal links all resolve", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!))]);
    for (const href of hrefs) {
      const res = await request.get(href.split("#")[0] || "/");
      expect(res.status(), href).toBe(200);
    }
    for (const id of ["venue", "under-one-roof", "occasions", "visit"]) await expect(page.locator(`#${id}`)).toBeAttached();
  });
});

test.describe("interactions", () => {
  test("call sheet lists every number and closes with Escape", async ({ page }, info) => {
    await page.goto("/");
    const trigger = page.locator("#primary-actions").getByRole("button", { name: "Call us" });
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Call Metro Hospitality" });
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('a[href^="tel:"]')).toHaveCount(site.phones.length);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    if (!isMobile(info.project.name)) await expect(trigger).toBeFocused();
  });

  test("lightbox opens, navigates with arrow keys and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /View all 14 photos/ }).click();
    const box = page.getByRole("dialog", { name: "The courtyard at dusk" });
    await expect(box).toBeVisible();
    await expect(box.getByText("1 / 14")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("dialog", { name: "The banquet entrance" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("dialog", { name: "The team at reception" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("tapping a section photo opens it in the lightbox", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View larger: The team at reception" }).click();
    await expect(page.getByRole("dialog", { name: "The team at reception" })).toBeVisible();
  });

  test("map loads only on request", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByRole("button", { name: "Show map" }).click();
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

  test("desktop nav marks the current page and section", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop navigation only");
    await page.goto("/contact");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" })).toHaveAttribute("aria-current", "page");
    await page.goto("/");
    await page.locator("#occasions").scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById("occasions")!.scrollIntoView());
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Occasions" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("mobile menu opens, navigates and closes", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "mobile menu only");
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: /Occasions/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#occasions$/);
    await page.getByRole("button", { name: "Menu" }).click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("mobile action bar appears only after the hero actions scroll away", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "mobile bar only");
    await page.goto("/");
    const bar = page.getByRole("navigation", { name: "Quick contact", includeHidden: true });
    await expect(bar).toBeHidden();
    // The hero's actions stay on its sticky stage until the hero has scrolled past.
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(200);
    await expect(bar).toBeHidden();
    await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>("section.hero")!;
      window.scrollTo(0, hero.offsetTop + hero.offsetHeight + 200);
    });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: /Directions/ })).toHaveAttribute("href", /destination=28\.1333106/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).toBeHidden();
  });
});

test.describe("3D hero", () => {
  async function scrollHeroTo(page: Page, p: number) {
    await page.evaluate((p) => {
      const hero = document.querySelector<HTMLElement>("section.hero")!;
      window.scrollTo(0, hero.offsetTop + (hero.offsetHeight - window.innerHeight) * p);
    }, p);
  }

  test("the headline and contact actions render before any 3D code", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(page.locator("#primary-actions").getByRole("button", { name: "Call us" })).toBeInViewport();
    await expect(page.locator(".hero-poster svg")).toBeAttached();
  });

  test("the copy moves through three beats as the visitor scrolls", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("section.hero");
    for (const [p, beat] of [
      [0, "0"],
      [0.45, "1"],
      [0.95, "2"],
      [0.1, "0"],
    ] as const) {
      await scrollHeroTo(page, p);
      await expect(hero).toHaveAttribute("data-beat", beat);
    }
  });

  test("with reduced motion the 3D scene is never downloaded", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    await page.waitForTimeout(2500);
    await expect(page.locator(".hero-canvas")).toHaveCount(0);
    await expect(page.locator("section.hero")).toHaveAttribute("data-mode", "poster");
    await context.close();
  });
});

test.describe("venue walk", () => {
  /** Scroll so a chapter sits on the scene's reading line, in small steps like a person would. */
  async function goToChapter(page: Page, n: number) {
    const target = await page.locator("[data-chapter]").nth(n).evaluate((el) => {
      const vh = window.innerHeight;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const pin = document.querySelector("[data-scene-pin]")!.getBoundingClientRect();
      const line = desktop ? vh / 2 : pin.height + (vh - pin.height) * 0.45;
      return window.scrollY + el.getBoundingClientRect().top - line + 60;
    });
    const from = await page.evaluate(() => window.scrollY);
    for (let s = 1; s <= 6; s++) {
      await page.evaluate((y) => window.scrollTo(0, y), from + ((target - from) * s) / 6);
      await page.waitForTimeout(50);
    }
  }

  test("the photo changes chapter by chapter, and night falls for the last one", async ({ page }) => {
    await page.goto("/");
    const scene = page.locator("#venue");
    const frame = page.locator("[data-scene-open]");
    const expected = ["The banquet entrance", "The main hall", "The stage", "Metro after dark"];
    for (let i = 0; i < expected.length; i++) {
      await goToChapter(page, i);
      await expect(scene).toHaveAttribute("data-active", String(i));
      await expect(frame).toHaveAccessibleName(`View larger: 0${i + 1} / 04 ${expected[i]}`);
      await expect(page.locator("[data-scene-caption]")).toHaveText(expected[i]!);
      await expect(scene).toHaveAttribute("data-tone", i === expected.length - 1 ? "night" : "day");
      await expect(page.locator("[data-scene-img][data-shown]")).toHaveCount(i + 1);
    }
    // Scrolling back up brings the earlier photo and daylight back.
    await goToChapter(page, 1);
    await expect(scene).toHaveAttribute("data-active", "1");
    await expect(scene).toHaveAttribute("data-tone", "day");
  });

  test("the pinned frame stays on screen while the chapters scroll", async ({ page }) => {
    await page.goto("/");
    const frame = page.locator("[data-scene-open]");
    for (const n of [1, 2, 3]) {
      await goToChapter(page, n);
      await expect(frame).toBeInViewport({ ratio: 0.9 });
    }
  });

  test("the frame opens the current chapter's photo in the lightbox", async ({ page }) => {
    await page.goto("/");
    await goToChapter(page, 2);
    await expect(page.locator("#venue")).toHaveAttribute("data-active", "2");
    // Tap where the pinned frame is on screen. (Locator.click() would first scroll
    // the sticky frame to its natural position, changing the chapter.)
    const box = (await page.locator("[data-scene-open]").boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 3);
    await expect(page.getByRole("dialog", { name: "The stage" })).toBeVisible();
  });

  test("the chapter index jumps to a chapter", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "named index is shown on desktop");
    await page.goto("/");
    await goToChapter(page, 0);
    await page.getByRole("navigation", { name: "Venue chapters" }).getByRole("button", { name: "04 After dark" }).click();
    await expect(page.locator("#venue")).toHaveAttribute("data-active", "3", { timeout: 5000 });
  });
});

test.describe("scrolling", () => {
  // These tests time scroll animations. Headless Chromium renders WebGL in
  // software, which starves the CPU when workers run in parallel; the 3D hero
  // is not under test here (see "3D hero" and qa/hero-frames.mjs), so it
  // falls back to its poster.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (type.startsWith("webgl")) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
  });

  test("smooth scrolling runs on mouse devices only, and never ships to phones", async ({ page }, info) => {
    const lenisRequests: string[] = [];
    page.on("request", (r) => {
      if (/lenis/i.test(r.url())) lenisRequests.push(r.url());
    });
    await page.goto("/");
    if (isMobile(info.project.name)) {
      await page.waitForTimeout(1500);
      await expect(page.locator("html")).not.toHaveClass(/lenis/);
      const lenisLoaded = await page.evaluate(() => "lenisVersion" in window);
      expect(lenisLoaded).toBe(false);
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

  test("section links glide to the section and land below the header", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop navigation");
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/, { timeout: 5000 });
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Occasions" }).click();
    await expect(page).toHaveURL(/#occasions$/);
    await expect
      // Generous timeout: headless runs render the 3D hero in software, which slows the glide under parallel load.
      .poll(async () => Math.round(await page.locator("#occasions").evaluate((el) => el.getBoundingClientRect().top)), {
        timeout: 10000,
      })
      .toBe(88);
  });

  test("progress ring appears after scrolling and returns to the top", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop only: phones have the contact bar");
    await page.goto("/");
    const ring = page.getByRole("button", { name: "Back to top" });
    await expect(ring).toBeHidden();
    // Hidden while the 3D hero is on screen; it appears once the hero is behind you.
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(300);
    await expect(ring).toBeHidden();
    await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>("section.hero")!;
      window.scrollTo(0, hero.offsetTop + hero.offsetHeight);
    });
    await expect(ring).toBeVisible();
    await expect(ring).toContainText(/\d+%/);
    await ring.click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 4000 }).toBeLessThan(5);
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
});

test.describe("accessibility", () => {
  for (const path of ["/", "/contact", "/no-such-page"]) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      // Scan from the top: the fixed mobile contact bar is hidden there. Left
      // mid-scroll, axe's target-size rule reports whatever the bar happens to
      // overlap at that moment (content scrolls clear of it; focus is kept
      // clear by scroll-padding-bottom in globals.css).
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }

  test("all images have alt text", async ({ page }) => {
    await page.goto("/");
    // Every image has an alt attribute; empty alt is correct only where a control names the photo.
    const missing = await page.locator("img").evaluateAll((imgs) => imgs.filter((i) => !i.hasAttribute("alt")).length);
    expect(missing).toBe(0);
    const unnamed = await page
      .locator("img[alt='']")
      .evaluateAll((imgs) => imgs.filter((i) => !i.closest("[data-scene-open]")).length);
    expect(unnamed).toBe(0);
  });

  test("with reduced motion, content is visible without scrolling", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    const hidden = await page.locator("[data-reveal]").evaluateAll(
      (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length,
    );
    expect(hidden).toBe(0);
    await context.close();
  });
});
