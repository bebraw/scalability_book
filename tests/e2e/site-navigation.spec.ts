import { expect, test } from "@playwright/test";

test.use({
  javaScriptEnabled: false,
  contextOptions: { reducedMotion: "no-preference" },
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
      await expect(page).toHaveURL("/#contents-heading");
      const contents = page.getByRole("heading", { name: "Book contents" });
      await expect(contents).toBeInViewport({ ratio: 1 });
      // Hit-test the heading: it can be in the viewport but under a sticky header.
      await expect
        .poll(() =>
          contents.evaluate((heading) => {
            const box = heading.getBoundingClientRect();
            return heading.contains(
              document.elementFromPoint(box.left + 5, box.top + 5),
            );
          }),
        )
        .toBe(true);
    }
  });
}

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
  await page.goto("/project/introduction/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Obsidian course starter", exact: true })
    .click();
  await expect(page).toHaveURL("/diary/");
});
