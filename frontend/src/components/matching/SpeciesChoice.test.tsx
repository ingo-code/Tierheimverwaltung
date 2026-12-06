import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpeciesChoice } from "./SpeciesChoice";

describe("SpeciesChoice", () => {
  it("links the whole card to the slider of the species", () => {
    render(<SpeciesChoice option={{ species: "dog", label: "Hunde", open_count: 12 }} />);

    const link = screen.getByRole("link", { name: "Hunde ansehen" });
    expect(link).toHaveAttribute("href", "/matching/dog");
    expect(link).toHaveTextContent("Hunde");
  });

  it("shows how many animals are waiting", () => {
    render(<SpeciesChoice option={{ species: "cat", label: "Katzen", open_count: 8 }} />);

    expect(screen.getByText("8 warten auf dich")).toBeInTheDocument();
  });

  it.each([
    ["dog", "/species/dog.jpg"],
    ["cat", "/species/cat.jpg"],
  ] as const)("shows the title image for %s", (species, src) => {
    const { container } = render(<SpeciesChoice option={{ species, label: "Tiere", open_count: 1 }} />);

    // dekorativ (alt=""), der Name steht im Link-Label
    expect(container.querySelector("img")).toHaveAttribute("src", src);
  });

  it("says when there are no new animals", () => {
    render(<SpeciesChoice option={{ species: "cat", label: "Katzen", open_count: 0 }} />);

    expect(screen.getByText("Gerade keine neuen Tiere")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Katzen ansehen" })).toHaveAttribute("href", "/matching/cat");
  });
});
