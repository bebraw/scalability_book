import { expect, test } from "@playwright/test";

test("a missing chapter returns 404 and offers a working book search", async ({
  page,
}) => {
  const response = await page.goto("/chapters/missing-chapter/");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(/\/chapters\/missing-chapter\/$/);
  await expect(
    page.getByRole("heading", { name: /Page not found/ }),
  ).toBeVisible();
  await page
    .getByLabel("Find a concept or passage")
    .fill("Measurement boundary");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\/\?q=Measurement\+boundary/);
  await expect(
    page.getByRole("link", { name: "Measurement boundary", exact: true }),
  ).toBeVisible();
});

test("navigation search keeps the reading open and shares its theme with the full page", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "sepia"));
  const searchRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/search/"))
      searchRequests.push(request.url());
  });
  await page.goto("/chapters/benchmarking/");
  const opener = page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Search", exact: true });
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Search the book" });
  const input = dialog.getByLabel("Find a concept or passage");
  await expect(input).toBeFocused();
  await input.fill("meas");
  await expect(
    dialog.getByRole("option", { name: "Measurement boundary", exact: true }),
  ).toBeVisible();
  expect(
    searchRequests.filter((url) => url.includes("/suggestions.json")),
  ).toHaveLength(1);
  expect(
    searchRequests.filter((url) => url.includes("/search/index/")),
  ).toEqual([]);
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(
    dialog.getByRole("link", { name: "Measurement boundary", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/chapters\/benchmarking\/$/);
  const panelColor = await dialog.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await expect(dialog).toHaveCSS("background-color", "rgb(255, 250, 240)");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await opener.click();
  await dialog.getByRole("link", { name: "Open full search page" }).click();
  await expect(page).toHaveURL(/\/search\/\?q=Measurement\+boundary/);
  await expect(page.getByLabel("Find a concept or passage")).toHaveCSS(
    "background-color",
    panelColor,
  );
  await expect(
    page.getByRole("link", { name: "Measurement boundary", exact: true }),
  ).toBeVisible();
});

test("reader search defers the index and connects a concept to its reading", async ({
  page,
}) => {
  const indexRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/search/index/"))
      indexRequests.push(request.url());
  });
  await page.goto("/search/");
  await expect(
    page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Contents" }),
  ).toHaveAttribute("href", "/contents/");
  const search = page.getByLabel("Find a concept or passage");
  await search.fill("measurement b");
  await expect(
    page.getByRole("option", { name: "Measurement boundary", exact: true }),
  ).toBeVisible();
  expect(indexRequests).toHaveLength(0);
  await page
    .getByRole("option", { name: "Measurement boundary", exact: true })
    .click();
  const concept = page.getByRole("link", {
    name: "Measurement boundary",
    exact: true,
  });
  await expect(concept).toHaveAttribute(
    "href",
    "/concepts/#measurement-boundary",
  );
  await expect(
    page.getByRole("link", { name: "Measurement: declare the protocol" }),
  ).toHaveAttribute(
    "href",
    "/chapters/benchmarking/#benchmark-to-test-a-claim",
  );
  await expect(page.locator(".reader-search-results > li")).toHaveCount(5);
  await page.getByRole("button", { name: "Show more results" }).click();
  await expect(page.locator(".reader-search-results > li")).toHaveCount(10);
  // An exact query avoids Pagefind's partial-term fallback.
  await page.goto("/search/?q=%22zzznomatchingterm%22");
  await expect(page.getByRole("status")).toContainText("No results");
});
