import { selectBookTheme } from "./site-settings.helpers.ts";
import { expect, test } from "@playwright/test";

test.describe("book reading layout", () => {
  test("mobile reading collapses the outline until scrolling up or focusing it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/chapters/benchmarking/");
    const toggle = page.locator("#book-navigation summary");
    const label = toggle.locator(".book-panel-label");
    await expect(toggle).toBeInViewport();
    await page.evaluate(() => scrollBy({ top: 500, behavior: "instant" }));
    await expect(label).toBeHidden();
    await expect(toggle.locator("svg")).toBeInViewport();
    await page.evaluate(() => scrollBy({ top: -60, behavior: "instant" }));
    await expect(label).toBeVisible();
    await page.evaluate(() => scrollBy({ top: 100, behavior: "instant" }));
    await expect(label).toBeHidden();
    await toggle.focus();
    await expect(label).toBeVisible();
  });

  test("current project briefs start with the title before downloads", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of [
      "/project/contract/",
      "/project/grading/",
      "/project/establish/",
      "/project/deadlines/",
    ]) {
      await page.goto(path);
      const title = page.locator("main h1");
      await expect(title).toBeInViewport({ ratio: 1 });
      expect((await title.boundingBox())!.y).toBeLessThan(200);
      await expect(page.locator("main h1 ~ .project-downloads")).toBeVisible();
    }
  });
  test("skip navigation includes the homepage introduction and first action", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Start reading" }),
    ).toBeFocused();
  });

  test("wide commands and tables scroll by keyboard only when needed", async ({
    page,
  }) => {
    for (const [route, selector] of [
      ["/agents/", "pre:has(code.language-bash)"],
      ["/project/", ".project-prose > table"],
    ] as const) {
      await page.setViewportSize({ width: 320, height: 780 });
      await page.goto(route);
      const block = page.locator(selector).first();
      await expect(block).toHaveAttribute("tabindex", "0");
      await block.focus();
      await page.keyboard.press("ArrowRight");
      await expect
        .poll(() => block.evaluate((el) => el.scrollLeft))
        .toBeGreaterThan(0);
      await page.setViewportSize({ width: 1440, height: 900 });
      await expect(block).not.toHaveAttribute("tabindex", "0");
    }
  });

  test("marks the current page or parent section in the primary navigation", async ({
    page,
  }) => {
    const active = page
      .getByRole("navigation", { name: "Primary" })
      .locator("[aria-current]");
    for (const [path, title, state] of [
      ["/contents/", "Contents", "page"],
      ["/chapters/benchmarking/", "Contents", "location"],
      ["/case-studies/kirjolab/", "Cases", "location"],
      ["/project/grading/", "Project", "location"],
      ["/demos/", "Demos", "page"],
      ["/concepts/", "Concepts", "page"],
    ] as const) {
      await page.goto(path);
      await expect(active).toHaveText(title);
      await expect(active).toHaveAttribute("aria-current", state);
    }
    await page.goto("/");
    await expect(active).toHaveCount(0);
  });

  test("copies the setup endpoint and both commands as plain text", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/agents/");
    const main = page.getByRole("main");
    const endpoint = "https://scalableweb.dev/mcp";
    await main.getByRole("button", { name: "Copy URL" }).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(endpoint);
    await main.getByRole("button", { name: "Copy commands" }).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(`codex mcp add scalableweb --url ${endpoint}\ncodex mcp list`);
  });

  test("selects the setup command when clipboard access is blocked", async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", { value: undefined }),
    );
    await page.goto("/notebook/setup/");
    const block = page.locator("pre:has(code.language-sh)").first();
    await page
      .getByRole("button", { name: /Copy command/ })
      .first()
      .click();
    await expect(
      page.getByRole("button", { name: /copy manually/ }),
    ).toBeVisible();
    expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe(
      (await block.innerText()).trim(),
    );
  });

  test("starts with the book introduction", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Browse contents", exact: true }),
    ).toHaveAttribute("href", "/contents/");
    await page.getByRole("link", { name: "Start reading" }).click();

    await expect(page).toHaveURL(/\/chapters\/introduction\/$/);
    await expect(page.locator(".chapter-main h1")).toContainText(
      "Elements of Scalable Web Development",
    );
  });

  test("opens the tail latency simulator from the homepage question", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Try the latency simulator" }).click();
    await expect(page).toHaveURL(
      "/chapters/benchmarking/#demo-tail-latency-simulator",
    );
    await expect(page.locator("#demo-tail-latency-simulator")).toBeInViewport();
  });

  test("keeps homepage project links and their arrows inside each card", async ({
    page,
  }) => {
    await page.goto("/");
    for (const width of [768, 769, 820]) {
      await page.setViewportSize({ width, height: 900 });
      for (const name of [
        "Can a fast average hide slow requests?",
        "Course project",
      ]) {
        const card = page.getByRole("region", { name, exact: true });
        const link = card.getByRole("link");
        const arrow = link.getByText("→", { exact: true });
        await expect(arrow).toBeVisible();
        const cardBox = (await card.boundingBox())!;
        for (const target of [link, arrow]) {
          const box = (await target.boundingBox())!;
          expect(box.x, `${name} at ${width}px`).toBeGreaterThanOrEqual(
            cardBox.x,
          );
          expect(
            box.x + box.width,
            `${name} at ${width}px`,
          ).toBeLessThanOrEqual(cardBox.x + cardBox.width);
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });

  test("shows only the Git update date below the chapter title", async ({
    page,
  }) => {
    await page.goto("/chapters/scalable-development/");

    const heading = page.locator(".prose > h1");
    const history = page.locator(".prose > .chapter-history");

    await expect(history).toHaveText(/^Updated \w+ \d+, \d{4}$/, {
      useInnerText: true,
    });
    const dates = history.locator("time:visible");
    await expect(dates).toHaveCount(1);
    await expect(dates).toBeVisible();
    await expect(dates).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}T/);
    await expect(heading.locator("xpath=following-sibling::*[1]")).toHaveClass(
      "chapter-history",
    );
  });

  test("opens the chapter outline before book contents on phones", async ({
    page,
  }) => {
    await page.goto("/chapters/benchmarking/");
    await page.setViewportSize({ width: 390, height: 844 });
    const navigation = page.locator("#book-navigation");
    const toggle = navigation.locator("summary");
    await expect(toggle).toHaveAccessibleName("Show chapter outline");
    await toggle.click();
    await expect(
      navigation.getByRole("navigation").first(),
    ).toHaveAccessibleName("On this page");
    await expect(
      navigation.getByRole("navigation").nth(1),
    ).toHaveAccessibleName("Book contents");
    await page.keyboard.press("Tab");
    await expect(navigation.locator(".local-toc a").first()).toBeFocused();
    await navigation
      .getByRole("link", { name: /Why do we need observability/ })
      .click();
    await expect(page.locator("h2:focus")).toContainText(
      "Why do we need observability?",
    );
    await expect(toggle).toHaveAccessibleName("Show chapter outline");
  });

  test("keeps body copy within a readable line length", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/chapters/scalable-development/");

    const paragraph = page.locator(".prose > p:not(.chapter-kicker)").first();
    await expect(paragraph).toBeVisible();

    const { paragraphWidth, eightyCharactersWidth } = await paragraph.evaluate(
      (element) => {
        const ruler = document.createElement("span");
        ruler.textContent = "0".repeat(80);
        ruler.style.font = getComputedStyle(element).font;
        ruler.style.position = "absolute";
        ruler.style.visibility = "hidden";
        ruler.style.whiteSpace = "nowrap";
        document.body.append(ruler);

        const widths = {
          paragraphWidth: element.getBoundingClientRect().width,
          eightyCharactersWidth: ruler.getBoundingClientRect().width,
        };
        ruler.remove();
        return widths;
      },
    );

    expect(paragraphWidth).toBeLessThan(eightyCharactersWidth);
  });

  test("keeps setup guides centered with contained code on wide and narrow screens", async ({
    page,
  }) => {
    for (const width of [390, 320, 375, 414, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ["/agents/", "/notebook/setup/"]) {
        await page.goto(route);
        await page.evaluate(() => document.fonts.ready);
        const main = page.getByRole("main");
        await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
        const mainBox = await main.boundingBox();
        const codeBox = await main.locator("pre").first().boundingBox();
        expect(mainBox).not.toBeNull();
        expect(codeBox).not.toBeNull();
        expect(mainBox!.width).toBeLessThanOrEqual(Math.min(width, 960));
        expect(
          Math.abs(mainBox!.x + mainBox!.width / 2 - width / 2),
        ).toBeLessThan(1);
        expect(codeBox!.x).toBeGreaterThanOrEqual(mainBox!.x + 16);
        expect(codeBox!.x + codeBox!.width).toBeLessThanOrEqual(
          mainBox!.x + mainBox!.width - 16,
        );
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow, `${route} at ${width}px`).toBe(0);

        const anchors = main.locator(".heading-anchor");
        const anchorBounds = await anchors.evaluateAll((links) =>
          links.map((link) => {
            const box = link.getBoundingClientRect();
            return {
              label: link.getAttribute("aria-label"),
              left: box.left,
              right: box.right,
            };
          }),
        );
        expect(anchorBounds.length).toBeGreaterThan(0);
        for (const bounds of anchorBounds) {
          expect(
            bounds.left,
            bounds.label || "heading link",
          ).toBeGreaterThanOrEqual(0);
          expect(
            bounds.right,
            bounds.label || "heading link",
          ).toBeLessThanOrEqual(width);
        }

        const anchor = main.locator("h2 .heading-anchor").first();
        await anchor.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(anchor).toBeFocused();
        await expect
          .poll(() =>
            anchor.evaluate((link) => Number(getComputedStyle(link).opacity)),
          )
          .toBeGreaterThan(0);
        const focused = await anchor.evaluate((link) => {
          const style = getComputedStyle(link);
          const box = link.getBoundingClientRect();
          const clearance =
            parseFloat(style.outlineWidth) +
            Math.max(0, parseFloat(style.outlineOffset));
          return {
            left: box.left - clearance,
            right: box.right + clearance,
            outline: style.outlineStyle,
            outlineWidth: parseFloat(style.outlineWidth),
          };
        });
        expect(focused.outline).not.toBe("none");
        expect(focused.outlineWidth).toBeGreaterThan(0);
        expect(focused.left).toBeGreaterThanOrEqual(0);
        expect(focused.right).toBeLessThanOrEqual(width);
        const destination = new URL(
          (await anchor.getAttribute("href"))!,
          page.url(),
        ).href;
        await page.keyboard.press("Tab");
        await expect(anchor).not.toBeFocused();
        await page.keyboard.press("Shift+Tab");
        await expect(anchor).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(destination);

        if (width < 600) {
          const blocks = main.locator("pre");
          const index = await blocks.evaluateAll((elements) =>
            elements.findIndex(
              (element) => element.scrollWidth > element.clientWidth,
            ),
          );
          expect(
            index,
            `Expected a long code example on ${route}`,
          ).toBeGreaterThanOrEqual(0);
          const code = blocks.nth(index);
          await expect(code).toHaveCSS("overflow-x", /auto|scroll/);
          await code.evaluate((element) => {
            element.scrollLeft = element.scrollWidth;
          });
          expect(
            await code.evaluate((element) => element.scrollLeft),
          ).toBeGreaterThan(0);
          expect(await page.evaluate(() => window.scrollX)).toBe(0);
        }
      }
    }
  });

  test("keeps paragraph-to-list spacing in the prose rhythm", async ({
    page,
  }) => {
    await page.goto("/chapters/benchmarking/");

    const introduction = page.locator(".prose > p + p:has(+ ul)").first();
    const precedingParagraph = introduction.locator(
      "xpath=preceding-sibling::p[1]",
    );
    const followingList = introduction.locator(
      "xpath=following-sibling::ul[1]",
    );

    await expect(introduction).toBeVisible();
    await expect(precedingParagraph).toBeVisible();
    await expect(followingList).toBeVisible();

    const paragraphGap = await verticalGap(precedingParagraph, introduction);
    const listGap = await verticalGap(introduction, followingList);

    expect(Math.abs(listGap - paragraphGap)).toBeLessThan(1);
  });

  test("ships theme-aware syntax highlighting as generated HTML", async ({
    page,
    request,
  }) => {
    const response = await request.get("/appendices/advanced-web-boundaries/");
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(
      '<span class="hljs-keyword">type</span>',
    );

    await page.goto("/appendices/advanced-web-boundaries/");

    const code = page
      .locator(".prose > pre > code.language-ts")
      .filter({ has: page.locator(".hljs-string") })
      .first();
    const keyword = code.locator(".hljs-keyword").first();
    const string = code.locator(".hljs-string").first();
    await expect(code).toBeVisible();
    await expect(keyword).toBeVisible();
    await expect(string).toBeVisible();

    const themePalettes = new Set<string>();
    for (const theme of ["light", "dark", "sepia", "contrast", "calm"]) {
      await selectBookTheme(page, theme);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      const palette = await code.evaluate((element) => {
        const pre = element.closest("pre");
        const keywordToken = element.querySelector(".hljs-keyword");
        const stringToken = element.querySelector(".hljs-string");
        if (!pre || !keywordToken || !stringToken) {
          throw new Error("Expected a highlighted code block");
        }

        return {
          background: getComputedStyle(pre).backgroundColor,
          foreground: getComputedStyle(element).color,
          keyword: getComputedStyle(keywordToken).color,
          string: getComputedStyle(stringToken).color,
        };
      });

      expect(palette.keyword).not.toBe(palette.foreground);
      expect(palette.keyword).not.toBe(palette.string);
      themePalettes.add(JSON.stringify(palette));
    }

    expect(themePalettes.size).toBe(5);
  });

  test("fits the first three chapter links above the fold on a phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contents/");

    const firstPartCards = page
      .locator(".book-part:has(.chapter-grid > li:nth-child(3))")
      .first()
      .locator(".chapter-grid > li > a, .chapter-grid > li > .chapter-card");
    await expect(firstPartCards).toHaveCount(3);

    for (const link of await firstPartCards.all()) {
      await expect(link).toBeInViewport({ ratio: 1 });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("lists appendices A through D in reading order in one column", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/contents/");

    const cards = page.locator(
      '.book-part[aria-labelledby="appendices-heading"] .chapter-grid > li',
    );
    const appendices = [
      ["Appendix A", "/appendices/reproducible-environments/"],
      ["Appendix B", "/appendices/advanced-web-boundaries/"],
      ["Appendix C", "/appendices/scalability-models/"],
      ["Appendix D", "/appendices/durable-workflows/"],
    ] as const;
    await expect(cards).toHaveCount(appendices.length);
    for (const [index, [label, url]] of appendices.entries()) {
      const link = cards.nth(index).getByRole("link");
      await expect(link.getByText(label, { exact: true })).toBeVisible();
      await expect(link).toHaveAttribute("href", url);
    }

    const rowCounts = await cards.evaluateAll((items) => {
      const rows = new Map<number, number>();
      for (const item of items) {
        const top = Math.round(item.getBoundingClientRect().top);
        rows.set(top, (rows.get(top) || 0) + 1);
      }
      return [...rows.values()];
    });

    expect(rowCounts).toEqual([1, 1, 1, 1]);
  });

  test("renders scientific citations and the chapter bibliography", async ({
    page,
  }) => {
    await page.goto("/chapters/scalable-development/");

    const citation = page.locator(
      '.semantic-citation[data-citation="poole2023artificial"]',
    );
    await expect(citation).toContainText("Poole & Mackworth");
    await expect(page.locator(".semantic-bibliography")).toContainText(
      "Artificial Intelligence: Foundations of Computational Agents",
    );
    await expect(citation).toHaveAttribute(
      "href",
      "#reference-poole2023artificial",
    );

    await citation.click();
    await expect(page).toHaveURL(/#reference-poole2023artificial$/);
    await expect(page.locator("#reference-poole2023artificial")).toBeVisible();
  });

  test("numbers tables and links references to the table itself", async ({
    page,
  }) => {
    await page.goto("/appendices/scalability-models/");

    const table = page.locator('[id="table:scalability-laws"]');
    const reference = page.locator(
      'a.semantic-reference[href="#table:scalability-laws"]',
    );

    await expect(table.locator("caption")).toContainText(
      "Table C.1. Formal scalability models",
    );
    await reference.click();
    await expect(page).toHaveURL(/#table:scalability-laws$/);
    await expect(table).toHaveCSS("outline-style", "solid");
  });

  test("contains wide prose tables without widening the mobile page", async ({
    page,
  }) => {
    for (const { width, path, id } of [
      {
        width: 390,
        path: "/appendices/advanced-web-boundaries/",
        id: "table:api-interaction-styles",
      },
      {
        width: 320,
        path: "/chapters/agent-fleets/#correction-lab",
        id: "table:fleet-correction-faults",
      },
    ]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      const table = page.locator(`[id="${id}"]`);
      await expect(table).toBeVisible();

      const geometry = await table.evaluate((element) => ({
        clientWidth: element.clientWidth,
        overflowX: getComputedStyle(element).overflowX,
        pageClientWidth: document.documentElement.clientWidth,
        pageScrollWidth: document.documentElement.scrollWidth,
        scrollWidth: element.scrollWidth,
      }));

      expect(geometry.overflowX).toBe("auto");
      expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);
      expect(geometry.pageScrollWidth).toBeLessThanOrEqual(
        geometry.pageClientWidth + 1,
      );
    }
  });

  test("wide screens fit both navigation lists beside each other without moving the reading column", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto("/chapters/benchmarking/");
    const navigation = page.locator("#book-navigation");
    const contents = navigation.locator("#book-contents-panel");
    const outline = navigation.locator(".local-toc");
    const paragraph = page.locator(".prose > p:not(.chapter-kicker)").first();
    const book = (await contents.boundingBox())!;
    const sections = (await outline.boundingBox())!;
    const reading = (await paragraph.boundingBox())!;
    expect(book.x).toBeGreaterThan(0);
    expect(book.x + book.width).toBeLessThan(sections.x);
    expect(book.y).toBe(sections.y);
    expect(sections.x + sections.width).toBeLessThan(reading.x);
    await navigation.locator("summary").click();
    expect((await paragraph.boundingBox())!.x).toBeCloseTo(reading.x, 0);
    await navigation.locator("summary").click();
    await page.setViewportSize({ width: 1440, height: 900 });
    const stacked = (await contents.boundingBox())!;
    expect(stacked.y + stacked.height).toBeLessThan(
      (await outline.boundingBox())!.y,
    );
  });

  test("shows both navigation lists and expands demos when folded", async ({
    page,
  }) => {
    await page.goto("/chapters/scaling/#saturation-boundary-lab");

    const main = page.locator(".chapter-main");
    const demo = page.locator("[data-saturation-boundary-demo]");
    const bodyParagraph = page
      .locator(".prose > p:not(.chapter-kicker)")
      .first();
    const navigation = page.locator("#book-navigation");
    const navigationPanel = navigation.locator("details");
    const navigationToggle = navigation.locator("summary");
    const bookContents = navigation.getByRole("heading", {
      name: "Book contents",
    });
    const pageOutline = navigation.getByRole("heading", {
      name: "On this page",
    });

    await expect(navigation).toBeVisible();
    await expect(navigationPanel).toHaveAttribute("open", "");
    await expect(bookContents).toBeInViewport();
    await expect(pageOutline).toBeInViewport();
    const defaultMainWidth = await elementWidth(main);
    const defaultDemoWidth = await elementWidth(demo);
    expect(await rightEdgeExtension(demo, main)).toBeGreaterThan(180);

    const bodyGeometryDuringFold = await navigationToggle.evaluate(
      async (toggle) => {
        const paragraph = document.querySelector<HTMLElement>(
          ".prose > p:not(.chapter-kicker)",
        );
        if (!paragraph) {
          throw new Error("Missing body paragraph");
        }

        const centers: number[] = [];
        const widths: number[] = [];
        const startedAt = performance.now();
        toggle.click();

        while (performance.now() - startedAt < 340) {
          await new Promise(requestAnimationFrame);
          const box = paragraph.getBoundingClientRect();
          centers.push(box.left + box.width / 2);
          widths.push(box.width);
        }

        return { centers, widths };
      },
    );
    await expect(navigationPanel).not.toHaveAttribute("open", "");
    expect(
      Math.max(...bodyGeometryDuringFold.centers) -
        Math.min(...bodyGeometryDuringFold.centers),
    ).toBeLessThan(2);
    expect(
      Math.max(...bodyGeometryDuringFold.widths) -
        Math.min(...bodyGeometryDuringFold.widths),
    ).toBeLessThan(2);
    await expect(navigationToggle).toHaveAttribute(
      "aria-label",
      "Show navigation",
    );
    await expect(navigation.locator(".book-panel-icon")).toBeVisible();
    await expect
      .poll(() =>
        centerDelta(navigationToggle, navigation.locator(".book-panel-icon")),
      )
      .toBeLessThan(2);
    await expect
      .poll(() => horizontalCenterDelta(main, bodyParagraph))
      .toBeLessThan(2);
    await expect
      .poll(() => elementWidth(main))
      .toBeGreaterThan(defaultMainWidth + 180);
    await expect
      .poll(() => elementWidth(demo))
      .toBeGreaterThan(defaultDemoWidth + 160);

    await page.reload();
    await expect(navigationPanel).not.toHaveAttribute("open", "");

    await page.setViewportSize({ width: 1100, height: 844 });
    await expect(navigationPanel).not.toHaveAttribute("open", "");
    await navigationToggle.click();
    await expect(bookContents).toBeInViewport();
    await expect(pageOutline).toBeInViewport();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(navigationPanel).not.toHaveAttribute("open", "");
  });
});

async function elementWidth(locator: import("@playwright/test").Locator) {
  const box = await locator.boundingBox();
  if (!box) {
    throw new Error("Expected a visible element with a bounding box");
  }
  return box.width;
}

async function verticalGap(
  first: import("@playwright/test").Locator,
  second: import("@playwright/test").Locator,
) {
  const [firstBox, secondBox] = await Promise.all([
    first.boundingBox(),
    second.boundingBox(),
  ]);
  if (!firstBox || !secondBox) {
    throw new Error("Expected visible elements with bounding boxes");
  }
  return secondBox.y - (firstBox.y + firstBox.height);
}

async function centerDelta(
  container: import("@playwright/test").Locator,
  child: import("@playwright/test").Locator,
) {
  const containerBox = await container.boundingBox();
  const childBox = await child.boundingBox();
  if (!containerBox || !childBox) {
    throw new Error("Expected visible elements with bounding boxes");
  }

  const horizontal = Math.abs(
    containerBox.x + containerBox.width / 2 - (childBox.x + childBox.width / 2),
  );
  const vertical = Math.abs(
    containerBox.y +
      containerBox.height / 2 -
      (childBox.y + childBox.height / 2),
  );

  return Math.max(horizontal, vertical);
}

async function horizontalCenterDelta(
  container: import("@playwright/test").Locator,
  child: import("@playwright/test").Locator,
) {
  const containerBox = await container.boundingBox();
  const childBox = await child.boundingBox();
  if (!containerBox || !childBox) {
    throw new Error("Expected visible elements with bounding boxes");
  }

  return Math.abs(
    containerBox.x + containerBox.width / 2 - (childBox.x + childBox.width / 2),
  );
}

async function rightEdgeExtension(
  element: import("@playwright/test").Locator,
  container: import("@playwright/test").Locator,
) {
  const elementBox = await element.boundingBox();
  const containerBox = await container.boundingBox();
  if (!elementBox || !containerBox) {
    throw new Error("Expected visible elements with bounding boxes");
  }

  return (
    elementBox.x + elementBox.width - (containerBox.x + containerBox.width)
  );
}
