import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArcMenu } from "./ArcMenu";

function renderMenu() {
  render(<ArcMenu />);
  return screen.getByRole("navigation", { name: "Hauptbereiche" });
}

describe("ArcMenu", () => {
  it("links to the three sections", () => {
    const nav = renderMenu();

    expect(within(nav).getByRole("link", { name: "Box" })).toHaveAttribute("href", "/boxes");
    expect(within(nav).getByRole("link", { name: "Mensch" })).toHaveAttribute("href", "/humans");
    expect(within(nav).getByRole("link", { name: "Tier" })).toHaveAttribute("href", "/animals");
  });

  it("follows the arc from top to bottom in keyboard order", () => {
    const nav = renderMenu();
    const names = within(nav)
      .getAllByRole("link")
      .map((link) => link.textContent);

    expect(names).toEqual(["Box", "Mensch", "Tier"]);
  });

  it("shows an icon in every button", () => {
    const nav = renderMenu();

    for (const link of within(nav).getAllByRole("link")) {
      expect(link.querySelector("svg")).not.toBeNull();
    }
  });

  it("gives every link the shared focus ring", () => {
    const nav = renderMenu();

    for (const link of within(nav).getAllByRole("link")) {
      expect(link).toHaveClass("focus-ring");
    }
  });
});
