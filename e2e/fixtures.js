import { test as base, expect } from "@playwright/test";

// Errors caused by blocking outside services, not by the page itself:
// Stripe's script is blocked, so @stripe/stripe-js reports it can't load.
const EXPECTED_ERRORS = [/Stripe\.js not available/];

export const test = base.extend({
  // Runs for every test: anything outside the local server (the Laravel API, Firebase,
  // Stripe, YouTube, Idealist, images on humanhealthproject.org) gets an empty response,
  // so tests never reach real services. Routes a test adds later (see mockApi) take priority.
  blockOutsideRequests: [
    async ({ context, baseURL }, provide) => {
      // On the context, so new tabs and embedded frames (YouTube) are covered too.
      await context.route(
        (url) => !url.href.startsWith(baseURL),
        (route) =>
          route.request().resourceType() === "document"
            ? route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" })
            : route.fulfill({ status: 204, body: "" }),
      );
      await provide();
    },
    { auto: true },
  ],

  // Console errors and uncaught exceptions on the page, minus the expected ones above.
  pageErrors: async ({ page }, provide) => {
    const errors = [];
    const record = (text) => {
      if (!EXPECTED_ERRORS.some((pattern) => pattern.test(text))) errors.push(text);
    };
    page.on("pageerror", (error) => record(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") record(msg.text());
    });
    await provide(errors);
  },
});

// Answers calls to the Laravel API path (e.g. "/stop-type2-diabetes-subscribers"),
// whichever host the build points at, and records the requests that were sent.
export async function mockApi(page, path, { status = 200, body = {} } = {}) {
  const requests = [];
  await page.route(`**/api${path}`, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204 });
    requests.push({
      method: request.method(),
      headers: request.headers(),
      body: request.postDataJSON(),
    });
    await route.fulfill({
      status,
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify(body),
    });
  });
  return requests;
}

export { expect };
