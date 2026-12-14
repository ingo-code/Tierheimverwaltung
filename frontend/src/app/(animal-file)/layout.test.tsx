import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AnimalFileLayout from "./layout";

vi.mock("@/components/auth/AccountMenu", () => ({ AccountMenu: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/animals/1",
}));

vi.mock("@/lib/stitchFonts", () => ({ stitchFontVariables: "" }));

describe("AnimalFileLayout", () => {
  it("shows the main navigation above the animal file", () => {
    render(
      <AnimalFileLayout params={Promise.resolve({})}>
        <p>Tierakte</p>
      </AnimalFileLayout>,
    );

    expect(screen.getByRole("link", { name: "Tierheim Waldblick" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("navigation", { name: "Hauptbereiche" })).toBeInTheDocument();
    for (const name of ["Tier", "Box", "Mensch"]) {
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Tier" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Tierakte")).toBeInTheDocument();
  });
});
