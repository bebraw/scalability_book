import { expect, test } from "@playwright/test";

test.describe("web architecture update flows", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demos/#demo-web-architecture-lens");
  });
  test("separates full-document replacement, targeted HTML and client rendering", async ({
    page,
  }) => {
    const demo = page.locator("[data-architecture-lens]");
    const trace = demo.locator("[data-architecture-lens-trace]");
    await expect(
      trace.getByText("Follow redirect: GET /activities"),
    ).toBeVisible();
    await expect(trace.getByRole("listitem").last()).toContainText(
      "Replace document",
    );
    await expect(
      demo.locator("[data-architecture-lens-response]"),
    ).toContainText("303 redirect");
    for (const [flow, response, update] of [
      ["hda", "200 text/html", "Swap #activity-list"],
      [
        "spa",
        "201 application/json",
        "Update client state and render #activity-list",
      ],
    ] as const) {
      await demo
        .locator(`[data-architecture-lens-interaction][value='${flow}']`)
        .check();
      await expect(
        demo.locator("[data-architecture-lens-response]"),
      ).toContainText(response);
      await expect(trace).not.toContainText("GET /activities");
      await expect(trace.getByRole("listitem").last()).toContainText(update);
    }
  });
  test("fits a phone viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/chapters/architecture/#web-architecture-lens");
    const demo = page.locator("[data-architecture-lens]");
    await expect(
      demo.getByText("Follow redirect: GET /activities"),
    ).toBeVisible();
    expect(
      await demo.evaluate((root) => root.scrollWidth - root.clientWidth),
    ).toBeLessThanOrEqual(1);
  });
});
