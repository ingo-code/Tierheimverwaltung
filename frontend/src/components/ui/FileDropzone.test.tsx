import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FileDropzone } from "./FileDropzone";

const photo = new File(["bild"], "luna.jpg", { type: "image/jpeg" });

function renderDropzone(errors?: string[]) {
  return render(
    <FileDropzone label="Foto" name="photo" accept="image/jpeg,image/png,image/webp" hint="JPG, PNG oder WebP" required errors={errors} />,
  );
}

describe("FileDropzone", () => {
  beforeEach(() => {
    // jsdom kennt keine Objekt-URLs
    URL.createObjectURL = vi.fn(() => "blob:vorschau");
    URL.revokeObjectURL = vi.fn();
  });

  it("is a labelled, required file input that opens the file dialog on click", () => {
    renderDropzone();

    const input = screen.getByLabelText(/^Foto/);
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("name", "photo");
    expect(input).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    expect(input).toBeRequired();
    // Die ganze Fläche ist das Label des Inputs → Klick öffnet die Dateiauswahl
    expect(input.closest("label")).toHaveTextContent("hierher ziehen oder auswählen");
    expect(screen.getByText("JPG, PNG oder WebP")).toBeInTheDocument();
  });

  it("shows a preview after choosing a file", () => {
    renderDropzone();

    fireEvent.change(screen.getByLabelText(/^Foto/), { target: { files: [photo] } });

    expect(screen.getByRole("img", { name: "Vorschau: luna.jpg" })).toHaveAttribute("src", "blob:vorschau");
    expect(screen.getByText("luna.jpg")).toBeInTheDocument();
    expect(screen.getByText("Anderes Foto wählen")).toBeInTheDocument();
  });

  it("highlights the area while dragging and accepts a dropped file", () => {
    renderDropzone();
    const area = screen.getByLabelText(/^Foto/).closest("label")!;

    fireEvent.dragEnter(area, { dataTransfer: { files: [] } });
    expect(area).toHaveAttribute("data-dragging", "true");

    fireEvent.drop(area, { dataTransfer: { files: [photo] } });
    expect(area).not.toHaveAttribute("data-dragging");
    expect(screen.getByRole("img", { name: "Vorschau: luna.jpg" })).toBeInTheDocument();
  });

  it("shows every error from Laravel and marks the input invalid", () => {
    renderDropzone(["Das Foto ist zu dunkel.", "Das Foto ist unscharf."]);

    const input = screen.getByLabelText(/^Foto/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Das Foto ist zu dunkel. Das Foto ist unscharf.");
  });
});
