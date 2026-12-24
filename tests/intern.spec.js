import { expect, test } from "./fixtures";

test.describe("Intern page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/how-to-help/intern");
  });

  test("has no application form", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "How to Apply" })).toBeVisible();
    await expect(page.locator("main form")).toHaveCount(0);
    await expect(page.locator("main").getByRole("textbox")).toHaveCount(0);
  });

  test("Apply opens HHP's Idealist page in a new tab", async ({ page }) => {
    const apply = page.getByRole("link", { name: /apply on idealist/i });
    await expect(apply).toBeVisible();
    await expect(apply).toHaveText("Apply");
    await expect(apply).toHaveAttribute("rel", /noopener/);

    const [newTab] = await Promise.all([page.waitForEvent("popup"), apply.click()]);
    expect(newTab.url()).toContain("idealist.org/en/nonprofit/");
    expect(page.url()).toContain("/how-to-help/intern"); // the HHP tab stays where it was
  });
});
