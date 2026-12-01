import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { navigationItems } from "@/lib/navigation";
import { Grid, navigationIcons, Paw, Person } from "./index";

describe.each([
  ["Paw", Paw],
  ["Person", Person],
  ["Grid", Grid],
])("%s icon", (_name, Icon) => {
  it("is decorative and inherits the text colour", () => {
    const { container } = render(<Icon />);
    const svg = container.querySelector("svg");

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.innerHTML).toContain("currentColor");
  });

  it("accepts a className for sizing", () => {
    const { container } = render(<Icon className="size-6" />);

    expect(container.querySelector("svg")).toHaveClass("size-6");
  });
});

describe("navigationIcons", () => {
  it("has an icon for every navigation item", () => {
    for (const item of navigationItems) {
      expect(navigationIcons[item.icon]).toBeDefined();
    }
  });
});
