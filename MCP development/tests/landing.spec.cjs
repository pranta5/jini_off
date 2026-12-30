const { test, expect } = require("@playwright/test");

test("MCP bridge moves left with scrolling and every workflow rises in order", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const bridge = page.locator(".bridge-track");
  const position = async () =>
    bridge.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  const before = await position();
  await page.locator(".bridge-window").evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 100,
      behavior: "instant",
    }),
  );
  await expect.poll(position).toBeLessThan(before - 100);
  const geometry = await page.locator(".workflow-scroll").evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    distance:
      el.offsetHeight - el.querySelector(".workflow-stage").offsetHeight,
  }));
  for (let index = 0; index < 6; index++) {
    await page.evaluate(
      ({ top, distance, index }) =>
        window.scrollTo({
          top: top - 30 + (distance * index) / 5,
          behavior: "instant",
        }),
      { ...geometry, index },
    );
    const card = page.locator(".workflow-card").nth(index);
    await expect
      .poll(() =>
        card.evaluate((el) =>
          Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42),
        ),
      )
      .toBeLessThan(2);
    await expect(card).toHaveAttribute("aria-hidden", "false");
    await expect(card.locator("h3")).toBeInViewport();
  }
});

test("safeguard arrows, keyboard navigation, progress, and boundaries work", async ({
  page,
}) => {
  await page.goto("/");
  const viewport = page.locator(".governance-viewport");
  await page.evaluate(() => document.fonts.ready);
  await viewport.evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 100,
      behavior: "instant",
    }),
  );
  const next = page.getByRole("button", { name: "Next safeguard" });
  const prev = page.getByRole("button", { name: "Previous safeguard" });
  await expect(prev).toBeDisabled();
  for (let index = 2; index <= 4; index++) {
    await next.click();
    await expect(page.locator(".slider-count strong")).toHaveText(
      String(index).padStart(2, "0"),
    );
  }
  await expect(next).toBeDisabled();
  await expect(page.locator(".governance-card").last()).toBeInViewport();
  await viewport.focus();
  await page.keyboard.press("Home");
  await expect(page.locator(".slider-count strong")).toHaveText("01");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".slider-count strong")).toHaveText("02");
  await prev.click();
  await expect(prev).toBeDisabled();
});

test("all process cards expand on hover and focus", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".process-card");
  for (let index = 0; index < 4; index++) {
    const card = cards.nth(index);
    await card.hover();
    await expect(card.locator("button")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(page.locator(".process-card.is-open")).toHaveCount(1);
    await expect(card.locator(".process-details")).toHaveAttribute(
      "aria-hidden",
      "false",
    );
  }
  await cards.first().locator("button").focus();
  await expect(cards.first().locator("button")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("FAQ answers toggle by click and keyboard, with one answer open", async ({
  page,
}) => {
  await page.goto("/");
  const items = page.locator(".faq-item");
  for (let index = 0; index < 5; index++) {
    await items.nth(index).locator("summary").click();
    await expect(items.nth(index)).toHaveAttribute("open", "");
    await expect(page.locator(".faq-item[open]")).toHaveCount(1);
  }
  await items.last().locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(items.last()).not.toHaveAttribute("open");
});

test("mobile layout has no overflow and all scroll content remains readable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  for (const card of await page.locator(".workflow-card").all()) {
    await card.locator("h3").scrollIntoViewIfNeeded();
    await expect(card).not.toHaveAttribute("aria-hidden", "true");
    await expect(card.locator("h3")).toBeInViewport();
  }
  await page.locator(".process-card").nth(2).locator("button").click();
  await expect(
    page.locator(".process-card").nth(2).locator("button"),
  ).toHaveAttribute("aria-expanded", "true");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
});

test("reduced motion exposes all workflows without scroll animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/scroll-motion/);
  await expect(page.locator(".workflow-card")).toHaveCount(6);
  await expect(page.locator('.workflow-card[aria-hidden="true"]')).toHaveCount(
    0,
  );
});

test("local assets load and the page has no runtime errors", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page
    .locator("img")
    .evaluateAll((images) =>
      images.forEach((image) => (image.loading = "eager")),
    );
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  );
  const broken = await page
    .locator("img")
    .evaluateAll((images) =>
      images.filter((image) => !image.naturalWidth).map((image) => image.src),
    );
  expect(broken).toEqual([]);
  expect(errors).toEqual([]);
  await expect(page.locator("form input[required]")).toHaveCount(6);
  await expect(page.locator("form")).toHaveAttribute(
    "action",
    "mailto:hi@dedicatedva.com",
  );
});
