import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import MatchingLayout from "./layout";

vi.mock("@/components/auth/AccountMenu", () => ({ AccountMenu: () => null }));
vi.mock("@/components/auth/RoleGate", () => ({ AdopterOnly: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("next/navigation", () => ({ usePathname: () => "/matching/dog" }));

it("shows the main navigation above the matching, with Tier as the active section", () => {
  render(
    <MatchingLayout params={Promise.resolve({})}>
      <p>Kartenstapel</p>
    </MatchingLayout>,
  );

  expect(screen.getByRole("navigation", { name: "Hauptbereiche" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Tierheim Waldblick" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "Tier" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByText("Kartenstapel")).toBeInTheDocument();
});
