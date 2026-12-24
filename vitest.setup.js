import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => cleanup());

// Next.js navigation hooks need the App Router, which isn't running in unit tests.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// jsdom doesn't implement ResizeObserver, which recharts (footer chart) uses.
if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Tests must never reach the real Laravel API, Firebase or Stripe.
// Any test that needs a response should mock fetch or the api module itself.
globalThis.fetch = vi.fn(() =>
  Promise.reject(new Error("Unexpected network call in a unit test. Mock it instead.")),
);
