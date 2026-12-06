import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HealthBox } from "./HealthBox";

describe("HealthBox", () => {
  it("shows the label in green for healthy animals", () => {
    render(<HealthBox health={{ status: "healthy", label: "Gesund" }} />);

    const box = screen.getByText("Gesund").parentElement!;
    expect(box).toHaveAttribute("data-status", "healthy");
    expect(box.className).toContain("bg-deck-healthy-tint");
  });

  it("shows the label in red for ailments", () => {
    render(<HealthBox health={{ status: "ailment", label: "Chronischer Katzenschnupfen" }} />);

    const box = screen.getByText("Chronischer Katzenschnupfen").parentElement!;
    expect(box).toHaveAttribute("data-status", "ailment");
    expect(box.className).toContain("bg-deck-ailment-tint");
  });
});
