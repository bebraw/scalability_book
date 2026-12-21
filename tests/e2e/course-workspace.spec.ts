import { selectBookTheme } from "./site-settings.helpers.ts";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("instructor manages a run; student submits privately; rubric grading and release stay transparent", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);
  // This flow deliberately leaves a failed release form to assess missing work.
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/admin/courses/");
  await expect(page.locator("[data-course-notice]")).toContainText(
    "Local workspace",
  );
  if (await page.locator("[data-back]").count())
    await page
      .getByRole("button", { name: "All courses", exact: true })
      .click();
  const courseName = `Course workspace ${Date.now()}`;
  const create = page.locator('form[data-form="create"]');
  await create.getByLabel("Course name", { exact: true }).fill(courseName);
  await create
    .getByRole("button", { name: "Create course", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Students", exact: true }),
  ).toBeVisible();
  const roster = page.locator('form[data-form="students"]');
  await roster
    .getByRole("textbox", { name: "Roster CSV", exact: true })
    .fill(
      "student_number,name,github_id,github_login\nS001,Alice Example,2,alice\nS002,Bob Example,3,bob",
    );
  await roster.getByRole("button", { name: "Preview roster changes" }).click();
  await expect(roster.locator("[data-roster-preview]")).toContainText(
    "2 additions",
  );
  await roster
    .getByLabel("Reason for change")
    .fill("Imported the initial roster");
  await roster
    .getByRole("button", { name: "Save roster", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await page.getByRole("button", { name: "Review queue", exact: true }).click();
  await expect(page.locator("[data-course-content]")).toContainText(
    "Students awaiting a group",
  );
  await page
    .getByRole("button", { name: "Allocate groups", exact: true })
    .click();
  for (const phase of ["Establish", "Challenge", "Compare"]) {
    if (phase !== "Establish")
      await page
        .getByRole("button", { name: new RegExp(`0[23] ${phase}`) })
        .click();
    await expect(
      page.getByRole("heading", { name: `${phase} groups`, exact: true }),
    ).toBeVisible();
    const formation = page.locator('form[data-form="formation"]');
    await formation
      .getByLabel("Formation change reason", { exact: true })
      .fill("Open the synthetic formation period");
    await formation
      .getByRole("button", { name: "Open group formation", exact: true })
      .click();
    await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
    const groups = page.locator('form[data-form="groups"]');
    if (phase === "Establish") {
      await groups
        .getByRole("button", { name: "Add a group", exact: true })
        .click();
      await groups.locator('[name="members-0"]').selectOption(["github:2"]);
      await groups
        .getByRole("button", { name: "Add a group", exact: true })
        .click();
      await groups.locator('[name="members-1"]').selectOption(["github:3"]);
      for (const index of [0, 1])
        await groups
          .locator(`[name="exception-${index}"]`)
          .fill("Approved small synthetic test cohort");
    } else
      await groups
        .getByRole("button", { name: "Reuse Establish groups", exact: true })
        .click();
    await groups
      .getByLabel("Reason for change")
      .fill("Initial allocation for this phase");
    await groups
      .getByRole("button", { name: "Save groups", exact: true })
      .click();
    await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
    await expect(groups.getByRole("group").first()).toContainText("group-01");
    await formation
      .getByLabel("Formation change reason", { exact: true })
      .fill("Publish the completed allocation");
    await formation
      .getByRole("button", { name: "Publish approved groups", exact: true })
      .click();
    await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
    await page
      .getByRole("button", { name: "Phase administration", exact: true })
      .click();
    const schedule = page.locator('form[data-form="schedule"]');
    const match = schedule.getByRole("button", {
      name: "Fill circular review assignments",
    });
    if (phase === "Compare") {
      await expect(match).toHaveCount(0);
      await expect(schedule.locator('[name="auditAt"]')).toHaveCount(0);
    } else {
      await match.click();
      await expect(
        schedule.getByLabel("Review assignments:", { exact: false }),
      ).toHaveValue("group-01 > group-02\ngroup-02 > group-01");
    }
    await schedule
      .getByLabel("Reason for change")
      .fill("Confirm phase deadlines and assignments");
    await schedule
      .getByRole("button", { name: "Save phase administration", exact: true })
      .click();
    await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
    if (phase !== "Compare")
      await page.getByRole("button", { name: "Groups", exact: true }).click();
  }
  await page.getByRole("button", { name: /01 Establish/ }).click();
  const courseId = await page.locator("[data-course-select]").inputValue();
  await page.getByRole("button", { name: "Review queue", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Establish review queue" }),
  ).toBeVisible();
  await expect(page.getByRole("table").first()).toContainText("Missing");
  const studentContext = await browser.newContext({
    extraHTTPHeaders: { "x-course-test-user": "2" },
  });
  const student = await studentContext.newPage();
  await student.goto(`/course/?course=${courseId}`);
  await expect(
    student.getByRole("heading", { name: "My course progress" }),
  ).toBeVisible();
  await expect(
    student.getByRole("button", { name: "Gradebook", exact: true }),
  ).toHaveCount(0);
  await student
    .getByRole("button", { name: "Group submission", exact: true })
    .click();
  const submission = student.locator('form[data-form="submission"]');
  await submission
    .getByLabel("Repository URL (optional HTTPS context)")
    .fill("https://github.com/example/project");
  await submission
    .getByLabel("Full implementation commit hash")
    .fill("a".repeat(40));
  await submission.locator('input[type="file"]').setInputFiles({
    name: "source.zip",
    mimeType: "application/zip",
    buffer: Buffer.from("test archive snapshot"),
  });
  await expect(student.locator("[data-course-notice]")).toContainText(
    "File uploaded.",
  );
  await expect(
    submission.getByLabel("Repository URL (optional HTTPS context)"),
  ).toHaveValue("https://github.com/example/project");
  student.once("dialog", (dialog) => dialog.dismiss());
  await student.getByRole("button", { name: /02 Challenge/ }).click();
  await expect(
    submission.getByLabel("Repository URL (optional HTTPS context)"),
  ).toHaveValue("https://github.com/example/project");
  await submission
    .getByLabel("Supported setup, demo data and validation commands")
    .fill("Install, seed data, run tests, start the application.");
  await submission
    .getByLabel("Initial evidence, conditions and known limitations")
    .fill("Baseline observations, conditions, limits and known defects.");
  await submission
    .getByRole("button", { name: "Freeze implementation", exact: true })
    .click();
  await expect(
    student.getByRole("heading", {
      name: "Frozen implementation",
      exact: true,
    }),
  ).toBeVisible();
  await student
    .getByRole("button", { name: "My portfolio", exact: true })
    .click();
  const portfolio = student.locator('form[data-form="portfolio"]');
  for (const i of [1, 2]) {
    const lecture = portfolio.getByRole("group", {
      name: `Lecture ${i}`,
      exact: true,
    });
    await lecture
      .getByLabel("Participation", { exact: true })
      .selectOption("live");
    await lecture
      .getByLabel("Participation or equivalent activity evidence")
      .fill("Participated in the lecture activity.");
    await lecture
      .getByLabel("One concrete idea, observation, question or expectation")
      .fill("A concrete queueing limit.");
    await lecture
      .getByLabel(
        "How does this shape your understanding or a decision you might make?",
      )
      .fill("Connected the idea to our workload baseline.");
  }
  await portfolio
    .getByLabel("Self-assessment:", { exact: false })
    .fill("I reviewed the acceptance contract and investigated a defect.");
  await portfolio
    .getByLabel("Private peer feedback:", { exact: false })
    .fill("CONFIDENTIAL PORTFOLIO: specific feedback for Bob.");
  await portfolio
    .getByRole("button", { name: "Submit portfolio", exact: true })
    .click();
  await expect(student.locator("[data-course-notice]")).toContainText("Saved.");
  await student
    .getByRole("button", { name: "Class submissions", exact: true })
    .click();
  await expect(student.locator("[data-course-content]")).toContainText(
    "Class access opens after the review window closes",
  );
  const otherContext = await browser.newContext({
    extraHTTPHeaders: { "x-course-test-user": "3" },
  });
  const other = await otherContext.newPage();
  await other.goto(`/course/?course=${courseId}`);
  await other
    .getByRole("button", { name: "My portfolio", exact: true })
    .click();
  await expect(other.locator("[data-course-content]")).not.toContainText(
    "CONFIDENTIAL PORTFOLIO",
  );
  await page.reload();
  await page
    .getByRole("button", { name: "Group submission", exact: true })
    .click();
  const projectGrade = page.locator('form[data-form="project-grade"]');
  const projectMax = [6, 4, 5, 3, 2, 4, 4, 2];
  for (let i = 0; i < projectMax.length; i++)
    await projectGrade
      .locator(`[name="score-${i}"]`)
      .fill(String(projectMax[i]));
  await projectGrade
    .getByLabel("Criterion reasons, feedback and missing evidence")
    .fill(
      "Full credit supported by the frozen revision, setup and conditions.",
    );
  await projectGrade
    .getByLabel("Assessment record reason")
    .fill("Initial assessment");
  await projectGrade
    .getByRole("button", { name: "Record assessment", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await page
    .getByRole("button", { name: "Private portfolios", exact: true })
    .click();
  await expect(page.locator(".course-portfolio-read")).toContainText(
    "CONFIDENTIAL PORTFOLIO",
  );
  const individualGrade = page.locator('form[data-form="individual-grade"]');
  const individualScores = [1, 1, 1, 1, 1, 1, 0, 0, 0, 2, 1, 0, 0];
  for (let i = 0; i < individualScores.length; i++)
    await individualGrade
      .locator(`[name="score-${i}"]`)
      .fill(String(individualScores[i]));
  await individualGrade
    .getByLabel("Criterion reasons, feedback and missing evidence")
    .fill(
      "Two complete lecture activities, a self-assessment and peer feedback. No evidence for the remaining criteria.",
    );
  await individualGrade
    .getByLabel("Assessment record reason")
    .fill("Initial private assessment");
  await individualGrade
    .getByRole("button", { name: "Record assessment", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await page.getByRole("button", { name: "Gradebook", exact: true }).click();
  await expect(page.getByRole("table").first()).toContainText("39/156");
  const release = page.locator('form[data-form="publish"]');
  await release
    .getByLabel("Reason for releasing or withdrawing results")
    .fill("Checking incomplete assessments");
  await release
    .getByRole("button", { name: "Release phase results", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText(
    "Assess every group and student",
  );
  await page
    .getByRole("button", { name: "Group submission", exact: true })
    .click();
  await page.locator("[data-group-select]").selectOption("group-02");
  const missingProject = page.locator('form[data-form="project-grade"]');
  for (let i = 0; i < 8; i++)
    await missingProject.locator(`[name="score-${i}"]`).fill("0");
  await missingProject.getByLabel("Explicitly record missing work").check();
  await missingProject
    .getByLabel("Criterion reasons, feedback and missing evidence")
    .fill("No implementation submitted.");
  await missingProject
    .getByLabel("Assessment record reason")
    .fill("Missing work assessed");
  await missingProject
    .getByRole("button", { name: "Record assessment", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await page
    .getByRole("button", { name: "Private portfolios", exact: true })
    .click();
  await page.locator("[data-student-select]").selectOption("github:3");
  const missingIndividual = page.locator('form[data-form="individual-grade"]');
  for (let i = 0; i < 13; i++)
    await missingIndividual.locator(`[name="score-${i}"]`).fill("0");
  await missingIndividual.getByLabel("Explicitly record missing work").check();
  await missingIndividual
    .getByLabel("Criterion reasons, feedback and missing evidence")
    .fill("No private portfolio submitted.");
  await missingIndividual
    .getByLabel("Assessment record reason")
    .fill("Missing work assessed");
  await missingIndividual
    .getByRole("button", { name: "Record assessment", exact: true })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await page.getByRole("button", { name: "Gradebook", exact: true }).click();
  await page
    .locator('form[data-form="publish"]')
    .getByLabel("Reason for releasing or withdrawing results")
    .fill("Phase assessments completed");
  await page
    .getByRole("button", { name: "Release phase results", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Establish results: released" }),
  ).toBeVisible();
  await page.locator("[data-student-select]").selectOption("github:2");
  const arrangement = page.locator('form[data-form="adjustment"]');
  await page
    .locator('details:has(form[data-form="adjustment"]) > summary')
    .click();
  const diaryMinimum = arrangement.getByLabel(
    "Diary entries required across the course (0–7)",
  );
  await expect(diaryMinimum).toHaveValue("7");
  await expect(
    arrangement.getByLabel("Compare available individual points (1–24)"),
  ).toHaveValue("24");
  await diaryMinimum.fill("6");
  await arrangement
    .getByLabel("Challenge available individual points (1–21)")
    .fill("20");
  await arrangement
    .getByLabel("Approved arrangement, replacement activity and reason")
    .fill("Private attendance adjustment for the synthetic student.");
  await arrangement
    .getByRole("button", { name: "Save private arrangement" })
    .click();
  await expect(page.locator("[data-course-notice]")).toContainText("Saved.");
  await student.reload();
  await expect(
    student.getByRole("heading", { name: "My course progress" }),
  ).toBeVisible();
  const releasedPhase = student.getByRole("row").filter({
    has: student.getByRole("rowheader", { name: "Establish", exact: true }),
  });
  await expect(releasedPhase.getByRole("cell")).toHaveText([
    "30",
    "6 /9",
    "2 /3",
    "3",
    "0",
  ]);
  await expect(student.locator(".course-score")).toContainText("/ 155");
  await expect(student.locator("[data-course-content]")).toContainText(
    "Private attendance adjustment",
  );
  await student
    .getByText("Establish private assessment", { exact: true })
    .click();
  await expect(
    student.getByRole("table", { name: "Individual criterion scores" }),
  ).toContainText("Reliable contribution and shared ownership");
  await student
    .getByText("Establish private assessment", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Administration", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Course settings", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Record history", exact: true })
    .click();
  const dialog = page.locator("[data-history-dialog]");
  await dialog.locator("summary").first().click();
  await dialog
    .getByRole("button", { name: "Load this revision" })
    .first()
    .click();
  await expect(dialog.locator("pre")).toContainText(courseName);
  await dialog.getByRole("button", { name: "Close history" }).click();
  expect(
    (await new AxeBuilder({ page }).include(".course-shell").analyze())
      .violations,
  ).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/course-settings-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "Gradebook", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("link", { name: "Export released grades (CSV)" })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("course-grades.csv");
  expect(
    (await new AxeBuilder({ page }).include(".course-shell").analyze())
      .violations,
  ).toEqual([]);
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/course-admin-desktop.png",
    fullPage: true,
  });
  await student.setViewportSize({ width: 390, height: 844 });
  await student.screenshot({
    path: "test-results/course-student-mobile.png",
    fullPage: true,
  });
  expect(
    await student.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (await new AxeBuilder({ page: student }).include(".course-shell").analyze())
      .violations,
  ).toEqual([]);
  await selectBookTheme(page, "dark");
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/course-admin-dark.png",
    fullPage: true,
  });
  await studentContext.close();
  await otherContext.close();
});
