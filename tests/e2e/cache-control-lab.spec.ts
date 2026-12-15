import { selectBookTheme } from "./site-settings.helpers.ts";
import { expect, test } from "@playwright/test";

test.describe("cache control lab without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the default asset is served by the browser without an origin request", async ({
    page,
  }) => {
    await page.goto("/chapters/architecture/#demo-cache-decision-lab");
    const demo = page.locator("[data-cache-control-lab]");
    await expect(demo.locator("[data-cache-age-label]")).toHaveText("100 days");
    await expect(demo.locator("[data-cache-headers]")).toContainText(
      "max-age=31536000, immutable",
    );
    await expect(demo.locator("[data-cache-source]")).toHaveText(
      "browser cache",
    );
    await expect(demo.locator('[data-cache-fact="source"]')).toHaveText(
      "browser cache",
    );
    await expect(demo.locator("[data-cache-origin-state]")).toHaveText(
      "not contacted",
    );
    await expect(demo.locator('[data-cache-fact="bytes"]')).toHaveText("0 KB");
  });
});

test.describe("cache control lab", () => {
  test("regression: a still-fresh browser entry does not take the shared path", async ({
    page,
  }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await demo
      .locator('label:has([data-cache-profile][value="summary"])')
      .click();
    await demo.locator("[data-cache-age]").fill("0");
    await expect(demo.locator('[data-cache-fact="source"]')).toHaveText(
      "browser cache",
    );
    await expect(demo.locator("[data-cache-steps]")).not.toContainText(
      "forwards",
    );
    await demo.locator("[data-cache-age]").fill("29");
    await expect(demo.locator('[data-cache-fact="source"]')).toHaveText(
      "browser cache",
    );
    await demo.locator("[data-cache-age]").fill("30");
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Fresh shared hit",
    );
    await demo.locator("[data-cache-age]").fill("120");
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Serve stale, revalidate",
    );
  });
  test.beforeEach(async ({ page }) => {
    await page.goto("/chapters/architecture/#cache-decision-lab");
    await expect(page.locator("[data-cache-control-lab]")).toBeVisible();
  });

  test("distinguishes fresh private and shared cache reuse", async ({
    page,
  }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await expect(demo).toHaveAttribute("data-cache-profile", "asset");
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Fresh cache hit",
    );
    await expect(demo.locator('[data-cache-fact="source"]')).toHaveText(
      "browser cache",
    );
    await expect(demo.locator('[data-cache-fact="bytes"]')).toHaveText("0 KB");

    await demo.locator("[data-cache-age]").fill("365");
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Origin fetch after expiry",
    );
    await expect(demo.locator("[data-cache-decision-code]")).toHaveText(
      "origin request → 200",
    );
    await expect(demo.locator("[data-cache-steps]")).toContainText(
      "request the full response",
    );

    await demo.locator('label:has([value="summary"])').click();
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Fresh shared hit",
    );
    await expect(demo.locator("[data-cache-shared-state]")).toHaveText(
      "fresh at the CDN",
    );
  });

  test("serves bounded stale content while validating in the background", async ({
    page,
  }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await demo.locator('label:has([value="summary"])').click();
    const headers = await demo.locator("[data-cache-headers]").innerText();
    expect(headers).toMatch(/^Cache-Control: public, max-age=30$/m);
    expect(headers).toMatch(
      /^CDN-Cache-Control: max-age=120, stale-while-revalidate=60$/m,
    );
    await demo.locator("[data-cache-age]").fill("151");

    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Serve stale, revalidate",
    );
    await expect(demo.locator('[data-cache-fact="wait"]')).toContainText(
      "background",
    );
    await expect(demo.locator("[data-cache-origin-state]")).toHaveText(
      "background 304",
    );

    await demo.locator("[data-cache-origin-change]").check();
    await expect(demo.locator("[data-cache-origin-state]")).toContainText(
      "background 200",
    );
    await expect(demo.locator('[data-cache-fact="bytes"]')).toHaveText("24 KB");
  });

  test("uses validators after freshness and explains no-cache", async ({
    page,
  }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await demo.locator('label:has([value="summary"])').click();
    await demo.locator("[data-cache-age]").fill("181");
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Revalidated with 304",
    );
    await expect(demo.locator('[data-cache-fact="bytes"]')).toHaveText("0 KB");

    await demo.locator('label:has([value="private"])').click();
    await expect(demo.locator("[data-cache-headers]")).toContainText(
      "private, no-cache",
    );
    await expect(demo.locator("[data-cache-rule-title]")).toHaveText(
      "no-cache does not mean no storage",
    );
    await expect(demo.locator("[data-cache-shared-state]")).toContainText(
      "bypassed",
    );
  });

  test("holds time and origin change constant across policies", async ({
    page,
  }) => {
    const demo = page.locator("[data-cache-control-lab]");
    const age = demo.locator("[data-cache-age]");
    await demo.locator('label:has([value="summary"])').click();
    await age.fill("45");
    await demo.locator("[data-cache-origin-change]").check();
    await expect(demo.locator("[data-cache-origin-state]")).toHaveText(
      "not contacted",
    );
    await demo.locator('label:has([value="private"])').click();
    await expect(demo.locator("[data-cache-age-label]")).toHaveText(
      "45 seconds",
    );
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Revalidated with 200",
    );
    await demo.locator('label:has([value="asset"])').click();
    await expect(age).toHaveAttribute("aria-valuetext", "100 days");
    await demo.locator('label:has([value="summary"])').click();
    await expect(age).toHaveAttribute("aria-valuetext", "45 seconds");
  });

  test("prevents normal reuse for no-store responses", async ({ page }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await demo.locator('label:has([value="sensitive"])').click();
    await expect(demo.locator("[data-cache-outcome]")).toHaveText(
      "Origin fetch",
    );
    await expect(demo.locator("[data-cache-headers]")).toContainText(
      "Cache-Control: no-store",
    );
    await expect(demo.locator('[data-cache-fact="source"]')).toHaveText(
      "origin",
    );
    await expect(demo.locator('[data-cache-fact="bytes"]')).toHaveText("9 KB");
  });

  test("traces the cache decision path", async ({ page }) => {
    const demo = page.locator("[data-cache-control-lab]");
    await demo.locator('label:has([value="sensitive"])').click();
    await demo.locator("[data-cache-run]").click();
    await expect(demo.locator("[data-cache-step].is-complete")).toHaveCount(3, {
      timeout: 5_000,
    });
    await expect(demo).toHaveAttribute("data-cache-phase", "complete");
    await expect(demo.locator('[data-cache-node="origin"]')).toHaveClass(
      /is-complete/,
    );
  });

  test("inherits the active theme and stays within a narrow viewport", async ({
    page,
  }) => {
    const badge = page.locator("span[data-cache-outcome]");
    const lightColor = await badge.evaluate(
      (element) => getComputedStyle(element).color,
    );
    await selectBookTheme(page, "dark");
    const darkColor = await badge.evaluate(
      (element) => getComputedStyle(element).color,
    );
    expect(darkColor).not.toBe(lightColor);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const demo = page.locator("[data-cache-control-lab]");
    const bounds = await demo.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const contentRight = Math.max(
        ...[element, ...element.querySelectorAll<HTMLElement>("*")].map(
          (child) => child.getBoundingClientRect().right,
        ),
      );
      return { left: rect.left, right: rect.right, contentRight };
    });
    expect(bounds.left).toBeGreaterThanOrEqual(-1);
    expect(bounds.right).toBeLessThanOrEqual(391);
    expect(bounds.contentRight).toBeLessThanOrEqual(391);
  });
});
