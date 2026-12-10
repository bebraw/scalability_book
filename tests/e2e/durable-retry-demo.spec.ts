import { expect, test } from "@playwright/test";

test("the same crash produces one notification only when the receiver recognizes the retry", async ({
  page,
}) => {
  await page.goto(
    "/appendices/durable-workflows/#demo-durable-effect-retry-lab",
  );
  const lab = page.locator("[data-durable-retry]");
  for (const [choice, count, reason] of [
    [
      "Same key · atomic deduplication",
      "1 notification",
      "returns its saved result",
    ],
    ["Fresh key · atomic deduplication", "2 notifications", "no result for K2"],
    ["Same key · no deduplication", "2 notifications", "does not check keys"],
  ] as const) {
    await lab.getByLabel("Retry trace").selectOption({ label: choice });
    await expect(lab.locator("[data-retry-count]")).toHaveText(count);
    await expect(lab.locator("[data-retry-outcome]")).toContainText(reason);
  }
});
