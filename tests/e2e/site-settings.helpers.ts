import type { Page } from "@playwright/test";

export async function selectBookTheme(page: Page, theme: string) {
  await page
    .getByRole("button", { name: "Account & settings", exact: true })
    .click();
  const settings = page.getByRole("dialog", {
    name: "Account & settings",
    exact: true,
  });
  await settings
    .getByRole("combobox", { name: "Theme", exact: true })
    .selectOption(theme);
  await settings
    .getByRole("button", { name: "Close account and settings" })
    .click();
}
