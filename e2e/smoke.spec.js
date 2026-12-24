import { expect, test } from "./fixtures";

const PAGES = [
  { path: "/", name: "Home" },
  { path: "/how-to-help", name: "How to Help" },
  { path: "/how-to-help/intern", name: "Intern" },
  { path: "/donate", name: "Donate" },
  { path: "/contact", name: "Contact" },
  { path: "/what-we-do/stop-type-2-diabetes/introduction", name: "Stop Type 2 Diabetes" },
];

for (const { path, name } of PAGES) {
  test(`${name} page loads without errors`, async ({ page, pageErrors }) => {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator("footer").first()).toBeVisible();
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await page.waitForLoadState("networkidle");

    expect(pageErrors, `console errors on ${path}`).toEqual([]);
  });
}

test("unknown pages return the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response.status()).toBe(404);
});
