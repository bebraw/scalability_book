import { expect, test, type Locator, type Page } from "@playwright/test";
import { readBookPassage } from "../../shared/book-retrieval.ts";
import { toggleTeachingAssistant } from "./learning-workspace.helpers.ts";

const chapter = "/chapters/what-is-scalability/";
const nextChapter = "/chapters/benchmarking/";

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("the architecture chapter's saved cache example opens at its first line", async ({
  page,
}) => {
  const fragment = "#query-parameters-and-cache-identity";
  await page.goto("/chapters/architecture/");
  await page
    .locator(`.prose a[href="/appendices/advanced-web-boundaries/${fragment}"]`)
    .click();
  await expect(page).toHaveURL(
    "/appendices/advanced-web-boundaries/" + fragment,
  );
  await expect(
    page.getByText("Cache identity.", { exact: true }),
  ).toBeInViewport();
  await expect(page.locator(".prose > h4")).toHaveCount(0);
});

test("tracks the current section while reading and keeps both lists in reach beside the assistant", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(chapter);
  await openAssistant(page);
  const navigation = page.locator("#book-navigation");
  const activeLink = navigation.locator(
    '.local-toc a[aria-current="location"]',
  );
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(activeLink).toHaveAttribute("href", "#references");
  const currentSection = page.locator(".prose #project-artifact");
  await currentSection.evaluate((element) =>
    element.scrollIntoView({ block: "start" }),
  );
  await expect(activeLink).toHaveAttribute("href", "#project-artifact");
  await expect(activeLink).toBeInViewport({ ratio: 1 });

  const next = navigation.locator(`a[href="${nextChapter}"]`);
  await next.focus();
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  await expect(currentSection).toBeInViewport();
  await expect(activeLink).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(nextChapter);
  await expect(
    page.locator('.book-sidebar a[aria-current="page"]'),
  ).toHaveAttribute("href", nextChapter);
});

for (const width of [1024, 390]) {
  test(`a reader can reach sections and chapters from lower in the page at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(chapter);
    await page
      .locator(".prose #summary")
      .evaluate((element) => element.scrollIntoView({ block: "center" }));

    const navigation = page.locator("#book-navigation");
    const toggle = navigation.locator("summary");
    await expect(navigation.locator("details")).not.toHaveAttribute("open", "");
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await toggle.click();
    const sectionLink = navigation.getByRole("link", {
      name: "Reason from pressure to evidence",
    });
    await sectionLink.focus();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(sectionLink).toBeHidden();

    await page.keyboard.press("Enter");
    await sectionLink.click();
    await expect(page).toHaveURL(chapter + "#reason-from-pressure-to-evidence");
    await expect(sectionLink).toBeHidden();
    await expectUncoveredHeading(page.locator("h2:target"));

    await expect(toggle).toBeInViewport({ ratio: 1 });
    await toggle.click();
    await navigation.locator(`a[href="${nextChapter}"]`).click();
    await expect(page).toHaveURL(nextChapter);
    await expect(navigation.locator("details")).not.toHaveAttribute("open", "");
  });
}

for (const [width, height] of [
  [320, 568],
  [844, 390],
]) {
  test(`The assistant leaves navigation links clickable at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto(chapter);
    const notebook = await openAssistant(page);
    await page
      .locator(".prose #summary")
      .evaluate((element) => element.scrollIntoView({ block: "center" }));

    const navigation = page.locator("#book-navigation details");
    const toggle = navigation.locator("summary");
    await expect(navigation).toHaveJSProperty("open", false);
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await toggle.click();
    await navigation.getByRole("link", { name: "Project artifact" }).click();
    await expect(page).toHaveURL(chapter + "#project-artifact");
    await expect(page.locator("h2:target")).toBeFocused();
    await expect(navigation).toHaveJSProperty("open", false);
    await expect(notebook).toBeVisible();
  });
}

test("a tablet reader can navigate within the published project edition", async ({
  page,
}) => {
  const edition = "/project/requirements/2026-10-v2/";
  await page.setViewportSize({ width: 1024, height: 844 });
  await page.goto("/project/introduction/");
  const myCourses = page.getByRole("link", { name: "MyCourses", exact: true });
  await expect(page.locator(".project-prose > p").first()).toContainText(
    "Aalto, spring 2027",
  );
  await expect(myCourses).toBeVisible();
  await expect(myCourses).toHaveAttribute(
    "href",
    "https://mycourses.aalto.fi/course/view.php?id=50783",
  );
  const hostedLinks = page.locator('a[href^="/course/"]');
  await expect(hostedLinks).toHaveCount(0);
  await page.goto(edition + "establish/");
  await expect(
    page.getByRole("navigation", { name: "Submissions and grades" }),
  ).toHaveCount(0);
  await expect(hostedLinks).toHaveCount(0);
  const navigation = page.getByRole("complementary", {
    name: "Project navigation",
  });
  const section = navigation.getByRole("link", {
    name: "Purpose",
    exact: true,
  });
  await expect(section).toBeHidden();
  await navigation.locator("summary").click();
  await section.click();
  await expect(page).toHaveURL(edition + "establish/#purpose");
  await expect(section).toBeHidden();
  await expect(page.locator("h2:target")).toBeFocused();
  await expectUncoveredHeading(page.locator("h2:target"));
  await navigation.locator("summary").click();
  await navigation.getByRole("link", { name: /Challenge/ }).click();
  await expect(page).toHaveURL(edition + "challenge/");
});

test("a phone reader can use the outline and leave a case from inside the article", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/case-studies/kirjolab/#what-i-would-do-differently");
  const navigation = page.getByRole("complementary", {
    name: "Case study navigation",
  });
  const toggle = navigation.locator("summary");
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await toggle.press("Enter");
  const section = navigation.getByRole("link", { name: "Case at a glance" });
  await section.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.press("Enter");
  await section.press("Enter");
  await expect(page).toHaveURL("/case-studies/kirjolab/#case-at-a-glance");
  await expect(page.locator("h2:target")).toBeFocused();
  await expectUncoveredHeading(page.locator("h2:target"));
  await toggle.click();
  await navigation.getByRole("link", { name: "All case studies" }).click();
  await expect(page).toHaveURL("/case-studies/");
});

test.describe("optional prose exercises", () => {
  const architecture = "/chapters/architecture/";
  const cacheId = "local-practice-http-caching";
  const cacheTitle =
    "Optional exercise — Check what the browser reuses from its HTTP cache";

  test("opens the exercise when following a saved chapter link or changing the fragment", async ({
    page,
  }) => {
    await page.goto("/concepts/#cache");
    await page
      .getByRole("link", {
        name: "Local practice: implement HTTP cache policy",
      })
      .click();
    await expect(page).toHaveURL(architecture + "#" + cacheId);

    const cache = page.locator("details", {
      has: page.locator("summary", { hasText: cacheTitle }),
    });
    await expect(
      cache.getByRole("link", { name: "course workspace" }),
    ).toBeInViewport();

    const ownership = page.locator("details", {
      has: page.locator("summary", {
        hasText: "What do the teams mean by closed?",
      }),
    });
    await expect(ownership).toHaveJSProperty("open", false);
    await page.goto(architecture + "#when-two-teams-say-closed");
    await expect(
      ownership.getByRole("link", {
        name: "Optional reading on the cost of alignment",
      }),
    ).toBeVisible();
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("keeps the task discoverable and its instructions keyboard accessible outside the chapter outline", async ({
      page,
    }) => {
      await page.goto(architecture);
      const exercise = page.locator("details", {
        has: page.locator("summary", { hasText: cacheTitle }),
      });
      const summary = exercise.locator("summary");
      const bodyLink = exercise.getByRole("link", {
        name: "course workspace",
      });
      await expect(summary).toBeVisible();
      await expect(bodyLink).toBeHidden();
      const outline = page.locator(".local-toc");
      await expect(
        outline.locator('a[href="#when-can-we-reuse-previous-work"]'),
      ).toHaveCount(1);
      await expect(outline.locator(`a[href="#${cacheId}"]`)).toHaveCount(0);

      await summary.press("Enter");
      await expect(bodyLink).toBeVisible();
      await summary.press("Space");
      await expect(bodyLink).toBeHidden();

      await page.goto(architecture + "#" + cacheId);
      await expect(bodyLink).toBeInViewport();
    });
  });
});

test.describe("reading navigation without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("a field note stays visible in the reading, outline, and published passage", async ({
    page,
    request,
  }) => {
    const route = "/chapters/reality/";
    const id = "field-note-when-caching-complexity-became-an-availability-risk";
    const title = "When caching complexity became an availability risk";
    const observation =
      "Under high production load, the repeated requests exhausted the quota.";
    await page.goto(route);
    const heading = page.getByRole("heading", {
      name: new RegExp(title),
      level: 3,
    });
    await expect(heading).toHaveAttribute("id", id);
    await expect(
      heading.getByText("Field note", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText(observation, { exact: false })).toBeVisible();

    const navigation = page.locator("#book-navigation");
    await navigation.locator("summary").press("Enter");
    await navigation
      .getByRole("link", { name: new RegExp(title) })
      .press("Enter");
    await expect(page).toHaveURL(route + "#" + id);
    await expect(heading).toBeInViewport();

    const index = await request.get("/concepts/passages.json");
    const passage = readBookPassage(
      await index.json(),
      new URL(page.url()).origin,
      page.url(),
    );
    expect(passage.text).toContain(title);
    expect(passage.text).toContain(observation);
  });

  test("a student can open a section from the native disclosure", async ({
    page,
  }) => {
    await page.goto("/project/establish/#solo-route");
    const navigation = page.getByRole("complementary", {
      name: "Project navigation",
    });
    await navigation.locator("summary").press("Enter");
    await navigation
      .getByRole("link", { name: "What to do and submit" })
      .press("Enter");
    await expect(page).toHaveURL("/project/establish/#what-to-do-and-submit");
    await expectUncoveredHeading(page.locator("h2:target"));
  });
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`without JavaScript, motion preference ${reducedMotion}`, () => {
    test.use({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
      contextOptions: { reducedMotion },
    });

    test("the native disclosure offers working chapter and section links", async ({
      page,
    }) => {
      await page.goto(chapter + "#summary");
      expect(
        await page.evaluate(
          () => matchMedia("(prefers-reduced-motion: reduce)").matches,
        ),
      ).toBe(reducedMotion === "reduce");
      const navigation = page.locator("#book-navigation");
      const sectionLink = navigation.getByRole("link", {
        name: "Four pressures on a web application",
      });
      const toggle = navigation.locator("summary");
      await expect(sectionLink).toBeHidden();
      await expect(toggle).toBeInViewport({ ratio: 1 });
      await expectUncoveredHeading(page.locator("h2:target"));
      await toggle.press("Enter");
      await sectionLink.press("Enter");
      await expect(page).toHaveURL(
        chapter + "#four-pressures-on-a-web-application",
      );
      // Sample the first position after the native jump, before any polling.
      expect(await headingIsUncovered(page.locator("h2:target"))).toBe(true);
      const next = navigation.locator(`a[href="${nextChapter}"]`);
      if (!(await next.isVisible())) await toggle.press("Enter");
      await next.press("Enter");
      await expect(page).toHaveURL(nextChapter);
    });
  });
}

async function openAssistant(page: Page) {
  await toggleTeachingAssistant(page);
  const notebook = page.locator("#learning-assistant");
  await expect(notebook).toBeVisible();
  return notebook;
}

async function expectUncoveredHeading(heading: Locator) {
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect.poll(() => headingIsUncovered(heading)).toBe(true);
}

function headingIsUncovered(heading: Locator) {
  return heading.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    return [box.top + 1, box.bottom - 1].every((y) =>
      element.contains(document.elementFromPoint(x, y)),
    );
  });
}
