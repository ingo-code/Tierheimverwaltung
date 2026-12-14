import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IncomingMatches } from "./IncomingMatches";

const match = {
  id: 31,
  adopter: { id: 1, name: "Jana Sommer", email: "jana@tierheim.test" },
  animal: { id: 7, name: "Balu", photo_url: null },
};

describe("IncomingMatches", () => {
  it("shows who likes which animal and unlocks exactly this match", async () => {
    const confirm = vi.fn<(...args: unknown[]) => Promise<void>>(() => Promise.resolve());
    render(<IncomingMatches matches={[match]} confirm={confirm} />);

    expect(screen.getByText("Jana Sommer möchte Balu kennenlernen")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Match von Jana Sommer und Balu freischalten" }));

    await waitFor(() => expect(confirm.mock.calls[0]?.[0]).toBe(31));
  });

  it("says when there is nothing to do", () => {
    render(<IncomingMatches matches={[]} confirm={vi.fn()} />);

    expect(screen.getByText("Gerade gibt es keine neuen Anfragen.")).toBeInTheDocument();
  });
});
