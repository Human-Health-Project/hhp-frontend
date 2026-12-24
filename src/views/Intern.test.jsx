import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Intern from "./Intern";

describe("Intern page", () => {
  it("has no application form", () => {
    const { container } = render(<Intern />);
    expect(container.querySelector("form")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("links Apply to HHP's Idealist page in a new tab", () => {
    render(<Intern />);
    const apply = screen.getByRole("link", { name: /apply on idealist/i });
    expect(apply).toHaveTextContent("Apply");
    expect(apply).toHaveAttribute("href", expect.stringContaining("idealist.org/en/nonprofit/"));
    expect(apply).toHaveAttribute("target", "_blank");
    expect(apply).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
