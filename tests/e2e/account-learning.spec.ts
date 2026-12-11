import { openStandaloneConnection } from "./learning-workspace.helpers.ts";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

test.setTimeout(90_000);
const chapter = "/chapters/benchmarking/";
const exerciseId = "exercise-measurement-boundary";

for (const route of [chapter, "/"]) {
  test(`signing out of GitHub on ${route} hides feedback tools and selects the separate course account`, async ({
    page,
  }) => {
    await checkAccountSignOut(page, route);
  });
}

async function checkAccountSignOut(page: Page, route: string) {
  let signedIn = true;
  const github = { id: 17, login: "reader" };
  const student = {
    id: "student:stable",
    provider: "email",
    login: "Synthetic Student",
    courseId: "synthetic-run",
  };
  await page.route("**/api/account/status", (route) =>
    route.fulfill({
      json: {
        local: false,
        github: {
          available: true,
          user: signedIn ? github : null,
          loginUrl: "/api/auth/github/start",
        },
        course: { available: true, emailAvailable: true, user: student },
      },
    }),
  );
  await page.route("**/api/auth/status", (route) =>
    route.fulfill({
      json: {
        available: true,
        authenticated: signedIn,
        admin: signedIn,
        user: signedIn ? github : null,
        loginUrl: "/api/auth/github/start",
      },
    }),
  );
  await page.route("**/api/auth/logout", (route) => {
    signedIn = false;
    return route.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/editor/status", (route) =>
    route.fulfill({ status: 404 }),
  );
  await page.route("**/api/comments?*", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/courses", (route) =>
    route.fulfill({
      json: {
        user: student,
        courses: [{ id: "synthetic-run", name: "Synthetic run" }],
      },
    }),
  );
  await page.goto(route);
  const tools = page.locator(
    route === chapter ? "[data-tools-toggle]" : "[data-feedback-admin-link]",
  );
  if (route === chapter) await expect(tools).toBeVisible();
  await page
    .getByRole("button", { name: "Account & settings", exact: true })
    .click();
  const account = page.getByRole("dialog", {
    name: "Account & settings",
    exact: true,
  });
  await expect(account).toContainText("Signed in as reader");
  if (route === "/") await expect(tools).toBeVisible();
  await expect(account.getByText("Saved exercises")).toHaveCount(0);
  await account
    .getByRole("button", { name: "Sign out of GitHub", exact: true })
    .click();
  await expect(account).toContainText("Signed in as Synthetic Student");
  await expect(tools).toBeHidden();
  if (route === chapter) {
    await expect(page.locator("html")).toHaveAttribute(
      "data-comments-ready",
      "false",
    );
  }
  await expect(
    account.getByRole("link", { name: "Sign in with GitHub", exact: true }),
  ).toBeVisible();
}

test("enrolled email sign-in returns to the reading and keeps the original page open without GitHub", async ({
  browser,
  request,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const created = await request.post("/api/courses", {
    headers: { Origin: origin },
    data: { name: `Synthetic account integration ${Date.now()}` },
  });
  expect(created.ok()).toBe(true);
  const record = await created.json();
  const id = record.value.id;
  const view = await (await request.get(`/api/courses/${id}`)).json();
  const enrolled = await request.put(`/api/courses/${id}/students`, {
    headers: { Origin: origin },
    data: {
      expected: view.administration.students,
      format: "institutional",
      reason: "Synthetic account integration",
      students: [
        {
          number: "ACCOUNT-1",
          firstName: "Synthetic",
          lastName: "Learner",
          email: "synthetic-account@example.edu",
        },
      ],
    },
  });
  expect(enrolled.ok()).toBe(true);
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-course-test-user": "anonymous" },
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    const target = `${chapter}?course=${id}#${exerciseId}`;
    await page.goto(target);
    const exercise = page.locator(`#${exerciseId}`);
    await exercise.locator("input[type=number]").fill("25");
    await exercise
      .getByLabel("What follows from the mismatch?")
      .selectOption("database");
    await exercise
      .getByRole("button", { name: "Check answer", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Account & settings", exact: true })
      .click();
    const account = page.getByRole("dialog", {
      name: "Account & settings",
      exact: true,
    });
    await expect(account).toBeVisible();
    await expect(
      account.getByLabel("Course run ID from your instructor"),
    ).toHaveValue(id);
    await account
      .getByLabel("Institutional email")
      .fill("synthetic-account@example.edu");
    await account
      .getByRole("button", { name: "Email me a sign-in link", exact: true })
      .click();
    await expect(account.locator("[data-account-status]")).toContainText(
      "If that address is enrolled",
    );
    const inbox = await (
      await request.get(`/api/course-auth/mock-inbox?course=${id}`)
    ).json();
    const message = inbox.messages[0];
    const link = new URL(message.url);
    expect(link.searchParams.get("returnTo")).toBe(target);
    // Email often opens another tab. Original work must remain in its original tab.
    const confirmation = await context.newPage();
    confirmation.setDefaultTimeout(10_000);
    await confirmation.goto(message.url);
    await expect(
      confirmation.getByRole("heading", {
        name: "Confirm course sign-in",
        exact: true,
      }),
    ).toBeVisible();
    await confirmation
      .getByRole("button", { name: "Sign in to my course", exact: true })
      .click();
    await expect(confirmation).toHaveURL(origin + target);
    await page.bringToFront();
    await account
      .getByRole("button", { name: "Check sign-in again", exact: true })
      .click();
    await expect(account).toContainText("Signed in as Synthetic Learner");
    await account
      .getByRole("button", {
        name: "Close account and settings",
        exact: true,
      })
      .click();
    await expect(exercise.locator("input[type=number]")).toHaveValue("25");
    await page
      .getByRole("button", { name: "Account & settings", exact: true })
      .click();
    await account
      .getByRole("button", { name: "Sign out of course", exact: true })
      .click();
    await expect(account.getByLabel("Institutional email")).toBeVisible();
    expect(
      (await (await context.request.get("/api/account/status")).json()).course
        .user,
    ).toBeNull();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      (await new AxeBuilder({ page }).include("#site-account").analyze())
        .violations,
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await account.screenshot({
      path: test.info().outputPath("account-mobile.png"),
    });
  } finally {
    await context.close();
  }
});

test("exercise discussion retains the reviewed question through account and companion settings", async ({
  page,
  baseURL,
}) => {
  const directory = await mkdtemp(
    path.join(tmpdir(), "book-account-companion-"),
  );
  const child = spawn(
    process.execPath,
    [
      "scripts/learning-companion.ts",
      "--directory",
      directory,
      "--port",
      "18896",
      "--origin",
      new URL(baseURL!).origin,
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error("Companion did not start.")),
        8000,
      );
      child.once("exit", () => {
        clearTimeout(timeout);
        reject(new Error("Companion exited."));
      });
      child.stdout!.on("data", (data) => {
        if (String(data).includes("Learning companion:")) {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    let modelRequests = 0;
    page.on("request", (request) => {
      if (
        /\/agent\/conversations\/[^/]+$/.test(request.url()) &&
        request.method() === "POST"
      )
        modelRequests++;
    });
    await page.goto(chapter + `#${exerciseId}`);
    await page
      .getByRole("button", { name: "Account & settings", exact: true })
      .click();
    const account = page.getByRole("dialog", {
      name: "Account & settings",
      exact: true,
    });
    await account
      .getByRole("button", { name: "Open connection settings", exact: true })
      .click();
    const assistant = page.locator("#learning-assistant");
    await openStandaloneConnection(assistant);
    await assistant
      .getByLabel("Companion address")
      .fill("http://127.0.0.1:18896");
    await assistant
      .getByRole("button", { name: "Connect companion", exact: true })
      .click();
    await assistant
      .getByRole("button", { name: "Close teaching assistant", exact: true })
      .click();
    const exercise = page.locator(`#${exerciseId}`);
    await exercise.locator("input[type=number]").fill("25");
    await exercise
      .getByLabel("What follows from the mismatch?")
      .selectOption("database");
    await exercise
      .getByRole("button", { name: "Check answer", exact: true })
      .click();
    await exercise
      .getByText("Preview the exercise context for the assistant", {
        exact: true,
      })
      .click();
    await expect(exercise.locator("[data-assistant-preview]")).toContainText(
      "Automatic checker feedback",
    );
    await exercise
      .getByRole("button", { name: "Discuss my answer", exact: true })
      .click();
    await expect(
      assistant.getByLabel("Message to the teaching assistant"),
    ).toHaveValue(/version 2/);
    await expect(
      assistant.getByLabel("Message to the teaching assistant"),
    ).toHaveValue(/25/);
    const draft = await assistant
      .getByLabel("Message to the teaching assistant")
      .inputValue();
    expect(modelRequests).toBe(0);
    await page
      .getByRole("button", { name: "Account & settings", exact: true })
      .click();
    await expect(account).toContainText("Companion connected");
    await expect(account).toContainText("Assistant provider is not enabled");
    await account
      .getByRole("button", {
        name: "Close account and settings",
        exact: true,
      })
      .click();
    await expect(
      assistant.getByLabel("Message to the teaching assistant"),
    ).toHaveValue(draft);
    await expect(
      page.getByRole("button", { name: "Notebook", exact: true }),
    ).toHaveCount(0);
    const exported = await page.evaluate(async () => {
      const connection = JSON.parse(
        sessionStorage.getItem("book-learning-connection")!,
      );
      return (
        await fetch(connection.base + "/export", {
          headers: { Authorization: `Bearer ${connection.token}` },
        })
      ).json();
    });
    expect(exported.entries).toHaveLength(0);
    await assistant.screenshot({
      path: test.info().outputPath("exercise-assistant.png"),
    });
  } finally {
    if (child.exitCode === null) {
      const stopped = once(child, "exit");
      child.kill("SIGTERM");
      await stopped;
    }
    await rm(directory, { recursive: true, force: true });
  }
});
