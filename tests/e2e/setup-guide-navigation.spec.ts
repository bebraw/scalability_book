import { expect, test } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const [edition, introduction, guide, guideLink] of [
  ["current", "/project/introduction/", "/diary/", "diary guide"],
  [
    "archived",
    "/project/requirements/2026-10-v2/introduction/",
    "/notebook/setup/",
    "setup guide's submission walkthrough",
  ],
]) {
  for (const width of [1440, 960, 390]) {
    test(`the ${edition} introduction reveals the setup walkthrough at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 1000 });
      // Routing disables the browser cache so the setup page loads its stylesheet again.
      await page.route("**/api/**", (route) => route.continue());
      await page.goto(introduction);
      if (edition === "current")
        await page
          .locator("article")
          .getByRole("link", { name: "learning diary guide" })
          .click();
      await page
        .getByRole("link", {
          name:
            edition === "current"
              ? "Assessment rubric"
              : "learning-diary criteria",
          exact: true,
        })
        .click();
      await expect(
        page.locator("#participation-and-learning-diary-3-points-per-lecture"),
      ).toBeInViewport();
      await page.goto(introduction);
      if (edition === "current")
        await page
          .locator("article")
          .getByRole("link", { name: "learning diary guide" })
          .click();
      await page
        .getByRole("link", {
          name: guideLink,
          exact: true,
        })
        .click();
      await expect(page).toHaveURL(
        `${guide}#prepare-material-for-your-portfolio`,
      );
      await page.waitForLoadState("load");
      await page.evaluate(() => document.fonts.ready);

      const heading = page.getByRole("heading").and(page.locator(":target"));
      await expect(heading).toContainText(
        "Prepare material for your portfolio",
      );
      await expect
        .poll(() =>
          heading.evaluate((element) => {
            const box = element.getBoundingClientRect();
            const x = box.left + box.width / 2;
            return [box.top + 1, box.bottom - 1].map((y) => {
              const hit = document.elementFromPoint(x, y);
              return element.contains(hit)
                ? "heading"
                : (hit?.tagName.toLowerCase() ?? "outside viewport");
            });
          }),
        )
        .toEqual(["heading", "heading"]);
    });
  }
}
