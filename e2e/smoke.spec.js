import { expect, test } from "@playwright/test";

// Errors caused by the stubbing below, not by the page: Stripe's script is blocked,
// so @stripe/stripe-js reports it can't load.
const EXPECTED_ERRORS = [/Stripe\.js not available/];

const PAGES = [
  { path: "/", name: "Home" },
  { path: "/how-to-help", name: "How to Help" },
  { path: "/how-to-help/intern", name: "Intern" },
  { path: "/donate", name: "Donate" },
  { path: "/contact", name: "Contact" },
];

// Keep the tests on this machine: anything outside the local server (the Laravel API,
// Firebase, Stripe, YouTube, images on humanhealthproject.org) gets an empty response.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route(
    (url) => !url.href.startsWith(baseURL),
    (route) => route.fulfill({ status: 204, body: "" }),
  );
});

for (const { path, name } of PAGES) {
  test(`${name} page loads without errors`, async ({ page }) => {
    const errors = [];
    const record = (text) => {
      if (!EXPECTED_ERRORS.some((pattern) => pattern.test(text))) errors.push(text);
    };
    page.on("pageerror", (error) => record(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") record(msg.text());
    });

    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator("footer").first()).toBeVisible();
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await page.waitForLoadState("networkidle");

    expect(errors, `console errors on ${path}`).toEqual([]);
  });
}

test("Intern page's Apply button points to Idealist", async ({ page }) => {
  await page.goto("/how-to-help/intern");
  const apply = page.getByRole("link", { name: /apply on idealist/i });
  await expect(apply).toBeVisible();
  await expect(apply).toHaveAttribute("href", /idealist\.org/);
  await expect(apply).toHaveAttribute("target", "_blank");
});

test("unknown pages return the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response.status()).toBe(404);
});
