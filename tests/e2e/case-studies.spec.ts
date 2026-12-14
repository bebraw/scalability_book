import { expect, test } from "@playwright/test";

test.describe("case studies", () => {
  test("lays out the case index in pairs on wide screens and a single column on phones", async ({
    page,
  }) => {
    await page.goto("/case-studies/");
    const cards = page.locator(".case-study-grid > li");
    for (const [width, columns] of [
      [1440, 2],
      [800, 2],
      [390, 1],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const leftEdges = await cards.evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().left),
      );
      expect(new Set(leftEdges).size).toBe(columns);
    }
  });

  test("keeps home-page case studies inside the mobile viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.locator(".home-case-studies")).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("publishes the case studies and links them from relevant chapters", async ({
    page,
  }) => {
    await page.goto("/");
    const preview = page.getByRole("region", { name: "Case studies" });
    await expect(preview.getByRole("link")).toHaveCount(2);
    await expect(
      preview.getByRole("link", {
        name: /Slideotter – Learning faster than the product converged/,
      }),
    ).toHaveAttribute("href", "/case-studies/slideotter/");
    await expect(
      preview.getByRole("link", { name: "All case studies" }),
    ).toHaveAttribute("href", "/case-studies/");

    await page.goto("/chapters/benchmarking/");

    await expect(
      page.getByRole("navigation", { name: "Primary" }).getByRole("link", {
        name: "Cases",
        exact: true,
      }),
    ).toHaveAttribute("href", "/case-studies/");
    await expect(
      page.getByRole("link", { name: "Slideotter case study" }),
    ).toHaveAttribute(
      "href",
      "/case-studies/slideotter/#field-note-slideotter",
    );
    await page.goto("/chapters/scaling/");
    await expect(
      page.getByRole("link", { name: "Webernetes case study" }),
    ).toHaveAttribute("href", "/case-studies/webernetes/");

    await page.goto("/case-studies/");
    await expect(
      page.getByRole("heading", { name: "Case studies" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", {
        name: /Slideotter – Learning faster than the product converged/,
      }),
    ).toHaveAttribute("href", "/case-studies/slideotter/");
    await expect(
      page.getByRole("link", {
        name: /Thesis Journey Tracker – Keeping a supervision dashboard small/,
      }),
    ).toHaveAttribute("href", "/case-studies/thesis-journey-tracker/");
    await expect(
      page.getByRole("link", {
        name: /Kirjolab – When code production scaled faster than architecture/,
      }),
    ).toHaveAttribute("href", "/case-studies/kirjolab/");
    await expect(
      page.getByRole("link", {
        name: /Webernetes – Comparing generated behavior with a real cluster/,
      }),
    ).toHaveAttribute("href", "/case-studies/webernetes/");
    await expect(page.locator(".case-study-grid a")).toHaveCount(4);
    const cardHeights = await page
      .locator(".case-study-grid a")
      .evaluateAll((cards) =>
        cards.map((card) => card.getBoundingClientRect().height),
      );
    expect(new Set(cardHeights).size).toBe(1);

    await page.goto("/case-studies/slideotter/");
    await expect(
      page.getByRole("heading", {
        name: "Slideotter – Learning faster than the product converged",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "workflow test" }),
    ).toHaveAttribute("href", /\/tests\/paper-workflow\.test\.ts$/);
    await expect(
      page.getByRole("link", { name: "View source project" }),
    ).toHaveAttribute("href", "https://github.com/bebraw/slideotter");

    await page.goto("/case-studies/thesis-journey-tracker/");
    await expect(
      page.getByRole("heading", {
        name: "Thesis Journey Tracker – Keeping a supervision dashboard small",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Backup and restore guide" }),
    ).toHaveAttribute("href", /\/docs\/backups\.md$/);
    await expect(
      page.getByRole("link", { name: "View source project" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/bebraw/thesis-journey-tracker",
    );

    await page.goto("/case-studies/kirjolab/");
    await expect(
      page.getByRole("heading", {
        name: "Kirjolab – When code production scaled faster than architecture",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Research Corpus decision" }),
    ).toHaveAttribute("href", /\/ADR-227-extract-research-corpus-service\.md$/);
    await expect(
      page.getByRole("link", { name: "All case studies" }),
    ).toHaveAttribute("href", "/case-studies/");
    await expect(
      page.getByRole("link", { name: "View source project" }),
    ).toHaveAttribute("href", "https://github.com/bebraw/kirjolab");

    await page.goto("/case-studies/webernetes/");
    await expect(
      page.getByRole("heading", {
        name: "Webernetes – Comparing generated behavior with a real cluster",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "shared readiness test" }),
    ).toHaveAttribute("href", /\/src\/client\/tests\/probe\.test\.ts$/);
    await expect(
      page.getByRole("link", { name: "View source project" }),
    ).toHaveAttribute("href", "https://github.com/ngrok/webernetes");
  });
});
