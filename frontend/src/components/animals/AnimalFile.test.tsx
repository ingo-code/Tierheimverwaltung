import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AnimalDetail } from "@/lib/api/animals";
import type { AnimalFormState } from "./AnimalForm";
import { AnimalFile } from "./AnimalFile";

const luna: AnimalDetail = {
  id: 7,
  species: "cat",
  species_label: "Katze",
  name: "Luna",
  breed: "Europäisch Kurzhaar",
  sex: "female",
  sex_label: "weiblich",
  color: "Silbergrau getigert",
  birth_date: "2022-05-14",
  birth_date_estimated: true,
  age_label: "ca. 4 Jahre",
  weight_kg: 4.2,
  created_at: "2026-12-03T10:00:00+00:00",
  water_need: { label: "0,21–0,25 l / Tag" },
  photos: [
    { id: 1, url: "http://localhost:8000/storage/alt.webp", width: 1, height: 1, is_primary: false },
    { id: 2, url: "http://localhost:8000/storage/luna.webp", width: 1, height: 1, is_primary: true },
  ],
};

function renderFile(save = vi.fn(), remove = vi.fn()) {
  render(<AnimalFile animal={luna} save={save} remove={remove} />);
  return { save, remove };
}

describe("AnimalFile", () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:neu");
    URL.revokeObjectURL = vi.fn();
  });

  it("shows the header with back link, title, cancel and save", () => {
    renderFile();

    expect(screen.getByText("Tierakte bearbeiten")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Luna" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Zurück zum Tierslider" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("link", { name: "Abbrechen" })).toHaveAttribute("href", "/animals");
    expect(screen.getByRole("button", { name: "Speichern" })).toHaveAttribute("type", "submit");
  });

  it("prefills all master data fields", () => {
    renderFile();

    expect(screen.getByLabelText(/^Tierart/)).toHaveValue("cat");
    expect(screen.getByLabelText(/^Name/)).toHaveValue("Luna");
    expect(screen.getByLabelText(/^Rasse/)).toHaveValue("Europäisch Kurzhaar");
    expect(screen.getByLabelText(/^Geschlecht/)).toHaveValue("female");
    expect(screen.getByLabelText("Farbe")).toHaveValue("Silbergrau getigert");
    expect(screen.getByLabelText("Gewicht (kg)")).toHaveValue(4.2);
    expect(screen.getByLabelText("Geburtsdatum")).toHaveValue("2022-05-14");
    expect(screen.getByLabelText("Geburtsdatum geschätzt")).toBeChecked();
  });

  it("shows the water need from Laravel below the weight", () => {
    renderFile();

    expect(screen.getByLabelText("Gewicht (kg)")).toHaveAccessibleDescription("Trinkwasser: 0,21–0,25 l / Tag");
  });

  it("confirms a successful save and stays on the page", async () => {
    const save = vi.fn(async (): Promise<AnimalFormState> => ({ errors: {}, values: { name: "Luna" }, saved: true }));
    renderFile(save);

    fireEvent.click(screen.getByRole("button", { name: "Speichern" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Gespeichert"));
  });

  it("shows the primary photo and replaces it with a chosen file", () => {
    renderFile();

    expect(screen.getByRole("img", { name: "Aktuelles Tierfoto von Luna" })).toHaveAttribute(
      "src",
      "http://localhost:8000/storage/luna.webp",
    );

    const input = screen.getByLabelText(/^Foto/, { selector: "input" });
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("name", "photo");
    const click = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button", { name: "Bearbeiten" }));
    expect(click).toHaveBeenCalled();

    fireEvent.change(input, { target: { files: [new File(["x"], "neu.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("img", { name: "Neues Tierfoto: neu.jpg" })).toHaveAttribute("src", "blob:neu");
  });

  it("shows the whole photo without cropping the animal", () => {
    renderFile();

    const current = screen.getByRole("img", { name: "Aktuelles Tierfoto von Luna" });
    expect(current).toHaveClass("object-contain");
    expect(current).not.toHaveClass("object-cover");

    const input = screen.getByLabelText(/^Foto/, { selector: "input" });
    fireEvent.change(input, { target: { files: [new File(["x"], "neu.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("img", { name: "Neues Tierfoto: neu.jpg" })).toHaveClass("object-contain");
  });

  it("accepts a photo dropped onto the preview", () => {
    renderFile();
    const preview = screen.getByTestId("photo-drop");

    fireEvent.drop(preview, { dataTransfer: { files: [new File(["x"], "drop.jpg", { type: "image/jpeg" })] } });

    expect(screen.getByRole("img", { name: "Neues Tierfoto: drop.jpg" })).toBeInTheDocument();
  });

  it("shows errors from Laravel at the fields", async () => {
    const save = vi.fn(
      async (): Promise<AnimalFormState> => ({
        errors: { name: ["Bitte einen Namen angeben."], photo: ["Das Foto ist unscharf."] },
        values: { name: "" },
      }),
    );
    renderFile(save);

    fireEvent.click(screen.getByRole("button", { name: "Speichern" }));

    await waitFor(() => expect(screen.getByLabelText(/^Name/)).toHaveAccessibleDescription("Bitte einen Namen angeben."));
    expect(screen.getByLabelText(/^Foto/, { selector: "input" })).toHaveAccessibleDescription("Das Foto ist unscharf.");
    expect(save).toHaveBeenCalledOnce();
  });

  it("asks before deleting the animal and only deletes after confirmation", async () => {
    const { remove } = renderFile();

    fireEvent.click(screen.getByRole("button", { name: "Löschen" }));
    const dialog = screen.getByRole("dialog", { name: "Luna löschen?" });
    expect(remove).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Löschen" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Tier löschen" }));
    await waitFor(() => expect(remove).toHaveBeenCalledOnce());
  });

  it("closes the delete dialog with Escape", () => {
    renderFile();

    fireEvent.click(screen.getByRole("button", { name: "Löschen" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
