import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.setTimeout(60000);

const chapter = "/chapters/benchmarking/";
const selector = "#exercise-measurement-boundary";
const pairedExerciseIds = [
  "measurement-prediction",
  "development-gates",
  "fleets-amdahl",
  "scaling-bottleneck",
];

test("chapter feedback stays on the current page and a fresh reader starts blank", async ({
  page,
  browser,
  baseURL,
}) => {
  const answerRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/learning/"))
      answerRequests.push(request.url());
  });
  await page.goto(chapter + selector);
  const exercise = page.locator(selector);
  await expect(exercise.locator("input[type=number]")).toBeEnabled();
  const text = "10";
  await exercise
    .getByLabel("Calculated work in progress (operations)")
    .fill(text);
  await exercise
    .getByLabel("What follows from the mismatch?")
    .selectOption("check");
  await exercise
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(exercise.locator("[data-result]")).toContainText("Correct");
  await expect(
    exercise.getByRole("button", { name: "Save result" }),
  ).toHaveCount(0);
  expect(answerRequests).toEqual([]);
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  const other = await context.newPage();
  await other.goto(chapter + selector);
  await expect(other.locator(selector + " input[type=number]")).toHaveValue("");
  await expect(other.locator(selector + " [data-result]")).toBeEmpty();
  await other
    .locator(selector)
    .getByText("Show worked answer", { exact: true })
    .click();
  await expect(other.locator(selector + " .exercise-discussion")).toContainText(
    "λW is 10",
  );
  expect(
    await other.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (await new AxeBuilder({ page: other }).include(selector).analyze())
      .violations,
  ).toEqual([]);
  await other
    .locator(selector)
    .screenshot({ path: test.info().outputPath("measurement-mobile.png") });
  await context.close();
  await exercise.screenshot({
    path: test.info().outputPath("measurement-desktop.png"),
  });
});

async function useSignedOutAccount(page: Page) {
  await page.route("**/api/account/status", (route) =>
    route.fulfill({
      json: {
        local: false,
        github: {
          available: true,
          user: null,
          loginUrl: "/api/auth/github/start",
        },
        course: { available: false, emailAvailable: false, user: null },
      },
    }),
  );
}

test("a signed-out reader can copy a blank exercise template before or after checking an attempt", async ({
  page,
}) => {
  await useSignedOutAccount(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copiedExercise = text;
        },
      },
    });
  });
  await page.goto("/demos/?from=diary" + selector);
  const exercise = page.locator(selector);
  const copy = exercise.getByRole("button", { name: "Copy exercise template" });
  const discuss = exercise.getByRole("button", { name: "Discuss my answer" });
  await expect(
    exercise.getByRole("link", { name: "Sign in to save" }),
  ).toHaveCount(0);
  await expect(discuss).toBeDisabled();
  await copy.click();

  const body = page.locator("body");
  const source =
    "https://scalableweb.dev/chapters/benchmarking/#exercise-measurement-boundary";
  await expect(body).toHaveAttribute(
    "data-copied-exercise",
    /Check whether the averages agree/,
  );
  const template = (await body.getAttribute("data-copied-exercise"))!;
  expect(template).toContain(`[Book source](${source})`);
  expect(template).toContain(
    "At one declared boundary you observe L = 25 operations, λ = 40 operations/s, and W = 0.25 s.",
  );
  expect(template).toMatch(/Calculated work in progress \(operations\): _+$/m);
  expect(template).toContain("What follows from the mismatch?");
  expect(template.match(/^- \[ \] .+$/gm)).toEqual([
    "- [ ] The database bottleneck is proven",
    "- [ ] More workers must resolve it",
    "- [ ] Check boundaries and window",
  ]);
  expect(template).not.toMatch(
    /\b10\b|mismatch warrants a consistency check|\[x\]/i,
  );
  await expect(exercise.locator("[data-result]")).toBeEmpty();
  await expect(discuss).toBeDisabled();
  await expect(exercise.locator(".exercise-discussion")).not.toHaveAttribute(
    "open",
    "",
  );

  await exercise
    .getByLabel("Calculated work in progress (operations)")
    .fill("78421");
  await exercise
    .getByLabel("What follows from the mismatch?")
    .selectOption("database");
  await exercise
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(exercise.locator("[data-result]")).toContainText("Not yet");
  await exercise.getByText("Show worked answer", { exact: true }).click();
  await expect(exercise.locator(".exercise-discussion p")).toBeVisible();
  await body.evaluate((element) =>
    element.removeAttribute("data-copied-exercise"),
  );
  await copy.click();
  await expect(body).toHaveAttribute("data-copied-exercise", template);
  await expect(
    exercise.getByLabel("Calculated work in progress (operations)"),
  ).toHaveValue("78421");
  await expect(discuss).toBeEnabled();
  await expect(
    exercise.getByRole("button", { name: "Save result" }),
  ).toHaveCount(0);
});

test("a blocked exercise template copy selects the Markdown for manual copying", async ({
  page,
}) => {
  await useSignedOutAccount(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new DOMException("Clipboard blocked", "NotAllowedError");
        },
      },
    });
  });
  await page.goto(chapter + "#exercise-measurement-prediction");
  const exercise = page.locator("#exercise-measurement-prediction");
  await exercise
    .getByRole("button", { name: "Copy exercise template" })
    .click();
  const fallback = exercise.getByRole("textbox", {
    name: "Exercise template Markdown",
  });
  await expect(fallback).toBeFocused();
  const markdown = await fallback.inputValue();
  expect(markdown).toContain(
    "https://scalableweb.dev/chapters/benchmarking/#exercise-measurement-prediction",
  );
  expect(markdown).toContain("p95 latency (ms)");
  expect(
    await fallback.evaluate((field: HTMLTextAreaElement) =>
      field.value.slice(field.selectionStart, field.selectionEnd),
    ),
  ).toBe(markdown);
  await expect(
    exercise.getByRole("button", { name: "Discuss my answer" }),
  ).toBeDisabled();
});

test("anonymous reading and no-JavaScript discussion remain available", async ({
  page,
  browser,
  baseURL,
}) => {
  await useSignedOutAccount(page);
  await page.goto(chapter + selector);
  const exercise = page.locator(selector);
  await expect(
    exercise.getByRole("link", { name: "Sign in to save" }),
  ).toHaveCount(0);
  await exercise.locator("input[type=number]").fill("10");
  await exercise
    .getByLabel("What follows from the mismatch?")
    .selectOption("check");
  await exercise
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(exercise.locator("[data-result]")).toContainText("Correct");
  await expect(
    exercise.getByRole("button", { name: "Save result" }),
  ).toHaveCount(0);
  await exercise.getByText("Show worked answer", { exact: true }).click();
  await expect(exercise.locator(".exercise-discussion")).toContainText(
    "λW is 10",
  );
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const reading = await context.newPage();
  await reading.goto(chapter + selector);
  await expect(reading.locator(".book-exercise")).toHaveCount(5);
  await expect(reading.locator(selector + " .exercise-work")).toBeHidden();
  await reading
    .locator(selector)
    .getByText("Show worked answer", { exact: true })
    .click();
  await expect(
    reading.locator(selector + " .exercise-discussion p"),
  ).toBeVisible();
  await context.close();
});

test("numeric and experiment-selection exercises provide deterministic feedback", async ({
  page,
}) => {
  await page.goto(chapter + "#exercise-measurement-prediction");
  const prediction = page.locator("#exercise-measurement-prediction");
  await prediction
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(prediction.locator("[data-result]")).toContainText(
    "Complete every field",
  );
  await prediction.getByLabel("Mean latency (ms)", { exact: true }).fill("60");
  await prediction.getByLabel("p95 latency (ms)", { exact: true }).fill("240");
  await prediction
    .getByLabel("Which measurements meet the objective?")
    .selectOption("mean-only");
  await prediction
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(prediction.locator("[data-result]")).toContainText(
    "Exercise complete",
  );
  const experiment = page.locator("#exercise-measurement-experiment");
  await experiment
    .getByLabel("Which before-and-after comparison isolates batching?")
    .selectOption("hardware");
  await experiment
    .getByLabel("Does the reported run meet every declared criterion?")
    .selectOption("accept");
  await experiment
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(experiment.locator("[data-result]")).toContainText("Not yet");
  await experiment
    .getByLabel("Which before-and-after comparison isolates batching?")
    .selectOption("controlled");
  await experiment
    .getByLabel("Does the reported run meet every declared criterion?")
    .selectOption("reject");
  await experiment
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(experiment.locator("[data-result]")).toContainText(
    "Exercise complete",
  );
  await expect(
    page.locator(".book-exercise textarea, .book-exercise [data-completed]"),
  ).toHaveCount(0);
});

test("demo tabs preserve state, support keyboard and links, and print both panels", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto(chapter);
  const group = page.locator('[data-exercise-tabs="measurement-prediction"]');
  const explore = group.getByRole("tab", { name: "Explore", exact: true });
  const practice = group.getByRole("tab", {
    name: /^Practice(?: · Complete)?$/,
  });
  await expect(practice).not.toContainText("1 exercise");
  await expect(page.locator(".exercise-tabs [role=tablist]")).toHaveCount(1);
  await expect(explore).toHaveAttribute("aria-selected", "true");
  await expect(group.locator(".book-exercise")).toBeHidden();
  const threshold = group.locator('[data-benchmark-demo-input="threshold"]');
  await threshold.fill("180");
  await practice.click();
  await expect(group.locator("#demo-tail-latency-simulator")).toBeHidden();
  await group.getByLabel("Mean latency (ms)").fill("60");
  await group.getByLabel("p95 latency (ms)").fill("240");
  await group
    .getByLabel("Which measurements meet the objective?")
    .selectOption("mean-only");
  await group
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(practice).toContainText("Complete");
  await explore.click();
  await expect(threshold).toHaveValue("180");
  await explore.focus();
  await page.keyboard.press("ArrowRight");
  await expect(practice).toBeFocused();
  await expect(practice).toHaveAttribute("aria-selected", "true");
  await expect(group.getByLabel("Mean latency (ms)")).toHaveValue("60");
  expect(
    (
      await new AxeBuilder({ page })
        .include('[data-exercise-tabs="measurement-prediction"]')
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press("Home");
  await expect(explore).toBeFocused();
  await page.evaluate(() => {
    location.hash = "exercise-measurement-prediction";
  });
  await expect(practice).toHaveAttribute("aria-selected", "true");
  await page.emulateMedia({ media: "print" });
  await expect(group.locator("#demo-tail-latency-simulator")).toBeVisible();
  await expect(group.locator(".book-exercise")).toBeVisible();
  await expect(group.getByRole("tablist")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await group.evaluate(
      (element) =>
        element.scrollWidth <= innerWidth &&
        element.getBoundingClientRect().right <= innerWidth,
    ),
  ).toBe(true);
  await group.screenshot({
    path: test.info().outputPath("practice-tabs-mobile.png"),
  });
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  const reading = await context.newPage();
  await reading.goto(chapter);
  await expect(reading.locator(".exercise-tabs [role=tablist]")).toHaveCount(0);
  await expect(reading.locator("#demo-tail-latency-simulator")).toBeVisible();
  await expect(
    reading.locator("#exercise-measurement-prediction"),
  ).toBeVisible();
  await context.close();
});

const fleetAnswers = {
  "four-time": "40",
  "eight-time": "30",
  candidates: "6",
  accepted: "3",
  backlog: "3",
  claim: "faster-only",
};

const chapterPractice = [
  {
    chapter: "what-is-scalability",
    id: "scalability-contract",
    answers: { failed: "latency", verdict: "no" },
  },
  {
    chapter: "scalable-development",
    id: "development-gates",
    answers: { gate: "review", destination: "implementing" },
  },
  {
    chapter: "architecture",
    id: "architecture-outcome",
    answers: { stored: "yes", timeout: "response" },
  },
  {
    chapter: "friction",
    id: "friction-cycle",
    answers: { early: "0", late: "30", decision: "timing" },
  },
  {
    chapter: "reality",
    id: "pressure-retries",
    answers: { effects: "2", idempotent: "no", mechanism: "atomic" },
  },
  {
    chapter: "agent-fleets",
    id: "fleets-amdahl",
    answers: fleetAnswers,
  },
  {
    chapter: "scaling",
    id: "scaling-bottleneck",
    answers: { before: "110", after: "130", excess: "20" },
  },
  {
    chapter: "benchmarking",
    id: "judgment-evidence",
    answers: { measured: "observation", cause: "inference", next: "proposal" },
  },
];
for (const fixture of chapterPractice) {
  test(`${fixture.chapter} practice checks an objective answer`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const url = `/chapters/${fixture.chapter}/#exercise-${fixture.id}`;
    await page.goto(url);
    const exercise = page.locator(`#exercise-${fixture.id}`);
    await expect(exercise).toBeVisible();
    for (const [field, value] of Object.entries(fixture.answers)) {
      const input = exercise.locator(`[data-field="${field}"]`);
      await expect(input).toBeEnabled();
      if (await input.evaluate((el) => el.tagName === "SELECT"))
        await input.selectOption(value!);
      else await input.fill(value!);
    }
    if (fixture.id === "fleets-amdahl") {
      await expect(
        exercise.locator(".exercise-discussion"),
      ).not.toHaveAttribute("open", "");
      await exercise.locator('[data-field="accepted"]').fill("6");
      await exercise.locator('[data-field="backlog"]').fill("0");
      await exercise
        .locator('[data-field="claim"]')
        .selectOption("both-double");
      await exercise.getByRole("button", { name: "Check answer" }).click();
      await expect(exercise.locator("[data-result]")).toContainText("Not yet");
      await expect(
        exercise.locator('[data-feedback="accepted"]'),
      ).toContainText("One reviewer takes 20 minutes");
      await expect(exercise.locator('[data-feedback="backlog"]')).toContainText(
        "three unfinished features/hour",
      );
      await expect(exercise.locator('[data-feedback="claim"]')).toContainText(
        "same reviewer",
      );
      await exercise.locator('[data-field="accepted"]').fill("3");
      await exercise.locator('[data-field="backlog"]').fill("3");
      await exercise
        .locator('[data-field="claim"]')
        .selectOption("faster-only");
    }
    if (fixture.id === "friction-cycle") {
      const late = exercise.locator('[data-field="late"]');
      await late.fill("5");
      await exercise.getByRole("button", { name: "Check answer" }).click();
      await expect(exercise.locator("[data-result]")).toContainText("Not yet");
      await expect(exercise.locator('[data-feedback="late"]')).toContainText(
        "10:00",
      );
      await late.fill("30");
    }
    if (fixture.id === "pressure-retries") {
      await expect(
        exercise.locator(".exercise-discussion"),
      ).not.toHaveAttribute("open", "");
      await exercise.locator('[data-field="idempotent"]').selectOption("yes");
      await exercise.getByRole("button", { name: "Check answer" }).click();
      await expect(exercise.locator("[data-result]")).toContainText("Not yet");
      await expect(
        exercise.locator('[data-feedback="idempotent"]'),
      ).toContainText("duplicate domain activity event");
      await exercise.locator('[data-field="idempotent"]').selectOption("no");
    }
    await exercise.getByRole("button", { name: "Check answer" }).click();
    await expect(exercise.locator("[data-result]")).toContainText(
      "Correct — all parts passed",
    );
    if (pairedExerciseIds.includes(fixture.id)) {
      const group = page.locator(`[data-exercise-tabs="${fixture.id}"]`);
      await expect(
        group.getByRole("tab", { name: "Practice · Complete" }),
      ).toHaveAttribute("aria-selected", "true");
      expect(
        await group.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true);
      const violations = await new AxeBuilder({ page })
        .include(`[data-exercise-tabs="${fixture.id}"]`)
        .analyze();
      expect(violations.violations).toEqual([]);
      await group.screenshot({
        path: test.info().outputPath(`${fixture.chapter}-practice-mobile.png`),
      });
      await group.getByRole("tab", { name: "Explore", exact: true }).click();
      await expect(exercise).toBeHidden();
      await expect(group.locator('[role="tabpanel"]:visible')).toHaveCount(1);
    } else {
      await expect(
        page.locator(`[data-exercise-tabs="${fixture.id}"]`),
      ).toHaveCount(0);
      await expect(exercise).toBeVisible();
    }
  });
}

test("showcase links each practice to its chapter for an independent attempt", async ({
  page,
}) => {
  await page.goto("/demos/");
  await expect(page.locator("[data-exercise]")).toHaveCount(13);
  expect(
    await page
      .locator(".exercise-tabs")
      .evaluateAll((elements) =>
        elements
          .map((element) => element.getAttribute("data-exercise-tabs"))
          .sort(),
      ),
  ).toEqual(pairedExerciseIds.toSorted());
  await expect(
    page.locator('.exercise-tabs [role="tab"][aria-selected="true"]'),
  ).toHaveText(Array(pairedExerciseIds.length).fill("Explore"));
  const group = page.locator('[data-exercise-tabs="fleets-amdahl"]');
  await group.getByRole("tab", { name: /^Practice/ }).click();
  const exercise = group.locator('[data-exercise="fleets-amdahl"]');
  for (const [field, value] of Object.entries(fleetAnswers)) {
    const input = exercise.locator(`[data-field="${field}"]`);
    if (field === "claim") await input.selectOption(value);
    else await input.fill(value);
  }
  await exercise.getByRole("button", { name: "Check answer" }).click();
  await expect(
    group.getByRole("tab", { name: "Practice · Complete" }),
  ).toBeVisible();
  const card = group.locator("..");
  await card.getByRole("link", { name: "Practice in the chapter" }).click();
  await expect(page).toHaveURL(
    /chapters\/agent-fleets\/#exercise-fleets-amdahl/,
  );
  await expect(
    page.locator("#exercise-fleets-amdahl [data-result]"),
  ).toBeEmpty();
  await expect(
    page.locator('#exercise-fleets-amdahl [data-field="four-time"]'),
  ).toHaveValue("");
  await page.goto("/demos/#exercise-fleets-amdahl");
  await expect(
    group.getByRole("tab", { name: "Practice", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await group.screenshot({
    path: test.info().outputPath("showcase-practice.png"),
  });
});
