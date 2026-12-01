import { describe, expect, it } from "vitest";
import { arcOrder, navigationItems } from "./navigation";

describe("navigation", () => {
  it("lists Tier, Box and Mensch with their routes", () => {
    expect(
      navigationItems.map(({ label, href }) => ({ label, href })),
    ).toEqual([
      { label: "Tier", href: "/animals" },
      { label: "Box", href: "/boxes" },
      { label: "Mensch", href: "/humans" },
    ]);
  });

  it("gives every item a unique key", () => {
    const keys = navigationItems.map((item) => item.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("orders the start page arc top to bottom: Box, Mensch, Tier", () => {
    expect(arcOrder().map((item) => item.label)).toEqual([
      "Box",
      "Mensch",
      "Tier",
    ]);
  });
});
