import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HowToHelp from "./HowToHelp";

describe("How to Help page", () => {
  it("no longer has an Intern section", () => {
    render(<HowToHelp />);
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toContain("Volunteer");
    expect(headings).toContain("Our Supporters");
    expect(headings.some((h) => /intern/i.test(h))).toBe(false);
  });

  it("links the HHP volunteer card to the volunteer application page", () => {
    const { container } = render(<HowToHelp />);
    const section = container.querySelector("#volunteer-section");
    const hhpCard = within(section).getByRole("link", { name: /view volunteer application/i });
    expect(hhpCard).toHaveAttribute("href", "/how-to-help/volunteer-with-us");
    expect(hhpCard).not.toHaveAttribute("target");
  });

  it("opens external volunteer listings in a new tab", () => {
    const { container } = render(<HowToHelp />);
    const section = container.querySelector("#volunteer-section");
    const listings = within(section).getAllByRole("link", { name: /view listing/i });
    expect(listings.length).toBeGreaterThan(0);
    for (const link of listings) {
      expect(link).toHaveAttribute("href", expect.stringMatching(/^https:\/\//));
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    }
  });
});
