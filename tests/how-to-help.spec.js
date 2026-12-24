import { expect, test } from "./fixtures";

test.describe("How to Help page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/how-to-help");
  });

  test("has Volunteer and Our Supporters sections, and no Intern section", async ({ page }) => {
    const main = page.locator("main");
    await expect(main.getByRole("heading", { level: 2, name: "Volunteer" })).toBeVisible();
    await expect(main.getByRole("heading", { level: 2, name: "Our Supporters" })).toBeVisible();
    await expect(main.getByRole("heading", { level: 2, name: /intern/i })).toHaveCount(0);
  });

  test("HHP volunteer card opens the volunteer application page", async ({ page }) => {
    await page.locator("#volunteer-section").getByRole("link", { name: /view volunteer application/i }).click();
    await expect(page).toHaveURL(/\/how-to-help\/volunteer-with-us$/);
  });

  test("external volunteer listings open in a new tab", async ({ page }) => {
    const listings = page.locator("#volunteer-section").getByRole("link", { name: /view listing/i });
    expect(await listings.count()).toBeGreaterThan(0);
    for (const link of await listings.all()) {
      await expect(link).toHaveAttribute("href", /^https:\/\//);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }

    const [newTab] = await Promise.all([page.waitForEvent("popup"), listings.first().click()]);
    expect(newTab.url()).toMatch(/^https:\/\//);
  });
});
