import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Footer from "./Footer";

describe("Footer", () => {
  it.each([
    ["Volunteer With Us", "/how-to-help/volunteer-with-us"],
    ["Intern With Us", "/how-to-help/intern"],
    ["Privacy Policy", "/privacy"],
    ["Terms of Service", "/terms"],
  ])("links %s to %s", (label, href) => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
  });

  it("lists Volunteer With Us before Intern With Us", () => {
    render(<Footer />);
    const volunteer = screen.getByRole("link", { name: "Volunteer With Us" });
    const intern = screen.getByRole("link", { name: "Intern With Us" });
    expect(volunteer.compareDocumentPosition(intern) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
