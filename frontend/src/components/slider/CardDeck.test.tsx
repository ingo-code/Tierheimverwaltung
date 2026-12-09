import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CardDeck, CARD_SWIPE_MS } from "./CardDeck";
import type { DeckCard } from "./types";

function card(id: number): DeckCard {
  return { id, name: `Tier ${id}`, breed: "Mischling", photo_url: null, health: { status: "healthy", label: "Gesund" }, water_need: { label: "unbekannt" } };
}
const cards = (from: number, count: number) => Array.from({ length: count }, (_, i) => card(from + i));

/** Name der obersten Karte (nur sie ist nicht aria-hidden). */
const topName = () => screen.getByRole("article").getAttribute("aria-label");

function reduceMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("reduce"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

const neverLoad = vi.fn(async () => ({ data: [], nextCursor: null }));

describe("CardDeck", () => {
  beforeEach(() => reduceMotion(true)); // ohne Animation → Ergebnis sofort sichtbar
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("stacks the first three cards with the first on top", () => {
    render(<CardDeck mode="browse" initialCards={cards(1, 5)} initialCursor={null} loadMore={neverLoad} />);

    const stack = screen.getAllByRole("article", { hidden: true });
    expect(stack).toHaveLength(3);
    expect(topName()).toBe("Tier 1");
    expect(stack.map((el) => el.style.zIndex)).toEqual(["20", "10", "5"]);
  });

  it("offers the Tierakte button only when browsing internally", () => {
    const { unmount } = render(<CardDeck mode="browse" initialCards={cards(1, 3)} initialCursor={null} loadMore={neverLoad} />);
    expect(screen.getAllByRole("link", { hidden: true }).map((link) => link.getAttribute("href"))).toContain("/animals/1");
    unmount();

    render(<CardDeck mode="match" initialCards={cards(1, 3)} initialCursor={null} loadMore={neverLoad} decide={vi.fn()} />);
    expect(screen.queryAllByRole("link", { hidden: true })).toHaveLength(0);
  });

  it("only lets the top card take over touch gestures", () => {
    render(<CardDeck mode="browse" initialCards={cards(1, 3)} initialCursor={null} loadMore={neverLoad} />);

    const [top, ...rest] = screen.getAllByRole("article", { hidden: true });
    expect(top).toHaveClass("touch-none");
    rest.forEach((el) => expect(el).not.toHaveClass("touch-none"));
  });

  it("reads left arrow, card, right arrow in that order (keyboard and screen reader)", () => {
    render(<CardDeck mode="match" initialCards={cards(1, 3)} initialCursor={null} loadMore={neverLoad} decide={vi.fn()} />);

    const left = screen.getByRole("button", { name: "Passt nicht" });
    const article = screen.getByRole("article");
    const right = screen.getByRole("button", { name: "Interessiert" });
    expect(left.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(article.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("browses forward and back with arrows and keyboard", () => {
    render(<CardDeck mode="browse" initialCards={cards(1, 5)} initialCursor={null} loadMore={neverLoad} />);

    expect(screen.getByRole("button", { name: "Vorheriges Tier" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    expect(topName()).toBe("Tier 2");

    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(topName()).toBe("Tier 3");

    fireEvent.keyDown(document, { key: "ArrowLeft" });
    fireEvent.click(screen.getByRole("button", { name: "Vorheriges Tier" }));
    expect(topName()).toBe("Tier 1");
  });

  it("likes with the right arrow and passes with the left arrow in match mode", async () => {
    const decide = vi.fn(async () => ({ ok: true }));
    render(<CardDeck mode="match" initialCards={cards(1, 5)} initialCursor={null} loadMore={neverLoad} decide={decide} />);

    fireEvent.click(screen.getByRole("button", { name: "Interessiert" }));
    expect(decide).toHaveBeenLastCalledWith(1, "like");
    expect(topName()).toBe("Tier 2");

    fireEvent.click(screen.getByRole("button", { name: "Passt nicht" }));
    expect(decide).toHaveBeenLastCalledWith(2, "pass");
    await waitFor(() => expect(topName()).toBe("Tier 3"));
  });

  it("puts the card back and shows an error when the decision fails", async () => {
    const decide = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValue({ ok: true });
    render(<CardDeck mode="match" initialCards={cards(1, 5)} initialCursor={null} loadMore={neverLoad} decide={decide} />);

    fireEvent.click(screen.getByRole("button", { name: "Interessiert" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Tierdaten konnten nicht geladen werden – erneut versuchen");
    expect(topName()).toBe("Tier 1");

    fireEvent.click(screen.getByRole("button", { name: "erneut versuchen" }));
    expect(decide).toHaveBeenCalledTimes(2);
    expect(decide).toHaveBeenLastCalledWith(1, "like");
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("loads more cards when three are left", async () => {
    const loadMore = vi.fn(async () => ({ data: cards(6, 2), nextCursor: null }));
    render(<CardDeck mode="browse" initialCards={cards(1, 5)} initialCursor="c1" loadMore={loadMore} />);

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    expect(loadMore).not.toHaveBeenCalled(); // noch 4 übrig

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    expect(loadMore).toHaveBeenCalledWith("c1"); // noch 3 übrig
    await act(async () => {}); // Nachladen abwarten

    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    await waitFor(() => expect(topName()).toBe("Tier 7"));
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state after the last card", () => {
    render(<CardDeck mode="browse" initialCards={cards(1, 1)} initialCursor={null} loadMore={neverLoad} />);

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));

    expect(screen.getByText("Keine weiteren Tiere")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nächstes Tier" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Vorheriges Tier" }));
    expect(topName()).toBe("Tier 1");
  });

  it("offers a retry when loading more fails", async () => {
    const loadMore = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ data: cards(2, 1), nextCursor: null });
    render(<CardDeck mode="browse" initialCards={cards(1, 1)} initialCursor="c1" loadMore={loadMore} />);

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    fireEvent.click(await screen.findByRole("button", { name: "erneut versuchen" }));

    await waitFor(() => expect(topName()).toBe("Tier 2"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("animates the card out for 320 ms before moving on", () => {
    reduceMotion(false);
    vi.useFakeTimers();
    render(<CardDeck mode="browse" initialCards={cards(1, 3)} initialCursor={null} loadMore={neverLoad} />);

    fireEvent.click(screen.getByRole("button", { name: "Nächstes Tier" }));
    expect(screen.getByRole("article").style.transform).toBe("translate3d(460px, 24px, 0) rotate(18deg)");

    act(() => vi.advanceTimersByTime(CARD_SWIPE_MS));
    expect(topName()).toBe("Tier 2");
  });
});
