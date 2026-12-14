import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TopNav } from "./TopNav";

vi.mock("@/components/auth/AccountMenu", () => ({ AccountMenu: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/humans",
}));

describe("TopNav", () => {
  it("links the shelter name back to the start page", () => {
    render(<TopNav />);

    expect(screen.getByRole("link", { name: "Tierheim Waldblick" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("highlights the section of the current URL", () => {
    render(<TopNav />);

    expect(screen.getByRole("link", { name: "Mensch" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("is a named navigation landmark", () => {
    render(<TopNav />);

    expect(screen.getByRole("navigation", { name: "Hauptbereiche" })).toBeInTheDocument();
  });
});
