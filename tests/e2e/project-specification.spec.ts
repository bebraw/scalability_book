import { selectBookTheme } from "./site-settings.helpers.ts";
import { expect, test } from "@playwright/test";

test.describe("project specification", () => {
  test("students can account for every project point and see the previous setup scale", async ({
    page,
  }) => {
    await page.goto("/project/grading/#common-criteria-20-points");
    const prose = page.locator(".project-prose");
    const common = prose.getByRole("table").nth(1);
    await expect(common.locator("tbody tr td:first-child")).toHaveText([
      "5",
      "2",
      "6",
      "5",
      "2",
    ]);
    await common.getByRole("link", { name: "Reproducible setup" }).click();
    await expect(
      prose.getByText(/The reviewer completes those steps after getting help/),
    ).toBeInViewport();
    // Setup uses one 0–2 scale. Each other list awards one point per item.
    expect(
      await prose
        .locator("ol")
        .evaluateAll((lists) => lists.map((list) => list.children.length)),
    ).toEqual([5, 6, 5, 2, 2, 5, 3, 2, 5, 3, 3, 4, 3]);
    const example = prose.getByRole("table").nth(2);
    await expect(example.locator("tbody tr td:nth-child(2)")).toHaveText([
      "4/5",
      "1/2",
      "4/6",
      "3/5",
      "2/2",
      "2/3",
      "3/4",
      "2/3",
    ]);
    await expect(prose).toContainText("14/20 + 7/10 = 21/30");
    await page.goto("/project/requirements/2026-12-v13/grading/");
    await expect(common.locator("tbody tr td:first-child")).toHaveText([
      "6",
      "4",
      "5",
      "3",
      "2",
    ]);
  });

  test("opens spring hand-ins and late deductions from current briefs and keeps them outside earlier editions", async ({
    page,
    request,
  }) => {
    const deadlines = "/project/deadlines/";
    await page.goto("/project/establish/");
    await page
      .getByRole("navigation", { name: "Submissions and grades" })
      .getByRole("link", { name: "Deliverables and deadlines" })
      .click();
    await expect(page).toHaveURL(deadlines);
    const timetable = page
      .getByRole("table")
      .filter({ hasText: "Team · Frozen source" });
    const guide = page
      .getByRole("table")
      .filter({ hasText: "What to discuss" });
    await expect(guide.getByRole("row")).toHaveCount(11);
    await expect(
      guide.getByRole("row").filter({ hasText: "15 Mar" }),
    ).toContainText("Discuss work in progress");
    await expect(
      guide.getByRole("row").filter({ hasText: "22 Mar" }),
    ).toContainText("Present your decision");
    const rows = timetable.getByRole("row");
    await expect(rows.nth(1).getByRole("cell").nth(1)).toHaveText(
      "Mon 1 Feb, 09:00",
    );
    await expect(rows.nth(1).getByRole("cell").last()).toHaveText(
      "Mon 22 Mar, 23:59",
    );
    await expect(page.locator("article")).toContainText(
      "one team submission by 23:59",
    );
    await expect(page.locator("#late-submissions + p")).toContainText(
      "29 March at 23:59 for the team submission and 31 March at 23:59 for the private portfolio",
    );
    await expect(rows.nth(2).getByRole("cell").last()).toHaveText("None");
    await expect(page.locator("article")).toContainText("for a TA to inspect");
    await expect(rows.nth(3).getByRole("cell").last()).toHaveText(
      "Mon 22 Mar, 23:59",
    );
    await expect(rows.nth(4).getByRole("cell").last()).toHaveText(
      "Wed 24 Mar, 23:59",
    );
    await expect(rows.nth(5).getByRole("link").last()).toHaveText(
      "Mon 22 Mar, 10:15–12:00",
    );
    await page
      .locator("article summary")
      .filter({ hasText: "What should we present on Zoom?" })
      .click();
    await expect(page.getByText(/six minutes to present/)).toBeVisible();
    await expect(
      page.locator(".project-index [aria-current=page]"),
    ).toHaveAttribute("href", deadlines);
    const markdown = page.getByRole("link", { name: /Download Markdown/ });
    await expect(markdown).toHaveAttribute(
      "href",
      "/project/source/deadlines.md",
    );
    const response = await request.get("/project/source/deadlines.md");
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("## Late submissions");
    await page.setViewportSize({ width: 390, height: 844 });
    await timetable.scrollIntoViewIfNeeded();
    await expect(rows.first().getByRole("columnheader").last()).toBeInViewport({
      ratio: 1,
    });

    await page.goto(deadlines + "#how-are-deductions-calculated");
    await page.reload();
    await expect(page.getByText(/We measure lateness/)).toBeVisible();

    await page.goto("/project/grading/");
    await page
      .locator("article")
      .getByRole("link", { name: "late-submission policy" })
      .click();
    await expect(page).toHaveURL(deadlines + "#late-submissions");
    await expect(page.locator("h2:target")).toContainText("Late submissions");

    await page.goto("/project/requirements/2026-12-v5/grading/");
    await expect(page.locator('a[href^="/project/deadlines/"]')).toHaveCount(0);
  });

  test("tracks Helsinki deadlines in both views without refreshing", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2027-02-08T21:59:30Z") });
    await page.goto("/project/deadlines/");
    const status = page.locator(".schedule-status");
    await expect(status).toContainText("Final evidence + Private portfolio");
    await expect(page.locator("table .schedule-next")).toHaveCount(2);
    await page.clock.fastForward(31000);
    await expect(status).toContainText("Challenge");
    // Keep each clock jump within the signed 32-bit millisecond range.
    await page.clock.fastForward(21 * 86400000);
    await page.clock.fastForward(
      new Date("2027-03-22T09:59:50Z").getTime() -
        (await page.evaluate(() => Date.now())),
    );
    await expect(status).toContainText("Live now: Compare");
    await page.getByRole("button", { name: "Timeline", exact: true }).click();
    const tables = page.locator("article table");
    await expect(
      tables.filter({ hasText: "Team · Frozen source" }),
    ).toBeHidden();
    await expect(tables.filter({ hasText: "What to discuss" })).toBeVisible();
    const current = page.locator(".schedule-item.schedule-next");
    await expect(current).toContainText("Present C");
    await page.clock.fastForward(11000);
    await expect(current).toHaveCount(1);
    await expect(current).toContainText("Frozen source and final evidence");
    await expect(page.locator("table .schedule-next")).toHaveCount(2);
    await expect(
      page.locator(".schedule-item.schedule-past").last(),
    ).toContainText("Present C");
    await page.clock.fastForward(86400000);
    await expect(current).toContainText("Private portfolio");
    await page.getByRole("button", { name: "Table", exact: true }).click();
    await expect(page.locator("table .schedule-next")).toHaveText(
      "Wed 24 Mar, 23:59",
    );
    await page.clock.fastForward(2 * 86400000);
    await expect(status).toContainText("All scheduled dates have passed");
    await expect(page.locator("table .schedule-past a").last()).toHaveAttribute(
      "href",
      "/slides/lecture-10/",
    );
  });

  test("opens the contribution-policy guide from procedures and the archived introduction", async ({
    page,
  }) => {
    for (const intro of [
      "/project/procedures/",
      "/project/requirements/2026-10-v2/introduction/",
    ]) {
      await page.goto(intro);
      await page
        .getByRole("link", { name: "The contribution-policy guide" })
        .click();
      await expect(page.locator("h2:target")).toContainText(
        "External contribution policies",
      );
    }
  });

  test("opens the optional hosting guide beside the Compare deployment task and preserves saved reading anchors", async ({
    page,
    request,
  }) => {
    const guideUrl = "/appendices/hosting/";
    for (const compare of [
      "/project/compare/",
      "/project/requirements/2026-10-v2/compare/",
    ]) {
      await page.goto(compare);
      const link = page
        .locator("#validate-one-realistic-deployment + p")
        .getByRole("link", { name: "optional hosting guide" });
      await expect(link).toHaveAttribute("href", guideUrl);
      await link.click();
      await expect(page.locator(".chapter-kicker")).toHaveText(
        "Optional project guide",
      );
      await expect(
        page.getByRole("link", { name: "Compare deployment instructions" }),
      ).toHaveAttribute(
        "href",
        "/project/compare/#validate-one-realistic-deployment",
      );
    }

    const savedParagraph = "p-if-this-is-your-first-time-putting-a-19ezt8";
    await page.goto(`${guideUrl}#${savedParagraph}`);
    await expect(page.locator("main[data-comments-root]")).toHaveAttribute(
      "data-chapter-slug",
      "hosting",
    );
    const updatedPassage = page.locator("p[data-comment-target]:has(:target)");
    await expect(updatedPassage).toContainText("Your team chooses the host");
    await expect(updatedPassage).toBeInViewport();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://scalableweb.dev${guideUrl}`,
    );
    const chapter = await request.get("/api/chapters/hosting");
    expect(await chapter.json()).toMatchObject({
      file: "docs/hosting-the-tracker.md",
    });
  });

  test("publishes the required starter while preserving the previous edition", async ({
    page,
    request,
  }) => {
    await page.goto("/project/introduction/");
    const link = page.getByRole("link", {
      name: /Required reporting structure Download project starter/,
    });
    await expect(link).toHaveAttribute(
      "href",
      "/downloads/project/project-starter.zip",
    );
    const response = await request.get((await link.getAttribute("href"))!);
    expect(response.status()).toBe(200);
    const archive = await response.body();
    expect(
      archive.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])),
    ).toBe(true);
    for (const required of [
      "project-starter/README.md",
      "project-starter/tasks.md",
      "project-starter/starter-manifest.json",
      "project-starter/specifications/application.md",
      "project-starter/docs/adrs/template.md",
      ...["01-establish", "02-challenge", "03-compare"].map(
        (phase) => `project-starter/projects/${phase}/server.mjs`,
      ),
    ]) {
      expect(archive.includes(Buffer.from(required))).toBe(true);
    }

    await page.goto("/project/requirements/2026-12-v7/introduction/");
    const archivedLink = page.getByRole("link", {
      name: /Download project starter/,
    });
    await expect(archivedLink).toBeVisible();
    await expect(archivedLink).not.toContainText(/required/i);
  });

  test("distinguishes team benchmarks from the archived runner protocol", async ({
    page,
    request,
  }) => {
    const protocol = "#measure-the-application";
    for (const [common, procedures] of [
      ["/project/contract/", "/project/procedures/"],
      [
        "/project/requirements/2026-12-v21/common/",
        "/project/requirements/2026-12-v21/procedures/",
      ],
    ]) {
      await page.goto(common);
      await page
        .locator(`.project-prose a[href="${procedures}${protocol}"]`)
        .click();
      await expect(page.locator(":target")).toContainText(
        "Measure the application",
      );
      await expect(page.locator(".project-prose")).toContainText(
        "Your team chooses the tools",
      );
      await expect(page.locator('a[href$="benchmark-runner.zip"]')).toHaveCount(
        0,
      );
    }
    for (const [common, procedures, source] of [
      [
        "/project/requirements/2026-12-v20/common/",
        "/project/requirements/2026-12-v20/procedures/",
        "/project/requirements/2026-12-v20/procedures/source.md",
      ],
      [
        "/project/requirements/2026-12-v2/common/",
        "/project/requirements/2026-12-v2/procedures/",
        "/project/requirements/2026-12-v2/procedures/source.md",
      ],
    ]) {
      await page.goto(common);
      const protocol = "#shared-baseline-workload";
      await page
        .locator(`.project-prose a[href="${procedures}${protocol}"]`)
        .click();
      await expect(page.locator(":target")).toHaveAttribute(
        "id",
        protocol.slice(1),
      );
      const download = page.getByRole("link", { name: /Download Markdown/ });
      await expect(download).toHaveAttribute("href", source);
      const markdown = await request.get(source);
      expect(markdown.ok()).toBe(true);
      expect(await markdown.text()).toContain(
        "/downloads/project/benchmark-runner.zip",
      );
      await expect(
        page.getByRole("link", { name: "course-provided benchmark runner" }),
      ).toHaveAttribute("href", "/downloads/project/benchmark-runner.zip");
    }

    const previousProtocol = "7-1-shared-baseline-workload";
    await page.goto(`/project/#${previousProtocol}`);
    const movedSection = page.locator(":target").getByRole("link");
    await expect(movedSection).toBeVisible();
    await expect(movedSection).toHaveAttribute(
      "href",
      `/project/procedures/${protocol}`,
    );
    await movedSection.click();
    await expect(page.locator(":target")).toContainText(
      "Measure the application",
    );

    await page.goto(
      `/project/requirements/2026-12-v1/common/#${previousProtocol}`,
    );
    await expect(page.locator(":target")).toHaveAttribute(
      "id",
      previousProtocol,
    );
    const runner = page.getByRole("link", {
      name: "course-provided benchmark runner",
    });
    await expect(runner).toHaveAttribute(
      "href",
      "/downloads/project/benchmark-runner.zip",
    );
    const response = await request.get((await runner.getAttribute("href"))!);
    expect(response.status()).toBe(200);
    const archive = await response.body();
    expect(
      archive.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])),
    ).toBe(true);
    for (const required of [
      "benchmark/README.md",
      "benchmark/cli.mjs",
      "benchmark/protocol.mjs",
      "benchmark/runner.mjs",
    ])
      expect(archive.includes(Buffer.from(required))).toBe(true);
    for (const privatePath of [
      ".local/",
      "/store.mjs",
      "/reference/",
      "ledger.sqlite",
      "audit_change_probes",
    ])
      expect(archive.includes(Buffer.from(privatePath))).toBe(false);
  });
  for (const width of [1280, 800, 390]) {
    test(`keeps grade thresholds compact and aligned at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "/project/grading/",
        "/project/requirements/2026-10-v2/grading/",
      ]) {
        await page.goto(route);
        const layout = await page
          .getByRole("table")
          .filter({ hasText: "Percentage" })
          .evaluate((table) => {
            const box = table.getBoundingClientRect();
            const rows = Array.from(table.querySelectorAll("tr"));
            return {
              width: box.width,
              rows: rows.map((row) => {
                const percentage = row.children[0];
                const grade = row.children[1];
                const range = document.createRange();
                range.selectNodeContents(percentage);
                return {
                  threshold: percentage.textContent?.trim(),
                  grade: grade.textContent?.trim(),
                  leftGap: range.getBoundingClientRect().left - box.left,
                  gradeWidth: grade.getBoundingClientRect().width,
                  gradeAlign: getComputedStyle(grade).textAlign,
                  lines: range.getClientRects().length,
                };
              }),
            };
          });
        expect(layout.width).toBeLessThanOrEqual(420);
        const passingGrades = [
          ["50% to below 60%", "1"],
          ["60% to below 70%", "2"],
          ["70% to below 80%", "3"],
          ["80% to below 90%", "4"],
          ["90% or above", "5"],
        ];
        expect(
          layout.rows.slice(1).map((row) => [row.threshold, row.grade]),
        ).toEqual(
          route === "/project/grading/"
            ? passingGrades
            : [["Below 50%", "Fail"], ...passingGrades],
        );
        for (const row of layout.rows) {
          expect(row.leftGap).toBeGreaterThanOrEqual(12);
          expect(row.leftGap).toBeLessThanOrEqual(24);
          expect(row.gradeWidth).toBeLessThanOrEqual(110);
          expect(row.gradeAlign).toBe("right");
          expect(row.lines).toBe(1);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
      }
    });

    test(`keeps rubric points separated from prose at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "/project/grading/",
        "/project/requirements/2026-10-v2/grading/",
      ]) {
        await page.goto(route);
        const columns = await page
          .locator(".project-prose > table")
          .evaluateAll((tables) =>
            tables.flatMap((table) => {
              const headers = Array.from(table.querySelectorAll("thead th"));
              const index = headers.findIndex((header) =>
                ["Points", "Up to"].includes(header.textContent.trim()),
              );
              if (index < 0) return [];
              return Array.from(table.querySelectorAll("tr")).map((row) => {
                const cell = row.children[index];
                const box = cell.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(cell);
                const text = range.getBoundingClientRect();
                return {
                  header: headers[index].textContent.trim(),
                  width: box.width,
                  leftGap: text.left - box.left,
                  rightGap: box.right - text.right,
                  lines: range.getClientRects().length,
                };
              });
            }),
          );
        if (route === "/project/grading/") {
          expect(
            columns.filter((cell) => cell.header === "Up to"),
          ).toHaveLength(6);
          expect(
            columns.filter((cell) => cell.header === "Points").length,
          ).toBeGreaterThan(1);
        } else expect(columns.length).toBeGreaterThan(20);
        for (const column of columns) {
          expect(column.width).toBeGreaterThanOrEqual(80);
          expect(column.leftGap).toBeGreaterThanOrEqual(12);
          expect(column.rightGap).toBeGreaterThanOrEqual(12);
          expect(column.lines).toBe(1);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
      }
    });
  }

  test("publishes the model-size sequence and permitted fleet configurations", async ({
    page,
    request,
  }) => {
    await page.goto("/project/introduction/");
    const prose = page.locator(".project-prose");
    await expect(prose).toContainText("approved large model");
    await expect(prose).toContainText("approved small model");

    await page.goto("/project/establish/");
    await expect(
      page.getByRole("heading", {
        name: "Implementation A: Large Model, Single Agent",
      }),
    ).toBeVisible();
    await page.goto("/project/challenge/");
    await expect(
      page.getByRole("heading", {
        name: "Implementation B: Small Model, Single Agent",
      }),
    ).toBeVisible();
    await page.goto("/project/compare/");
    await expect(
      prose.getByRole("heading", { name: "Instructor Notes" }),
    ).toHaveCount(0);
    const compareSource = await request.get("/project/source/compare.md");
    expect(compareSource.ok()).toBe(true);
    expect(await compareSource.text()).not.toContain("## Instructor Notes");
    await expect(prose).toContainText("B's small model as the reference");
    await expect(prose).toContainText(
      /small models, large models,? or a mixture/,
    );

    const pinned = await request.get(
      "/project/requirements/2026-10-v2/compare/",
    );
    expect(pinned.status()).toBe(200);
    expect(await pinned.text()).toContain(
      "An optional model-assignment comparison",
    );
    expect(
      (await request.get("/project/requirements/2026-10-v1/compare/")).status(),
    ).toBe(404);
  });

  test("makes supplied traces optional for new teams and links experiments within each edition", async ({
    page,
  }) => {
    for (const base of ["/project/", "/project/requirements/2026-12-v3/"]) {
      await page.goto(base + "compare/");
      const prose = page.locator(".project-prose");
      await expect(prose).toContainText(
        /instructor's matched single-agent and fleet traces/,
      );
      if (base === "/project/") {
        await expect(prose).toContainText(
          "You can earn full credit without this activity",
        );
      } else {
        await expect(prose).toContainText("Link your existing activity");
      }
      await expect(
        prose.getByRole("heading", {
          name: /Run a matched single-agent and fleet probe/,
        }),
      ).toHaveCount(0);

      const experiments = prose.getByRole("link", {
        name: "Optional Compare experiments",
      });
      await expect(experiments).toHaveAttribute(
        "href",
        base + "procedures/#optional-compare-experiments",
      );
      await experiments.click();
      await expect(page.locator("h2:target")).toContainText(
        "Optional Compare experiments",
      );
      for (const name of [
        "Import a fleet trace",
        "Run a matched single-agent and fleet probe",
        "Compare model assignments",
      ]) {
        await expect(
          prose.getByRole("heading", { level: 3, name }),
        ).toBeVisible();
      }
      await expect(prose).toContainText("same small-model version");
      await expect(prose).toContainText("at most 20 minutes");
      await expect(prose).toContainText("same aggregate model-resource limit");
    }
  });

  test("opens a saved Compare probe link and preserves earlier editions' inline instructions", async ({
    page,
  }) => {
    const savedAnchor = "#optional-run-a-matched-single-agent-fleet-probe";
    await page.goto("/project/compare/" + savedAnchor);
    const moved = page.locator(":target").getByRole("link", {
      name: "Run a matched single-agent and fleet probe",
    });
    await expect(moved).toBeVisible();
    await expect(moved).toHaveAttribute(
      "href",
      "/project/procedures/#run-a-matched-single-agent-and-fleet-probe",
    );
    await moved.click();
    await expect(page.locator("h3:target")).toContainText(
      "Run a matched single-agent and fleet probe",
    );

    for (const edition of ["2026-10-v2", "2026-12-v2"]) {
      await page.goto(
        `/project/requirements/${edition}/compare/${savedAnchor}`,
      );
      await expect(page.locator("h3:target")).toContainText(
        "Optional: run a matched single-agent/fleet probe",
      );
      await expect(page.locator(".project-prose")).toContainText(
        "same small-model version",
      );
    }
  });

  test("links the final comparison to its assessment rubric and offers the rubric download", async ({
    page,
    request,
  }) => {
    await page.goto("/project/compare/");
    await page.getByRole("link", { name: "Compare scoring" }).click();
    await expect(page.locator(":target")).toContainText(
      "Compare-specific criteria",
    );
    const prose = page.locator(".project-prose");
    const passRequirements = prose.getByRole("list").first();
    await expect(passRequirements.getByRole("listitem")).toHaveText([
      /at least 10 of 30 points on each project/i,
      /any seven of the ten lectures/i,
      /at least 50% of the points available to you/i,
    ]);
    await expect(prose.locator(":scope > :last-child")).toHaveAccessibleName(
      "Concepts in this reading",
    );
    await passRequirements
      .getByRole("link", { name: "private diary entry" })
      .click();
    await expect(page.locator(":target")).toHaveAttribute(
      "id",
      "mandatory-individual-work",
    );
    const diaryRule = prose.getByText(/Each lecture counts once/);
    await expect(diaryRule).toBeInViewport();
    await expect
      .poll(() =>
        diaryRule.evaluate((paragraph) => {
          const top = paragraph.getBoundingClientRect().top;
          const header = document.querySelector(".site-header")!;
          return (
            top >= header.getBoundingClientRect().bottom && top < innerHeight
          );
        }),
      )
      .toBe(true);
    const source = await request.get("/project/source/grading.md");
    expect(source.status()).toBe(200);
    expect(await source.text()).toContain(
      "## How do I pass, and what grade can I earn?",
    );
  });

  test("introduces the course before the common contract and phase briefs", async ({
    page,
    request,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "Project", exact: true }),
    ).toHaveAttribute("href", "/project/");
    await expect(
      page.getByRole("link", { name: /Start the course project/ }),
    ).toHaveAttribute("href", "/project/");

    await page.getByRole("link", { name: "Project", exact: true }).click();

    await page.setViewportSize({ width: 390, height: 844 });
    const title = page.getByRole("heading", {
      name: "Course Project Introduction",
    });
    expect((await title.boundingBox())!.y).toBeLessThan(250);
    await expect(
      page
        .getByRole("main")
        .getByRole("link", { name: "Deliverables and deadlines", exact: true })
        .first(),
    ).toBeInViewport();
    await expect(
      page.getByRole("link", { name: /Download project starter/ }),
    ).toBeInViewport();
    await expect(
      page.getByRole("heading", { name: "Course Project Introduction" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Getting started" }),
    ).toBeVisible();
    const projectNavigation = page.locator(".project-index ol a");
    await expect(projectNavigation.nth(0)).toHaveAttribute("href", "/project/");
    await expect(projectNavigation.nth(1)).toHaveAttribute(
      "href",
      "/project/contract/",
    );
    await expect(projectNavigation.locator("span")).toHaveText([
      "",
      "",
      "01",
      "02",
      "03",
      "",
      "",
      "",
      "",
    ]);

    const source = await request.get("/project/source/introduction.md");
    expect(source.status()).toBe(200);
    expect(await source.text()).toContain("## Getting started");

    await page
      .locator('.project-pagination a[href="/project/contract/"]')
      .click();

    await expect(
      page.getByRole("heading", { name: "Common Project Specification" }),
    ).toBeVisible();
    await expect(page.getByText("Canonical brief")).toBeVisible();
    await expect(page.locator(".project-moved-section:visible")).toHaveCount(0);
    await expect(
      page
        .locator(".project-pagination")
        .getByRole("link", { name: /Next brief Establish/ }),
    ).toHaveAttribute("href", "/project/establish/");
    await expect(
      page.getByRole("heading", { name: "Instructor Notes" }),
    ).toHaveCount(0);
  });

  test("keeps old introduction URLs and contract bookmarks usable", async ({
    page,
  }) => {
    await page.goto("/project/introduction/?from=slides#getting-started");
    await expect(page).toHaveURL("/project/?from=slides#getting-started");
    await page.goto("/project/#show-one-item-from-start-to-finish");
    await page
      .locator(":target")
      .getByRole("link", { name: "common contract" })
      .click();
    await expect(page.locator("h2:target")).toContainText(
      "Define what your application promises",
    );
    await expect(
      page.getByRole("link", { name: /Download Markdown/ }),
    ).toHaveAttribute("href", "/project/source/common-project.md");
  });

  test("keeps phase references on canonical web routes and exposes source downloads", async ({
    page,
    request,
  }) => {
    await page.goto("/project/challenge/");

    await expect(
      page.getByRole("heading", { name: "Challenge Project" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "common project specification" }),
    ).toHaveAttribute("href", "/project/contract/");
    await expect(
      page.locator('.project-index a[aria-current="page"]'),
    ).toContainText("Challenge");

    const sourceLink = page.getByRole("link", { name: /Download Markdown/ });
    await expect(sourceLink).toHaveAttribute(
      "href",
      "/project/source/challenge.md",
    );

    const sourceResponse = await request.get("/project/source/challenge.md");
    expect(sourceResponse.status()).toBe(200);
    const source = await sourceResponse.text();
    expect(source).toContain("# Challenge Project");
    expect(source).toContain("](/project/contract/)");
    expect(source).not.toContain("## Instructor Notes");
  });

  test("carries spring run guidance into the current brief downloads only", async ({
    page,
    request,
  }) => {
    for (const [brief, guidance] of [
      ["introduction", "choose a numbered group"],
      [
        "compare",
        "present compare live on zoom with the tas on monday 22 march",
      ],
    ]) {
      for (const base of ["/project/", "/project/requirements/2026-12-v2/"]) {
        await page.goto(`${base}${brief}/`);
        const download = page.getByRole("link", { name: /Download Markdown/ });
        const response = await request.get(
          (await download.getAttribute("href"))!,
        );
        expect(response.ok()).toBe(true);

        const htmlText = await page.locator(".project-prose").innerText();
        const markdown = await response.text();
        for (const text of [htmlText, markdown]) {
          expect(text).not.toMatch(
            /book-hosted|\bMy portfolio\b|\bMy progress\b/i,
          );
          if (brief === "compare" && base === "/project/")
            expect(text.replaceAll("\\", "")).toContain(
              "10:15–12:00 Helsinki time",
            );
          expect(text.toLowerCase().includes(guidance)).toBe(
            base === "/project/",
          );
        }
      }
    }
  });

  test("keeps the download action legible in the dark theme", async ({
    page,
  }) => {
    await page.goto("/project/");
    await selectBookTheme(page, "dark");

    const sourceLink = page.getByRole("link", { name: /Download Markdown/ });
    await expect(sourceLink).toBeVisible();

    const layout = await sourceLink.evaluate((link) => {
      const label = link.querySelector("span");
      const title = link.querySelector("strong");

      if (!label || !title) {
        throw new Error("Download link is missing its label or title");
      }

      const labelBox = label.getBoundingClientRect();
      const titleBox = title.getBoundingClientRect();

      return {
        labelDisplay: getComputedStyle(label).display,
        noOverflow: link.scrollWidth <= link.clientWidth,
        titleDisplay: getComputedStyle(title).display,
        titleStartsBelowLabel: titleBox.top >= labelBox.bottom,
      };
    });

    expect(layout).toEqual({
      labelDisplay: "block",
      noOverflow: true,
      titleDisplay: "block",
      titleStartsBelowLabel: true,
    });
  });

  test("links the book project arc to the canonical briefs", async ({
    page,
  }) => {
    await page.goto("/chapters/scalable-development/");
    await expect(
      page.getByRole("link", { name: "project harness requirements" }),
    ).toHaveAttribute(
      "href",
      "/project/procedures/#set-up-a-reproducible-build",
    );

    await page.goto("/parts/challenge/");
    await expect(
      page.getByRole("link", { name: "Challenge project", exact: true }),
    ).toHaveAttribute("href", "/project/challenge/");

    await page.goto("/parts/compare/");
    await expect(
      page.getByRole("link", { name: "Compare brief", exact: true }),
    ).toHaveAttribute("href", "/project/compare/#what-to-do-and-submit");
  });
});
