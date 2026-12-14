import { describe, expect, it } from "vitest";
import {
  activeNavigationKey,
  arcOrder,
  navigationItem,
  navigationItems,
} from "./navigation";

describe("navigationItem", () => {
  it("finds an item by its key", () => {
    expect(navigationItem("boxes").label).toBe("Box");
  });
});

describe("activeNavigationKey", () => {
  it.each([
    ["/animals", "animals"],
    ["/animals/new", "animals"],
    ["/matching", "animals"],
    ["/matching/dog", "animals"],
    ["/boxes", "boxes"],
    ["/humans", "humans"],
  ])("marks %s as %s", (pathname, key) => {
    expect(activeNavigationKey(pathname)).toBe(key);
  });

  it.each(["/", "/animalsfoo", "/unknown"])(
    "marks nothing active on %s",
    (pathname) => {
      expect(activeNavigationKey(pathname)).toBeUndefined();
    },
  );
});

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
