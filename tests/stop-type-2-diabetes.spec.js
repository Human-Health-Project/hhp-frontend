import { expect, mockApi, test } from "./fixtures";

const PAGE = "/what-we-do/stop-type-2-diabetes/introduction";
const ENDPOINT = "/stop-type2-diabetes-subscribers";
const COUNTRY = "United Kingdom of Great Britain and Northern Ireland";

// The signup card's own messages (Next.js also has a hidden route announcer with role="alert").
const form = (page) => page.getByRole("region", { name: "Program notification signup" });

async function fillAndSubmit(page) {
  await page.getByLabel(/first name/i).fill("  Ada ");
  await page.getByLabel(/last name/i).fill("Lovelace");
  await page.getByLabel(/email/i).fill("ada@example.com");
  await page.getByLabel(/country/i).selectOption(COUNTRY);
  await page.getByRole("button", { name: "Sign Up" }).click();
}

test.describe("Stop Type 2 Diabetes signup form", () => {
  test("sends trimmed name, email and country as JSON, then shows a success message", async ({ page }) => {
    const requests = await mockApi(page, ENDPOINT, { status: 201, body: { message: "Created" } });
    await page.goto(PAGE);

    await fillAndSubmit(page);

    await expect(form(page).getByRole("status")).toContainText("we’ll notify you");
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe("POST");
    expect(requests[0].headers["content-type"]).toContain("application/json");
    expect(requests[0].body).toEqual({
      first_name: "Ada",
      last_name: "Lovelace",
      email: "ada@example.com",
      country: COUNTRY,
    });
    await expect(page.getByLabel(/first name/i)).toHaveValue("");
  });

  test("tells the user when the email is already registered", async ({ page }) => {
    await mockApi(page, ENDPOINT, {
      status: 422,
      body: { message: "The email has already been taken.", errors: { email: ["The email has already been taken."] } },
    });
    await page.goto(PAGE);

    await fillAndSubmit(page);

    await expect(form(page).getByRole("alert")).toHaveText("This email is already registered.");
  });

  test("shows the server's error and keeps what the user typed", async ({ page }) => {
    await mockApi(page, ENDPOINT, { status: 500, body: { message: "Server error" } });
    await page.goto(PAGE);

    await fillAndSubmit(page);

    await expect(form(page).getByRole("alert")).toHaveText("Server error");
    await expect(page.getByLabel(/first name/i)).toHaveValue("  Ada ");
  });

  test("does not send anything when a field is empty", async ({ page }) => {
    const requests = await mockApi(page, ENDPOINT);
    await page.goto(PAGE);

    await page.getByLabel(/first name/i).fill("Ada");
    await page.getByRole("button", { name: "Sign Up" }).click();

    await expect(page.getByLabel(/last name/i)).toBeFocused(); // the browser points at the first empty field
    expect(requests).toHaveLength(0);
  });
});
