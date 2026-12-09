import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AnimalForm, type AnimalFormState } from "./AnimalForm";

describe("AnimalForm", () => {
  it("offers all fields with dog and cat as species", () => {
    render(<AnimalForm action={vi.fn()} />);

    const species = screen.getByLabelText(/Tierart/);
    expect(species).toBeRequired();
    expect(Array.from((species as HTMLSelectElement).options).map((o) => o.text)).toEqual([
      "Bitte wählen",
      "Hund",
      "Katze",
    ]);
    for (const label of [/^Name/, /^Rasse/, /^Geschlecht/, "Farbe", "Geburtsdatum", "Gewicht (kg)", "Geburtsdatum geschätzt"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Tier speichern" })).toBeInTheDocument();
  });

  it("offers the weight as an optional number field in kg", () => {
    render(<AnimalForm action={vi.fn()} />);

    const weight = screen.getByLabelText("Gewicht (kg)");
    expect(weight).toHaveAttribute("type", "number");
    expect(weight).toHaveAttribute("name", "weight_kg");
    expect(weight).not.toBeRequired();
  });

  it("shows field errors returned by the action", async () => {
    const action = vi.fn(
      async (): Promise<AnimalFormState> => ({
        errors: { name: ["The name field is required."] },
        values: { breed: "Beagle" },
      }),
    );
    render(<AnimalForm action={action} />);

    fireEvent.click(screen.getByRole("button", { name: "Tier speichern" }));

    await waitFor(() =>
      expect(screen.getByLabelText(/^Name/)).toHaveAccessibleDescription("The name field is required."),
    );
    expect(screen.getByLabelText(/Rasse/)).toHaveValue("Beagle");
    expect(action).toHaveBeenCalledOnce();
  });
});
