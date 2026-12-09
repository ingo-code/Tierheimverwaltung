import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { EnclosureFormOptions } from "@/lib/api/enclosures";
import { NewEnclosureForm, type NewEnclosureFormState } from "./NewEnclosureForm";

const options: EnclosureFormOptions = {
  areas: [
    { id: 1, name: "Hundeauslauf", placeable_animals: [{ id: 7, name: "Balu", species_label: "Hund", photo_url: "http://x/balu.webp" }] },
    {
      id: 2,
      name: "Katzenhaus",
      placeable_animals: [{ id: 8, name: "Luna", species_label: "Katze", photo_url: null }],
    },
  ],
  size: { min: 1, max: 99 },
  low_threshold: 25,
};

function renderForm(save = vi.fn<(state: NewEnclosureFormState, data: FormData) => Promise<NewEnclosureFormState>>()) {
  render(<NewEnclosureForm options={options} save={save} />);
  const preview = () => screen.getByRole("region", { name: "Live-Vorschau" });
  return { save, preview };
}

describe("NewEnclosureForm", () => {
  it("shows the header from the design with back link and cancel", () => {
    renderForm();

    expect(screen.getByRole("heading", { level: 1, name: "Neues Gehege anlegen" })).toBeInTheDocument();
    expect(screen.getByText("Box- & Gehege-Management")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Zurück zum Box- und Gehege-Management" })).toHaveAttribute("href", "/boxes");
    expect(screen.getByRole("link", { name: "Abbrechen" })).toHaveAttribute("href", "/boxes");
    expect(screen.getByRole("button", { name: "Gehege anlegen" })).toHaveAttribute("type", "submit");
  });

  it("offers the size limits and areas from Laravel", () => {
    renderForm();

    expect(screen.getByLabelText(/^Gehegegröße/)).toHaveAttribute("max", "99");
    expect(within(screen.getByLabelText("Bereich")).getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Hundeauslauf",
      "Katzenhaus",
    ]);
  });

  it("updates the live preview while typing the code and size", () => {
    const { preview } = renderForm();
    expect(within(preview()).getByRole("heading", { name: "Neues Gehege" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Gehegename/), { target: { value: "G1" } });
    fireEvent.change(screen.getByLabelText(/^Gehegegröße/), { target: { value: "35" } });

    expect(within(preview()).getByRole("heading", { name: "Gehege G1" })).toBeInTheDocument();
    expect(within(preview()).getByText("35 m²")).toBeInTheDocument();
    expect(within(preview()).getByText("Frei")).toBeInTheDocument();
  });

  it("only offers animals the chosen area takes and shows the animal in the preview", () => {
    const { preview } = renderForm();
    const animal = screen.getByLabelText("Tier zuweisen");
    expect(within(animal).getAllByRole("option").map((o) => o.textContent)).toEqual(["Kein Tier (Frei)", "Balu · Hund"]);

    fireEvent.change(animal, { target: { value: "7" } });
    expect(within(preview()).getByText("Belegt")).toBeInTheDocument();
    expect(within(preview()).getByRole("img", { name: "Balu" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Bereich"), { target: { value: "2" } });
    expect(within(animal).getAllByRole("option").map((o) => o.textContent)).toEqual(["Kein Tier (Frei)", "Luna · Katze"]);
    expect(animal).toHaveValue(""); // Balu passt nicht ins Katzenhaus
    expect(within(preview()).getByText("Frei")).toBeInTheDocument();
  });

  it("mirrors the supply sliders and marks low levels red", () => {
    const { preview } = renderForm();

    fireEvent.change(screen.getByLabelText("Futter Vorrat (%)"), { target: { value: "20" } });

    expect(screen.getAllByText("20%")).toHaveLength(2); // Regler-Anzeige + Vorschau
    expect(within(preview()).getByRole("progressbar", { name: "Futter Vorrat 20 Prozent" }).firstElementChild).toHaveClass("bg-deck-ailment");
  });

  it("sends the form and shows Laravel's errors at the fields", async () => {
    const save = vi.fn(() => Promise.resolve({ errors: { code: ["Der Code ist bereits vergeben."] }, values: { code: "A1" } }));
    renderForm(save);

    fireEvent.change(screen.getByLabelText(/^Gehegename/), { target: { value: "A1" } });
    fireEvent.click(screen.getByRole("button", { name: "Gehege anlegen" }));

    await waitFor(() => expect(screen.getByLabelText(/^Gehegename/)).toHaveAccessibleDescription("Der Code ist bereits vergeben."));
    expect(save).toHaveBeenCalledOnce();
    expect(screen.getByLabelText(/^Gehegename/)).toHaveValue("A1");
  });
});
