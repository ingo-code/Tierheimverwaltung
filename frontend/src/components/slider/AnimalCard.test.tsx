import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AnimalCard } from "./AnimalCard";
import type { DeckCard } from "./types";

const balu: DeckCard = {
  id: 1,
  name: "Balu",
  breed: "Golden-Retriever-Mischling",
  photo_url: "http://api.test/storage/animals/1/a.webp",
  enclosure: { label: "A3 · Hundeauslauf" },
  health: { status: "healthy", label: "Gesund" },
  water_need: { label: "1,500–1,800 l / Tag" },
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

  it("shows the water need directly below the enclosure", () => {
    render(<AnimalCard card={balu} />);

    const labels = screen.getAllByRole("term").map((term) => term.textContent);
    expect(labels).toEqual(["Rasse", "Gehege", "Trinkwasser"]);
    expect(screen.getByText("1,500–1,800 l / Tag")).toBeInTheDocument();
  });

  it("shows the water need as delivered by Laravel, also without enclosure", () => {
    render(<AnimalCard card={{ ...balu, enclosure: undefined, water_need: { label: "unbekannt" } }} />);

    expect(screen.getByText("Trinkwasser")).toBeInTheDocument();
    expect(screen.getByText("unbekannt")).toBeInTheDocument();
  });

  it("shows a placeholder when there is no photo", () => {
    render(<AnimalCard card={{ ...balu, photo_url: null }} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-photo").className).toContain("bg-deck-photo");
  });

  it("offers a separate Tierakte button next to the health status that does not start a swipe", () => {
    const onPointerDown = vi.fn();
    render(
      <div onPointerDown={onPointerDown}>
        <AnimalCard card={balu} detailHref="/animals/1" />
      </div>,
    );

    const button = screen.getByRole("link", { name: "Tierakte von Balu öffnen" });
    expect(button).toHaveAttribute("href", "/animals/1");
    expect(button).toHaveTextContent("Tierakte");
    expect(screen.getByText("Gesund").closest("a")).toBeNull(); // Status selbst ist kein Link
    fireEvent.pointerDown(button);
    expect(onPointerDown).not.toHaveBeenCalled();
  });

  it("shows no Tierakte button without detailHref (public matching)", () => {
    render(<AnimalCard card={balu} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
