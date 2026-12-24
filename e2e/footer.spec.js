import { expect, test } from "./fixtures";

const LINKS = [
  { label: "Volunteer With Us", path: "/how-to-help/volunteer-with-us" },
  { label: "Intern With Us", path: "/how-to-help/intern" },
  { label: "Privacy Policy", path: "/privacy" },
  { label: "Terms of Service", path: "/terms" },
];

test.describe("Footer", () => {
  for (const { label, path } of LINKS) {
    test(`${label} opens ${path}`, async ({ page }) => {
      await page.goto("/");
      await page.locator("footer").getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator("h1, h2").first()).toBeVisible();
    });
  }

  test("lists Volunteer With Us before Intern With Us", async ({ page }) => {
    await page.goto("/");
    const labels = await page.locator("footer a").allTextContents();
    const volunteer = labels.findIndex((t) => t.trim() === "Volunteer With Us");
    const intern = labels.findIndex((t) => t.trim() === "Intern With Us");
    expect(volunteer).toBeGreaterThan(-1);
    expect(volunteer).toBeLessThan(intern);
  });
});
