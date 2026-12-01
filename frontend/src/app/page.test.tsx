import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("start page", () => {
  it("names the shelter as the main heading", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Tierheim Waldblick" }),
    ).toBeInTheDocument();
  });

  it("shows the hero photo and the section menu", () => {
    render(<Home />);

    expect(screen.getByRole("img", { name: /golden retriever/i })).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Hauptbereiche" }),
    ).toBeInTheDocument();
  });
});
