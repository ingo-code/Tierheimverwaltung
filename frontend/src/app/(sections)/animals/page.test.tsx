import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/animalCards", () => ({ listAnimalCards: vi.fn(() => new Promise(() => {})) }));
vi.mock("./actions", () => ({ loadMoreAnimalCardsAction: vi.fn() }));

const { default: AnimalsPage } = await import("./page");

describe("AnimalsPage", () => {
  it("links to the matching page left of 'Tier anlegen'", () => {
    render(<AnimalsPage />);

    const matching = screen.getByRole("link", { name: "Matching" });
    const create = screen.getByRole("link", { name: "Tier anlegen" });
    expect(matching).toHaveAttribute("href", "/matching");
    expect(create).toHaveAttribute("href", "/animals/new");
    expect(matching.compareDocumentPosition(create) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
