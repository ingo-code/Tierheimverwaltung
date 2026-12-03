import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Animal } from "@/lib/api/animals";
import { AnimalTable } from "./AnimalTable";

const balu: Animal = {
  id: 1,
  species: "dog",
  species_label: "Hund",
  name: "Balu",
  breed: "Golden-Retriever-Mischling",
  sex: "male",
  sex_label: "männlich",
  color: "gold",
  birth_date: "2023-12-03",
  birth_date_estimated: true,
  age_label: "ca. 3 Jahre",
  created_at: "2026-12-03T10:00:00+00:00",
};

describe("AnimalTable", () => {
  it("shows name, species, breed, sex and age per animal", () => {
    render(<AnimalTable animals={[balu, { ...balu, id: 2, name: "Luna", age_label: null }]} />);

    const rows = screen.getAllByRole("row");
    expect(rows).toHaveLength(3); // Kopfzeile + 2 Tiere
    const baluRow = within(rows[1]);
    for (const text of ["Balu", "Hund", "Golden-Retriever-Mischling", "männlich", "ca. 3 Jahre"]) {
      expect(baluRow.getByText(text)).toBeInTheDocument();
    }
    expect(within(rows[2]).getByText("–")).toBeInTheDocument();
  });

  it("shows a hint when there are no animals", () => {
    render(<AnimalTable animals={[]} />);

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByText("Noch keine Tiere erfasst.")).toBeInTheDocument();
  });
});
