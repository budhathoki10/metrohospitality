import { test, expect } from "@playwright/test";

test("direction-aware header: down, up, top, jitter, focus, menu and history", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.mouse.move(1, 400);
  const header = page.locator(".metro-header");
  await expect(header).toHaveAttribute("data-hidden", "false");
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-hidden", "true");
  await expect(header).toHaveCSS("pointer-events", "none");
  await page.evaluate(() => window.scrollTo({ top: 646, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-hidden", "true");
  await page.evaluate(() => window.scrollTo({ top: 580, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-hidden", "false");
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-hidden", "true");
  await header.getByRole("link", { name: "Metro Hospitality, home" }).focus();
  await expect(header).toHaveAttribute("data-hidden", "false");
  await page.evaluate(() =>
    window.scrollTo({ top: 1100, behavior: "instant" }),
  );
  await expect(header).toHaveAttribute("data-hidden", "false");
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(
        () => !!document.activeElement?.closest("dialog[open]"),
      ),
    ).toBe(true);
    await page.keyboard.press("Escape");
  }
  await page.goto("/about");
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-hidden", "false");
});

test("gallery arrows, keyboard, drag and lightbox remain coordinated", async ({
  page,
}) => {
  await page.goto("/gallery");
  const rail = page.getByRole("region", {
    name: "Metro photograph collection",
  });
  await page.getByRole("button", { name: "Next gallery images" }).click();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100);
  await rail.focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(250);
  await page.getByRole("button", { name: "Previous gallery images" }).click();
  await rail.evaluate((el) => (el.scrollLeft = 0));
  const box = await rail.boundingBox();
  if (!box) throw new Error("Missing gallery bounds");
  await page.mouse.move(box.x + box.width * 0.8, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + 80, { steps: 12 });
  await page.mouse.up();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(50);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("brand discipline, exterior authenticity, large type and hero expansion", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(page.locator(".welcome-photograph img")).toHaveAttribute(
    "alt",
    /red architectural panels/,
  );
  const before = await page
    .locator(".masthead-photograph")
    .evaluate((el) => el.getBoundingClientRect().width);
  await page.mouse.move(1, 400);
  await page.evaluate(() => window.scrollTo({ top: 550, behavior: "instant" }));
  await expect
    .poll(() =>
      page
        .locator(".masthead-photograph")
        .evaluate((el) => el.getBoundingClientRect().width),
    )
    .toBeGreaterThan(before);
  const size = await page
    .locator(".hero-copy p")
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThanOrEqual(info.project.name === "mobile" ? 17 : 18);
  const surfaces = await page
    .locator("main>section,footer")
    .evaluateAll((els) => [
      ...new Set(els.map((el) => getComputedStyle(el).backgroundColor)),
    ]);
  expect(
    surfaces.every((x) =>
      ["rgba(0, 0, 0, 0)", "rgb(250, 250, 247)", "rgb(208, 230, 191)"].includes(
        x,
      ),
    ),
  ).toBe(true);
});

test("all five venue chapters select their corresponding real photographs", async ({
  page,
}, info) => {
  test.skip(info.project.name === "mobile", "natural mobile chapters");
  await page.goto("/venue");
  const labels = [
    "The banquet entrance",
    "The courtyard at dusk",
    "The main hall",
    "The stage",
    "Metro after dark",
  ];
  for (let i = 0; i < labels.length; i++) {
    await page
      .getByRole("navigation", { name: "Venue chapters" })
      .getByRole("link")
      .nth(i)
      .click();
    await expect(page.locator(".walk-frame.is-active")).toHaveAccessibleName(
      `View larger: ${labels[i]}`,
    );
  }
});
