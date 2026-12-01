import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("test setup", () => {
  it("renders React components into the DOM", () => {
    render(<h1>Tierheim Waldblick</h1>);

    expect(
      screen.getByRole("heading", { name: "Tierheim Waldblick" }),
    ).toBeInTheDocument();
  });
});
