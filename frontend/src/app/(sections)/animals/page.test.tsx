import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/animalCards", () => ({ listAnimalCards: vi.fn(() => new Promise(() => {})) }));
const staffOnly = vi.fn();
vi.mock("@/components/auth/RoleGate", () => ({
  StaffOnly: (props: { otherwise?: string; children: ReactNode }) => {
    staffOnly(props.otherwise);
    return props.children;
  },
}));
vi.mock("./actions", () => ({ loadMoreAnimalCardsAction: vi.fn() }));

const { default: AnimalsPage } = await import("./page");

describe("AnimalsPage", () => {
  it("is for staff only and sends adopters straight to the matching", () => {
    render(<AnimalsPage />);

    expect(staffOnly).toHaveBeenCalledWith("/matching");
  });

  it("offers 'Match freischalten' and 'Tier anlegen', but not the matching itself", () => {
    render(<AnimalsPage />);

    expect(screen.getByRole("link", { name: "Match freischalten" })).toHaveAttribute("href", "/animals/matches");
    expect(screen.getByRole("link", { name: "Personal freigeben" })).toHaveAttribute("href", "/humans/accounts");
    expect(screen.getByRole("link", { name: "Tier anlegen" })).toHaveAttribute("href", "/animals/new");
    expect(screen.queryByRole("link", { name: "Matching" })).not.toBeInTheDocument();
  });
});
