import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnimalCard } from "./AnimalCard";
import type { DeckCard } from "./types";

const balu: DeckCard = {
  id: 1,
  name: "Balu",
  breed: "Golden-Retriever-Mischling",
  photo_url: "http://api.test/storage/animals/1/a.webp",
  enclosure: { label: "A3 · Hundeauslauf" },
  health: { status: "healthy", label: "Gesund" },
};

describe("AnimalCard", () => {
  it("shows name, breed, photo and health", () => {
    render(<AnimalCard card={balu} />);

    expect(screen.getByRole("heading", { name: "Balu" })).toBeInTheDocument();
    expect(screen.getByText("Golden-Retriever-Mischling")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Balu" })).toHaveAttribute("src", balu.photo_url);
    expect(screen.getByText("Gesund")).toBeInTheDocument();
  });

  it("shows the enclosure row only when the card has an enclosure", () => {
    const { rerender } = render(<AnimalCard card={balu} />);
    expect(screen.getByText("Gehege")).toBeInTheDocument();
    expect(screen.getByText("A3 · Hundeauslauf")).toBeInTheDocument();

    rerender(<AnimalCard card={{ ...balu, enclosure: null }} />);
    expect(screen.queryByText("Gehege")).not.toBeInTheDocument();

    rerender(<AnimalCard card={{ ...balu, enclosure: undefined }} />); // öffentliche Karte ohne Feld
    expect(screen.queryByText("Gehege")).not.toBeInTheDocument();
  });

  it("shows a placeholder when there is no photo", () => {
    render(<AnimalCard card={{ ...balu, photo_url: null }} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-photo").className).toContain("bg-deck-photo");
  });
});
