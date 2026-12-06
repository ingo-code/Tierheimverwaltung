import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ConfirmedMatch } from "@/lib/api/matching";
import { MatchScreen } from "./MatchScreen";

const balu: ConfirmedMatch = {
  id: 31,
  headline_name: "Balu",
  adopter_photo_url: "http://api.test/api/media/adopters/5?signature=abc",
  animal: {
    name: "Balu",
    breed: "Golden-Retriever-Mischling",
    photo_url: "http://api.test/storage/animals/12/a.webp",
    enclosure_label: "Gehege A3",
    health: { status: "healthy", label: "Gesund" },
  },
};

describe("MatchScreen", () => {
  beforeEach(() =>
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
  afterEach(() => vi.unstubAllGlobals());

  it("shows headline, both portraits and the animal with enclosure and health", () => {
    render(<MatchScreen match={balu} markSeen={vi.fn()} sendMessage={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Es ist ein Match!" })).toBeInTheDocument();
    expect(screen.getByText("Du und Balu habt euch gefunden.")).toBeInTheDocument();
    expect(screen.getByTestId("stars").querySelectorAll("svg")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "Du" })).toHaveAttribute("src", balu.adopter_photo_url);
    expect(screen.getByRole("img", { name: "Balu" })).toHaveAttribute("src", balu.animal.photo_url);
    expect(screen.getByText("Balu · Gehege A3")).toBeInTheDocument();
    expect(screen.getByText("Golden-Retriever-Mischling")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Gesund");
  });

  it("marks the match as seen when closing or continuing", async () => {
    const markSeen = vi.fn(async () => {});
    const { unmount } = render(<MatchScreen match={balu} markSeen={markSeen} sendMessage={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Weiter entdecken" }));
    await waitFor(() => expect(markSeen).toHaveBeenCalledWith(31));
    unmount();

    render(<MatchScreen match={balu} markSeen={markSeen} sendMessage={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Match-Ansicht schließen" }));
    await waitFor(() => expect(markSeen).toHaveBeenCalledTimes(2));
  });

  it("opens the message form", () => {
    render(<MatchScreen match={{ ...balu, animal: { ...balu.animal, enclosure_label: null } }} markSeen={vi.fn()} sendMessage={vi.fn()} />);

    expect(screen.getByText("Balu", { selector: "span" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Nachricht senden" }));

    expect(screen.getByLabelText("Deine Nachricht an das Tierheim")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.getByRole("button", { name: "Nachricht senden" })).toBeInTheDocument();
  });
});
