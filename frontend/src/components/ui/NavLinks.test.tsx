import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavLinks } from "./NavLinks";

describe("NavLinks", () => {
  it("lists Tier, Box and Mensch in reading order", () => {
    render(<NavLinks />);

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Tier",
      "Box",
      "Mensch",
    ]);
  });

  it("links every section to its route", () => {
    render(<NavLinks />);

    expect(screen.getByRole("link", { name: "Tier" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("link", { name: "Box" })).toHaveAttribute("href", "/boxes");
    expect(screen.getByRole("link", { name: "Mensch" })).toHaveAttribute("href", "/humans");
  });

  it("marks the active section as the current page with a forest pill", () => {
    render(<NavLinks activeKey="boxes" />);
    const active = screen.getByRole("link", { name: "Box" });

    expect(active).toHaveAttribute("aria-current", "page");
    expect(active).toHaveClass("bg-forest");
    expect(screen.getByRole("link", { name: "Tier" })).not.toHaveAttribute("aria-current");
  });

  it("marks nothing without an active section", () => {
    render(<NavLinks />);

    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("aria-current");
      expect(link).toHaveClass("focus-ring");
    }
  });
});
