import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { EnclosureCard as EnclosureCardData } from "@/lib/api/enclosures";
import { EnclosureCard } from "./EnclosureCard";

const occupied: EnclosureCardData = {
  id: 1,
  code: "A3",
  name: "Gehege A3",
  area_id: 1,
  area: "Hundeauslauf",
  size_m2: 24,
  occupied: true,
  animal: { id: 7, name: "Balu", species_label: "Hund", photo_url: "http://localhost:8000/storage/balu.webp" },
  water: { percent: 85, is_low: false },
  food: { percent: 68, is_low: false },
};

const free: EnclosureCardData = { ...occupied, id: 2, code: "F2", name: "Gehege F2", occupied: false, animal: null };

function renderCard(enclosure: EnclosureCardData) {
  const actions = {
    animalHref: enclosure.animal ? `/animals/${enclosure.animal.id}` : undefined,
    refill: { water: vi.fn(() => Promise.resolve()), food: vi.fn(() => Promise.resolve()) },
    remove: vi.fn(() => Promise.resolve()),
  };
  render(<EnclosureCard enclosure={enclosure} {...actions} />);
  return actions;
}

describe("EnclosureCard", () => {
  it("shows name, size, status and the animal with a link to its file", () => {
    renderCard(occupied);

    expect(screen.getByRole("heading", { level: 2, name: "Gehege A3" })).toBeInTheDocument();
    expect(screen.getByText("24 m²")).toBeInTheDocument();
    expect(screen.getByText("Belegt")).toBeInTheDocument();
    expect(screen.getAllByText("Balu · Hund")).toHaveLength(2); // Kopf + Gehege-Grafik
    expect(screen.getByRole("link", { name: /Balu/ })).toHaveAttribute("href", "/animals/7");
    expect(screen.getByRole("img", { name: "Balu" })).toHaveAttribute("src", occupied.animal?.photo_url);
  });

  it("shows a free enclosure as available", () => {
    renderCard(free);

    expect(screen.getByText("Frei")).toBeInTheDocument();
    expect(screen.getByText("Kein Tier zugewiesen")).toBeInTheDocument();
    expect(screen.getByText("Box verfügbar")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not allow deleting an occupied enclosure", () => {
    renderCard(occupied);

    const button = screen.getByRole("button", { name: "Gehege A3 löschen" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("title", "Erst Tier umsetzen");
  });

  it("asks before deleting a free enclosure", async () => {
    const { remove } = renderCard(free);

    fireEvent.click(screen.getByRole("button", { name: "Gehege F2 löschen" }));
    const dialog = screen.getByRole("dialog", { name: "Gehege F2 entfernen?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gehege F2 löschen" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Gehege löschen" }));
    await waitFor(() => expect(remove).toHaveBeenCalledOnce());
  });

  it("refills water and food separately", async () => {
    const { refill } = renderCard(occupied);

    fireEvent.click(screen.getByRole("button", { name: "Futter aufgefüllt" }));

    await waitFor(() => expect(refill.food).toHaveBeenCalledOnce());
    expect(refill.water).not.toHaveBeenCalled();
  });

  it("shows no buttons as a preview without actions", () => {
    render(<EnclosureCard enclosure={free} />);

    expect(screen.getByRole("heading", { level: 2, name: "Gehege F2" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the animal without a link when there is no animal file to open", () => {
    render(<EnclosureCard enclosure={occupied} />);

    expect(screen.getByRole("img", { name: "Balu" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  describe("assigning an animal", () => {
    const balu = { id: 7, name: "Balu", species_label: "Hund", photo_url: null };

    function renderAssignable(animals = [balu], assign = vi.fn(() => Promise.resolve({ errors: {} }))) {
      render(<EnclosureCard enclosure={free} assignable={{ animals, assign }} />);
      return assign;
    }

    it("offers '+ Tier' on a free enclosure and lists only the given animals", () => {
      renderAssignable();

      fireEvent.click(screen.getByRole("button", { name: "Tier in Gehege F2 setzen" }));

      const dialog = screen.getByRole("dialog", { name: "Tier in Gehege F2 setzen" });
      expect(within(dialog).getAllByRole("option").map((option) => option.textContent)).toEqual(["Bitte wählen", "Balu · Hund"]);
    });

    it("assigns the chosen animal and closes the dialog", async () => {
      const assign = renderAssignable();

      fireEvent.click(screen.getByRole("button", { name: "Tier in Gehege F2 setzen" }));
      const dialog = screen.getByRole("dialog");
      fireEvent.change(within(dialog).getByLabelText(/^Tier/), { target: { value: "7" } });
      fireEvent.click(within(dialog).getByRole("button", { name: "Zuweisen" }));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect((assign.mock.calls[0] as unknown[])[1]).toBeInstanceOf(FormData);
      expect(((assign.mock.calls[0] as unknown[])[1] as FormData).get("animal_id")).toBe("7");
    });

    it("keeps the dialog open and shows Laravel's message on failure", async () => {
      renderAssignable([balu], vi.fn(() => Promise.resolve({ errors: { enclosure_id: ["Gehege F2 ist bereits belegt."] } })));

      fireEvent.click(screen.getByRole("button", { name: "Tier in Gehege F2 setzen" }));
      const dialog = screen.getByRole("dialog");
      fireEvent.change(within(dialog).getByLabelText(/^Tier/), { target: { value: "7" } });
      fireEvent.click(within(dialog).getByRole("button", { name: "Zuweisen" }));

      expect(await within(dialog).findByText("Gehege F2 ist bereits belegt.")).toBeInTheDocument();
    });

    it("disables '+ Tier' when no animal fits", () => {
      renderAssignable([]);

      const button = screen.getByRole("button", { name: "Tier in Gehege F2 setzen" });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("title", "Kein passendes Tier ohne Gehege");
    });

    it("shows no '+ Tier' on an occupied enclosure", () => {
      render(<EnclosureCard enclosure={occupied} assignable={{ animals: [balu], assign: vi.fn() }} />);

      expect(screen.queryByRole("button", { name: /Tier in/ })).not.toBeInTheDocument();
    });
  });
});
