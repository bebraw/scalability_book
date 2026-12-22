import { expect, test } from "@playwright/test";

test.use({
  javaScriptEnabled: false,
  contextOptions: { reducedMotion: "no-preference" },
});

test("retired reading bookmarks land on the relevant chapter passage", async ({
  page,
}) => {
  for (const [bookmark, passage] of [
    [
      "/case-studies/slideotter/#what-slideotter-teaches",
      "/case-studies/kirjolab/#shared-paper-import",
    ],
    [
      "/case-studies/webernetes/",
      "/chapters/scaling/#shared-tests-created-a-behavioral-contrast",
    ],
    [
      "/appendices/observability/index.html",
      "/chapters/reality/#simulated-opentelemetry-trace-lab",
    ],
    [
      "/case-studies/temper/",
      "/chapters/scalable-development/#temper-scheduler",
    ],
    [
      "/case-studies/modern-web-guidance/#the-guidance-has-an-evaluation-loop",
      "/chapters/scalable-development/#checking-a-logout-dialog",
    ],
    [
      "/appendices/evaluating-agentic-workflows",
      "/chapters/benchmarking/#observe-the-agentic-workflow-too",
    ],
  ]) {
    await page.goto(bookmark);
    await expect(page).toHaveURL(passage);
    await expect(page.locator(":target")).toBeAttached();
  }
});

for (const width of [390, 1024, 1440]) {
  test(`header and footer lead directly to the chapter list at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const [landmark, label] of [
      ["Primary", "Contents"],
      ["Footer", "Book contents"],
    ]) {
      await page.goto("/chapters/what-is-scalability/");
      await page
        .getByRole("navigation", { name: landmark, exact: true })
        .getByRole("link", { name: label, exact: true })
        .click();
      await expect(page).toHaveURL("/contents/");
      const contents = page.getByRole("heading", {
        level: 1,
        name: "Book contents",
      });
      await expect(contents).toBeInViewport({ ratio: 1 });
      await page
        .getByRole("main")
        .getByRole("link", { name: /What does it mean to scale\?/ })
        .click();
      await expect(page).toHaveURL("/chapters/what-is-scalability/");
    }
  });
}

test("the old contents bookmark opens the part overview and leads to the full contents", async ({
  page,
}) => {
  await page.goto("/#contents-heading");
  await expect(page.locator("#contents-heading")).toBeInViewport({ ratio: 1 });
  const overview = page.getByRole("region", {
    name: "The book in three parts",
  });
  for (const part of ["establish", "challenge", "compare"]) {
    await expect(overview.locator(`a[href="/parts/${part}/"]`)).toBeVisible();
  }
  const appendix = page.getByRole("main").getByRole("link", {
    name: /Durable workflows/,
  });
  await expect(appendix).toHaveCount(0);
  await overview.getByRole("link", { name: "Full table of contents" }).click();
  await expect(page).toHaveURL("/contents/");
  await expect(appendix).toHaveAttribute(
    "href",
    "/appendices/durable-workflows/",
  );
});

test("the mobile footer links a brief to the slides and returns to the top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/project/establish/");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "Lecture slides" }).click();
  await expect(page).toHaveURL("/slides/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /lecture slides/i,
  );
  await footer.getByRole("link", { name: "Back to top" }).click();
  await expect(
    page.getByRole("navigation", { name: "Primary" }),
  ).toBeInViewport({ ratio: 1 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("readers can open the diary guide from the footer and the project introduction", async ({
  page,
}) => {
  await page.goto("/chapters/introduction/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Course diary guide" })
    .click();
  await expect(page).toHaveURL("/diary/");
  await expect(
    page.getByRole("heading", { name: "Keep a course diary in Obsidian" }),
  ).toBeVisible();
  await page.goto("/project/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "learning diary guide" })
    .click();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Obsidian starter", exact: true })
    .click();
  await expect(page).toHaveURL("/diary/");
});
