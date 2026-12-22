import { selectBookTheme } from "./site-settings.helpers.ts";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { concepts } from "../../shared/concepts.ts";

test("phone topic graphs open with readable neighbors and still fit on demand", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/concepts/?topic=latency");
  const graph = page.locator("#concept-graph");
  await expect(graph.locator("[data-concept-zoom-level]")).toHaveText("100%");
  for (const id of ["latency", "queue"])
    await expect(graph.locator(`[data-concept-node="${id}"]`)).toBeInViewport({
      ratio: 0.99,
    });
  await graph.getByRole("button", { name: "Fit", exact: true }).click();
  await expect(graph.locator("[data-concept-node=consistency]")).toBeInViewport(
    { ratio: 0.99 },
  );
});

test("graph and list share one search, filters, and a persistent camera", async ({
  page,
}) => {
  await page.goto("/concepts/?view=all");
  const map = page.locator("#concept-graph");
  const graphic = map.locator(".concept-map-graphic");
  const directory = page.locator(".concept-directory");
  const graph = page.getByRole("tab", { name: "Graph", exact: true });
  const list = page.getByRole("tab", { name: "List", exact: true });
  const search = page.getByLabel("Find a concept", { exact: true });
  const reading = map.getByRole("combobox", { name: "Reading", exact: true });
  const group = map.getByRole("combobox", { name: "Topic group", exact: true });
  await expect(page.getByRole("searchbox")).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Browse concepts/ })).toHaveCount(
    0,
  );
  await expect(graph).toHaveAttribute("aria-selected", "true");
  await expect(directory).not.toBeVisible();
  const navigation = map.getByRole("group", { name: "Graph navigation" });
  const toolbarControls = map
    .getByRole("tab")
    .or(map.getByRole("button", { name: "Expand graph", exact: true }))
    .or(map.getByRole("button", { name: "Filters", exact: true }))
    .or(navigation.getByRole("button"));
  for (const width of [1280, 760, 620, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(toolbarControls).toHaveCount(8);
    const boxes = await toolbarControls.evaluateAll((controls) =>
      controls.map((control) => {
        const { left, right, top, bottom } = control.getBoundingClientRect();
        return { left, right, top, bottom };
      }),
    );
    let previousRight = 0;
    for (const box of boxes) {
      expect(box.right).toBeGreaterThan(box.left);
      expect(
        box.left,
        `${width}px: controls do not overlap`,
      ).toBeGreaterThanOrEqual(previousRight);
      previousRight = box.right;
      expect(box.right, `${width}px: toolbar right edge`).toBeLessThanOrEqual(
        width,
      );
    }
    // A line crossing all eight controls excludes a second zoom row.
    const lastTop = Math.max(...boxes.map((box) => box.top));
    const firstBottom = Math.min(...boxes.map((box) => box.bottom));
    expect(lastTop).toBeLessThan(firstBottom);
    if (width === 1280) {
      await expect(graphic).toHaveAttribute("data-detail", "overview");
      await expect(map.locator("[data-concept-semantic-status]")).toBeHidden();
    }
    // Hiding graph-only actions must keep the view selector in place.
    const position = () =>
      map.locator("[data-concept-view-switch]").evaluate((element) => {
        const box = element.getBoundingClientRect();
        const mapBox = element
          .closest("[data-concept-map]")!
          .getBoundingClientRect();
        return {
          x: box.x - mapBox.x,
          y: box.y - mapBox.y,
          width: box.width,
          height: box.height,
        };
      });
    const before = await position();
    await list.click();
    const after = await position();
    for (const key of ["x", "y", "width", "height"] as const)
      expect(after[key], `${width}px: ${key}`).toBeCloseTo(before[key], 1);
    await expect(map.locator("[data-concept-expand]")).not.toBeVisible();
    await expect(navigation).toBeHidden();
    await graph.click();
    expect(await position()).toEqual(before);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${width}px: the map fits without horizontal scrolling`,
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await map.getByText("Filters", { exact: true }).click();
  await graphic.focus();
  await graphic.press("ArrowRight");
  await graphic.press("ArrowDown");
  await map.getByRole("button", { name: "Expand graph", exact: true }).click();
  const camera = await graphic.getAttribute("data-camera");
  await graph.focus();
  await graph.press("ArrowRight");
  await expect(list).toBeFocused();
  await expect(list).toHaveAttribute("aria-selected", "true");
  await expect(graphic).not.toBeVisible();
  await expect(map.locator("[data-concept-labels]")).not.toBeVisible();
  await expect(directory.locator("[data-concept-result]:visible")).toHaveCount(
    concepts.length,
  );
  await expect(
    map.getByRole("button", { name: "Restore graph size" }),
  ).not.toBeVisible();
  await list.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: test.info().outputPath("concept-list-desktop.png"),
  });
  await graph.click();
  await expect(graphic).toBeVisible();
  await expect(map.locator("[data-concept-labels]")).toBeVisible();
  await expect(graphic).toHaveAttribute("data-camera", camera!);
  await list.click();
  await reading.selectOption("/chapters/architecture/");
  await search.fill("cache");
  await expect(reading).toHaveValue("/chapters/architecture/");
  await expect(directory.locator("[data-concept-result]:visible")).toHaveCount(
    1,
  );
  await group.selectOption("Architecture");
  await expect(search).toHaveValue("cache");
  await expect(
    directory.locator("[data-concept-group-tag]:visible"),
  ).toHaveCount(1);
  await expect(map.locator("[data-concept-group-help]")).toContainText(
    "Marked cards",
  );
  await graph.click();
  await expect(reading).toHaveValue("/chapters/architecture/");
  await expect(group).toHaveValue("Architecture");
  await expect(search).toHaveValue("cache");
  await expect(map.locator("[data-concept-node]:visible")).toHaveCount(1);
  await graphic.scrollIntoViewIfNeeded();
  await expect(
    map.getByRole("link", { name: "Explore Cache", exact: true }),
  ).toBeInViewport();
  await expect(directory).not.toBeVisible();
  await list.click();
  await search.fill("nonexistent-topic");
  await expect(directory.locator("[data-concept-empty]")).toBeVisible();
  await expect(reading).toHaveValue("/chapters/architecture/");
  await search.fill("");
  await expect(reading).toHaveValue("/chapters/architecture/");
  await expect(directory.locator("[data-concept-result]:visible")).toHaveCount(
    10,
  );
  await map.getByRole("button", { name: "Reset view", exact: true }).click();
  await expect(list).toHaveAttribute("aria-selected", "true");
  await expect(directory.locator("[data-concept-result]:visible")).toHaveCount(
    concepts.length,
  );
  await expect(page).toHaveURL(/view=list/);
  await page.reload();
  await expect(list).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("searchbox")).toHaveCount(1);
  await list.press("End");
  await expect(graph).toBeFocused();
  await expect(graph).toHaveAttribute("aria-selected", "true");
  await graph.press("Home");
  await expect(list).toBeFocused();
  expect(
    (await new AxeBuilder({ page }).include(".concept-reference").analyze())
      .violations,
  ).toEqual([]);
});

test("concept fragments reveal the list and retain a usable reference", async ({
  page,
}) => {
  await page.goto("/concepts/?q=retry#queue");
  const list = page.getByRole("tab", { name: "List", exact: true });
  const graph = page.getByRole("tab", { name: "Graph", exact: true });
  await expect(list).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#queue")).toBeVisible();
  await expect(page.getByLabel("Find a concept", { exact: true })).toHaveValue(
    "",
  );
  await graph.click();
  await page.reload();
  await expect(graph).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".concept-directory")).not.toBeVisible();
  await page.evaluate(() => {
    location.hash = "latency";
  });
  await expect(list).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#latency")).toBeVisible();
  await expect(page).toHaveURL(/\/concepts\/#latency$/);
});

test("bookmarks for the merged concept open Feedback loop", async ({
  page,
}) => {
  await page.goto("/concepts/#loop-engineering");
  await expect(page.getByRole("tab", { name: "List" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(
    page.getByRole("heading", { name: "Feedback loop", exact: true }),
  ).toBeInViewport();

  await page.goto("/concepts/?topic=loop-engineering");
  await expect(page.locator("#reference-concepts-focus")).toHaveValue(
    "feedback-loop",
  );
  await expect(page).toHaveURL(/\?topic=feedback-loop$/);
});

test("shared search and view switching remain usable on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/concepts/?view=list&q=retry");
  await selectBookTheme(page, "dark");
  const list = page.getByRole("tab", { name: "List", exact: true });
  const graph = page.getByRole("tab", { name: "Graph", exact: true });
  await expect(page.getByLabel("Find a concept", { exact: true })).toHaveValue(
    "retry",
  );
  await expect(page.locator("[data-concept-result]:visible")).toHaveCount(1);
  await page.locator("[data-concept-select=retry]").click();
  const pane = page.getByRole("dialog", { name: "Retry policy", exact: true });
  await expect(pane).toBeVisible();
  await pane.getByRole("button", { name: "Close concept reference" }).click();
  await list.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: test.info().outputPath("concept-list-mobile.png"),
  });
  expect(
    (await new AxeBuilder({ page }).include(".concept-reference").analyze())
      .violations,
  ).toEqual([]);
  await graph.click();
  await expect(page.locator("[data-concept-result]:visible")).toHaveCount(0);
  await expect(
    page.locator("#concept-graph [data-concept-node]:visible"),
  ).toHaveCount(1);
  await expect(page.getByLabel("Find a concept", { exact: true })).toHaveValue(
    "retry",
  );
  await page.screenshot({
    path: test.info().outputPath("concept-graph-mobile.png"),
  });
  expect(
    (await new AxeBuilder({ page }).include(".concept-reference").analyze())
      .violations,
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
