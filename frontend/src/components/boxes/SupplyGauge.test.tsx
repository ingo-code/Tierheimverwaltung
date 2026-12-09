import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupplyGauge } from "./SupplyGauge";

describe("SupplyGauge", () => {
  it("shows label, percent and a progress bar", () => {
    render(<SupplyGauge kind="water" level={{ percent: 85, is_low: false }} refill={vi.fn()} />);

    expect(screen.getByText("Wasser")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar", { name: "Wasser Vorrat 85 Prozent" });
    expect(bar).toHaveAttribute("aria-valuenow", "85");
    expect(bar.firstElementChild).toHaveStyle({ width: "85%" });
    expect(bar.firstElementChild).toHaveClass("bg-match-primary");
  });

  it("colors the bar red when Laravel marks the level as low", () => {
    render(<SupplyGauge kind="food" level={{ percent: 18, is_low: true }} refill={vi.fn()} />);

    expect(screen.getByRole("progressbar", { name: "Futter Vorrat 18 Prozent" }).firstElementChild).toHaveClass("bg-deck-ailment");
  });

  it("uses the secondary color for food", () => {
    render(<SupplyGauge kind="food" level={{ percent: 70, is_low: false }} refill={vi.fn()} />);

    expect(screen.getByRole("progressbar").firstElementChild).toHaveClass("bg-box-secondary");
  });

  it("refills with the icon button next to the percent", async () => {
    const refill = vi.fn(() => Promise.resolve());
    render(<SupplyGauge kind="water" level={{ percent: 22, is_low: true }} refill={refill} />);

    fireEvent.click(screen.getByRole("button", { name: "Wasser aufgefüllt" }));

    await waitFor(() => expect(refill).toHaveBeenCalledOnce());
  });
});
