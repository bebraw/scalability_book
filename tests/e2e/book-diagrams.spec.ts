import { expect, test } from "@playwright/test";
import { selectBookTheme } from "./site-settings.helpers.ts";

test("zoom limits keep keyboard focus and the diagram can be panned without dragging", async ({
  page,
}) => {
  await page.goto("/appendices/scalability-models/#figure-little-law");
  await page.getByRole("button", { name: "Expand diagram" }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Expanded diagram" });
  await expect(dialog).toHaveAccessibleDescription(/arrow keys to pan/);
  const zoom = dialog.getByRole("button", { name: "Zoom in" });
  await zoom.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Enter");
  await expect(zoom).toBeDisabled();
  await expect(zoom).toBeFocused();
  const region = dialog.getByRole("region");
  await region.focus();
  const left = await region.evaluate((el) => el.scrollLeft);
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => region.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(left);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Expand diagram" }),
  ).toBeFocused();
});

test("the expanded diagram matches the reading theme and retains its own arrows", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/chapters/introduction/#course-progression-caption");
  const open = page.getByRole("button", { name: "Expand diagram" });
  await expect(open.locator("svg")).toBeVisible();
  await expect(open).toHaveAttribute("title", "Expand diagram");
  const canvas = page.locator(".book-diagram-canvas");
  expect((await open.boundingBox())!.y).toBeLessThan(
    (await canvas.boundingBox())!.y,
  );
  await expect(canvas).not.toHaveCSS("mask-image", "none");
  await canvas.evaluate((el) => (el.scrollLeft = el.scrollWidth));
  await expect(canvas).toHaveClass(/more-left/);
  await expect(canvas).not.toHaveClass(/more-right/);
  const colors = new Set<string>();
  for (const theme of ["light", "dark", "sepia", "contrast", "calm"]) {
    await selectBookTheme(page, theme);
    const fill = await page
      .locator("figure .book-diagram text")
      .first()
      .evaluate((el) => getComputedStyle(el).fill);
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Expanded diagram" });
    const image = dialog.getByRole("img");
    await expect(image).toHaveAccessibleName(/.+/);
    await expect(image.locator("text").first()).toHaveCSS("fill", fill);
    colors.add(fill);
    expect(
      await image.evaluate((svg) => {
        const arrow = svg
          .querySelector("[marker-end]")!
          .getAttribute("marker-end")!;
        const marker = document.getElementById(arrow.slice(5, -1));
        return (
          svg.contains(marker) &&
          svg.parentElement!.scrollWidth <= svg.parentElement!.clientWidth
        );
      }),
    ).toBe(true);
    await page.keyboard.press("Escape");
  }
  expect(colors.size).toBeGreaterThan(1);
});

test("pinching a diagram keeps the inspected point under the fingers", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Multi-touch input uses CDP.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/appendices/scalability-models/#figure-little-law");
  await page.getByRole("button", { name: "Expand diagram" }).click();
  const dialog = page.getByRole("dialog", { name: "Expanded diagram" });
  const image = dialog.getByRole("img");
  await expect(image).toBeVisible();
  const before = (await image.boundingBox())!;
  const x = before.x + before.width * 0.35;
  const y = before.y + 120;
  const client = await context.newCDPSession(page);
  for (const distance of [35, 45, 55, 70]) {
    await client.send("Input.dispatchTouchEvent", {
      type: distance === 35 ? "touchStart" : "touchMove",
      touchPoints: [
        { id: 1, x: x - distance, y },
        { id: 2, x: x + distance, y },
      ],
    });
  }
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(dialog.getByLabel("Zoom level")).toHaveText("200%");
  const after = (await image.boundingBox())!;
  expect(Math.abs(after.x + after.width * 0.35 - x)).toBeLessThan(3);
});

test("expand a phone diagram, zoom, download both formats and return to reading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/appendices/scalability-models/#figure-little-law");
  const open = page.getByRole("button", { name: "Expand diagram" });
  await open.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Expanded diagram" });
  const image = dialog.getByRole("img");
  await expect(image).toBeVisible();
  const region = dialog.getByRole("region");
  const overflow = () =>
    region.evaluate((el) => el.scrollWidth - el.clientWidth);
  await expect.poll(overflow).toBe(0);
  await page.keyboard.press("+");
  await expect.poll(overflow).toBeGreaterThan(100);
  await expect(dialog.getByLabel("Zoom level")).toHaveText("150%");
  const box = (await region.boundingBox())!;
  const center = box.x + box.width / 2;
  const left = () => region.evaluate((el) => el.scrollLeft);
  expect(await left()).toBeCloseTo((await overflow()) / 2, 0);
  await page.mouse.move(center, box.y + 120);
  await page.mouse.down();
  await page.mouse.move(center - 50, box.y + 120);
  await page.mouse.up();
  expect(await left()).toBeCloseTo((await overflow()) / 2 + 50, 0);
  await page.keyboard.press("0");
  await expect(dialog.getByLabel("Zoom level")).toHaveText("100%");
  await expect.poll(overflow).toBe(0);
  for (const format of ["SVG", "PNG"]) {
    const download = page.waitForEvent("download");
    await dialog.getByRole("link", { name: format }).click();
    expect((await download).suggestedFilename()).toBe(
      `little-law.${format.toLowerCase()}`,
    );
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});

const diagrams = [
  {
    id: "commit-boundary",
    route: "/chapters/architecture/#figure-commit-boundary",
  },
  {
    id: "arrival-models",
    route: "/chapters/benchmarking/#figure-arrival-models",
  },
  {
    id: "little-law",
    route: "/appendices/scalability-models/#figure-little-law",
  },
  {
    id: "coding-loop",
    route: "/chapters/scalable-development/#figure-coding-loop",
  },
  {
    id: "pressure-evidence",
    route: "/chapters/what-is-scalability/#reason-from-pressure-to-evidence",
  },
  {
    id: "dependency-failure",
    route:
      "/chapters/reality/#field-note-when-caching-complexity-became-an-availability-risk",
  },
  {
    id: "three-connected-loops",
    route: "/chapters/recap/#one-system-three-connected-loops",
  },
  {
    id: "shared-knowledge-boundary",
    route: "/case-studies/kirjolab/#what-i-would-do-differently",
  },
] as const;

for (const { id, route } of diagrams) {
  test(`${id} at ${route} keeps its rendered geometry bounded`, async ({
    page,
  }) => {
    await page.goto(route);
    const diagram = page.locator(`[data-book-diagram="${id}"]`);
    await expect(diagram).toBeVisible();

    const geometry = await diagram.evaluate((svg) => {
      const minimumInset = 4;
      const containmentIssues = Array.from(
        svg.querySelectorAll<SVGGElement>("[data-diagram-container]"),
      ).flatMap((container) => {
        const boundary = container
          .querySelector<SVGRectElement>(":scope > rect")
          ?.getBoundingClientRect();
        if (!boundary) return [];

        return Array.from(
          container.querySelectorAll<SVGTextElement>(":scope > text"),
        ).flatMap((label) => {
          const box = label.getBoundingClientRect();
          const inset = {
            bottom: boundary.bottom - box.bottom,
            left: box.left - boundary.left,
            right: boundary.right - box.right,
            top: box.top - boundary.top,
          };

          return Object.values(inset).some((value) => value < minimumInset)
            ? [
                {
                  container: container.dataset.diagramContainer,
                  inset,
                  text: label.textContent?.replace(/\s+/g, " ").trim(),
                },
              ]
            : [];
        });
      });
      const nodes = Array.from(
        svg.querySelectorAll<SVGGElement>("[data-diagram-node]"),
      ).map((node) => ({
        id: node.dataset.diagramNode,
        rect: node
          .querySelector<SVGRectElement>(":scope > rect")!
          .getBoundingClientRect(),
      }));
      const nodeOverlaps = nodes.flatMap((first, firstIndex) =>
        nodes.slice(firstIndex + 1).flatMap((second) => {
          const intersects =
            first.rect.left < second.rect.right &&
            first.rect.right > second.rect.left &&
            first.rect.top < second.rect.bottom &&
            first.rect.bottom > second.rect.top;
          return intersects ? [[first.id, second.id]] : [];
        }),
      );
      const figure = svg.closest("figure")!;
      const canvas = figure
        .querySelector<HTMLElement>(".book-diagram-canvas")!
        .getBoundingClientRect();
      const caption = figure
        .querySelector<HTMLElement>("figcaption")!
        .getBoundingClientRect();

      return {
        captionWidthDifference: Math.abs(caption.width - canvas.width),
        containmentIssues,
        nodeOverlaps,
        pageOverflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });

    expect(geometry.containmentIssues).toEqual([]);
    expect(geometry.nodeOverlaps).toEqual([]);
    expect(geometry.captionWidthDifference).toBeLessThan(1);
    expect(geometry.pageOverflow).toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await page
      .locator(`[data-book-diagram="${id}"]`)
      .evaluate((svg) => {
        const canvas = svg.closest(".book-diagram-canvas")!;
        return {
          hasInternalOverflow: canvas.scrollWidth > canvas.clientWidth,
          pageOverflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        };
      });

    const fitsOnMobile =
      id === "coding-loop" ||
      id === "arrival-models" ||
      id === "little-law" ||
      id === "commit-boundary";
    expect(mobile.hasInternalOverflow).toBe(!fitsOnMobile);
    expect(mobile.pageOverflow).toBeLessThanOrEqual(1);
  });
}
