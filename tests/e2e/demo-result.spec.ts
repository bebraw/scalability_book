import { expect, test } from "@playwright/test";
import { demoResources } from "../../shared/learning-resources.ts";

const benchmarkId = "demo-tail-latency-simulator";
const workbenchId = "demo-browser-performance-workbench";

test("each live demo can capture its displayed result", async ({ page }) => {
  await page.goto("/demos/");
  for (const demo of demoResources) {
    if (demo.id === benchmarkId || demo.id === workbenchId) continue;
    const root = page.locator("#" + demo.id);
    const capture = root.getByRole("button", { name: "Capture demo result" });
    await capture.click();
    const preview = root.getByLabel("Captured demo result");
    await expect(preview).toHaveValue(new RegExp("#" + demo.id + "\\)"));
    const text = await preview.inputValue();
    expect(text).toContain(demo.title);
    expect(text).toContain(demo.assumptions);
    expect(text).not.toContain("Capture demo result");
  }
});

test("benchmark capture requires a measurement of the selected workload", async ({
  page,
}) => {
  await page.goto("/demos/#" + benchmarkId);
  const demo = page.locator("#" + benchmarkId);
  const capture = demo.getByRole("button", { name: "Capture demo result" });
  const preview = demo.getByLabel("Captured demo result");
  await capture.click();
  await expect(
    demo.getByText(/complete a run with the current settings/i),
  ).toBeVisible();
  await expect(preview).toHaveCount(0);

  await demo.getByText("Average passes; p95 fails", { exact: true }).click();
  await demo.locator(".benchmark-demo-run").click();
  await capture.click();
  await expect(preview).toHaveValue(/217 ms/);

  await demo
    .getByLabel("Requests taking the slow storage path")
    .selectOption("0");
  await capture.click();
  await expect(
    demo.getByText(/complete a run with the current settings/i),
  ).toBeVisible();
  await expect(preview).toHaveCount(0);
  await demo.getByText("Average and p95 pass", { exact: true }).click();
  await demo.locator(".benchmark-demo-run").click();
  await capture.click();
  await expect(preview).toHaveValue(/34 ms/);
  await expect(preview).not.toHaveValue(/217 ms/);
});

test("workbench capture waits for five trials with the selected settings", async ({
  page,
}) => {
  await page.goto("/demos/#" + workbenchId);
  const demo = page.locator("#" + workbenchId);
  const capture = demo.getByRole("button", { name: "Capture demo result" });
  const preview = demo.getByLabel("Captured demo result");
  const run = demo.getByRole("button", { name: "Run five trials" });
  const events = demo.getByLabel("Rendered events");
  const pending = demo.getByText(/complete a run with the current settings/i);
  await capture.click();
  await expect(pending).toBeVisible();
  await expect(preview).toHaveCount(0);

  await events.selectOption("2500");
  await demo.getByLabel(/Yield between batches/).check();
  await run.click();
  await capture.click();
  await expect(pending).toBeVisible();
  await expect(preview).toHaveCount(0);

  await events.selectOption("250");
  await expect(run).toBeEnabled({ timeout: 15_000 });
  await capture.click();
  await expect(pending).toBeVisible();
  await expect(preview).toHaveCount(0);
  await run.click();
  await expect(run).toBeEnabled({ timeout: 15_000 });
  await capture.click();
  await expect(preview).toHaveValue(/250 events produced/);
  await expect(preview).not.toHaveValue(/2,500 events produced/);
});

test("a changed cache run can be copied and discussed without sending automatically", async ({
  page,
}) => {
  const host = "http://127.0.0.1:18875";
  const requests: string[] = [];
  await page.addInitScript((base) => {
    sessionStorage.setItem(
      "book-learning-connection",
      JSON.stringify({ base, token: "test-token" }),
    );
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    });
  }, host);
  await page.route(host + "/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    requests.push(route.request().method() + " " + path);
    return route.fulfill({
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
      },
      json: path === "/status" ? { version: 2, provider: "Synthetic" } : [],
    });
  });
  const id = "demo-cache-decision-lab";
  await page.goto("/chapters/architecture/?from=diary#" + id);
  const demo = page.locator("#" + id);
  const capture = demo.getByRole("button", { name: "Capture demo result" });
  await demo.evaluate((root) => {
    const hidden = document.createElement("p");
    hidden.style.display = "none";
    hidden.textContent = "Unrendered alternative result";
    root.append(hidden);
  });
  await demo.locator("[data-cache-age]").fill("100");
  await capture.click();
  const preview = demo.getByLabel("Captured demo result");
  await expect(preview).toHaveValue(/400 days/);
  const markdown = await preview.inputValue();
  expect(markdown).toContain(
    "[Book source](https://scalableweb.dev/chapters/architecture/#" + id + ")",
  );
  expect(markdown).toMatch(/Time since response was stored[^\n]*: 100/);
  expect(markdown).not.toContain("Unrendered alternative result");
  await demo.locator("[data-cache-age]").fill("0");
  await demo.getByRole("button", { name: "Copy demo result" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", markdown);
  expect(requests).toEqual([]);
  await demo.getByRole("button", { name: "Discuss this result" }).click();
  const panel = page.getByRole("dialog", { name: "Teaching assistant" });
  await expect(
    panel.getByLabel("Message to the teaching assistant"),
  ).toHaveValue(/interpret this demo result/);
  await panel.getByText("Preview the selected source", { exact: true }).click();
  await expect(panel.getByRole("blockquote")).toContainText(
    /Time since response was stored[^\n]*: 100/,
  );
  expect(requests.some((request) => request.startsWith("POST "))).toBe(false);
});

test("clipboard denial leaves the captured result selected; a reload starts with the demo", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new DOMException("Blocked", "NotAllowedError");
        },
      },
    });
    sessionStorage.setItem(
      "book-learning-cockpit-active",
      JSON.stringify({
        open: true,
        source: { url: location.href },
        activityId: "learning-loop",
      }),
    );
  });
  await page.goto("/chapters/architecture/#demo-cache-decision-lab");
  const demo = page.locator("#demo-cache-decision-lab");
  const capture = demo.getByRole("button", { name: "Capture demo result" });
  await capture.click();
  await demo.getByRole("button", { name: "Copy demo result" }).click();
  const preview = demo.getByLabel("Captured demo result");
  await expect(preview).toBeFocused();
  expect(
    await preview.evaluate((input: HTMLTextAreaElement) =>
      input.value.slice(input.selectionStart, input.selectionEnd),
    ),
  ).toBe(await preview.inputValue());
  await page.reload();
  await expect(capture).toBeVisible();
  await expect(preview).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Learning cockpit" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Learning tools tutorial" }),
  ).toHaveCount(0);
});
