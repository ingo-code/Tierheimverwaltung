import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { EnclosureCard, EnclosurePage } from "@/lib/api/enclosures";
import { BoxManagement } from "./BoxManagement";

function card(id: number, occupied: boolean): EnclosureCard {
  return {
    id,
    code: `A${id}`,
    name: `Gehege A${id}`,
    area_id: 1,
    area: "Hundeauslauf",
    size_m2: 20,
    occupied,
    animal: occupied ? { id: 100 + id, name: `Tier ${id}`, species_label: "Hund", photo_url: null } : null,
    water: { percent: 80, is_low: false },
    food: { percent: 60, is_low: false },
  };
}

function page(overrides: Partial<EnclosurePage["meta"]> = {}): EnclosurePage {
  return {
    data: [card(1, true), card(2, false)],
    meta: { current_page: 1, last_page: 1, per_page: 6, total: 2, summary: { occupied: 5, free: 1 }, page_sizes: [2, 4, 6, 8], ...overrides },
  };
}

function renderBoxes(data = page()) {
  const actions = {
    refill: vi.fn<(...args: unknown[]) => Promise<void>>(() => Promise.resolve()),
    remove: vi.fn<(...args: unknown[]) => Promise<void>>(() => Promise.resolve()),
    assign: vi.fn<(...args: unknown[]) => Promise<{ errors: Record<string, string[]> }>>(() => Promise.resolve({ errors: {} })),
    placeableAnimals: { 1: [{ id: 7, name: "Balu", species_label: "Hund", photo_url: null }] },
  };
  render(<BoxManagement page={data} manage={actions} />);
  return actions;
}

describe("BoxManagement", () => {
  it("shows the header from the design with summary over all enclosures", () => {
    renderBoxes();

    expect(screen.getByText("Tierheim & Gehege")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Box- & Gehege-Management" })).toBeInTheDocument();
    expect(screen.getByText("5 Belegt")).toBeInTheDocument();
    expect(screen.getByText("1 Frei")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Neues Gehege anlegen" })).toHaveAttribute("href", "/boxes/new");
  });

  it("offers the page sizes from Laravel and marks the current one", () => {
    renderBoxes(page({ per_page: 4 }));

    const group = screen.getByRole("group", { name: "Anzahl angezeigter Gehege" });
    expect(within(group).getAllByRole("link").map((link) => link.textContent)).toEqual(["2", "4", "6", "8"]);
    expect(within(group).getByRole("link", { name: "4" })).toHaveAttribute("aria-current", "true");
    expect(within(group).getByRole("link", { name: "8" })).toHaveAttribute("href", "/boxes?per_page=8");
  });

  it("renders one card per enclosure", () => {
    renderBoxes();

    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("hides the pager when everything fits on one page", () => {
    renderBoxes();

    expect(screen.queryByRole("navigation", { name: "Seiten" })).not.toBeInTheDocument();
  });

  it("pages forward and back keeping the page size", () => {
    renderBoxes(page({ current_page: 2, last_page: 3, per_page: 2 }));

    const pager = screen.getByRole("navigation", { name: "Seiten" });
    expect(within(pager).getByText("Seite 2 von 3")).toBeInTheDocument();
    expect(within(pager).getByRole("link", { name: "Vorherige Seite" })).toHaveAttribute("href", "/boxes?per_page=2&page=1");
    expect(within(pager).getByRole("link", { name: "Nächste Seite" })).toHaveAttribute("href", "/boxes?per_page=2&page=3");
  });

  it("disables the arrows at the ends", () => {
    renderBoxes(page({ current_page: 1, last_page: 2, per_page: 2 }));

    const pager = screen.getByRole("navigation", { name: "Seiten" });
    expect(within(pager).queryByRole("link", { name: "Vorherige Seite" })).not.toBeInTheDocument();
    expect(within(pager).getByText("Vorherige Seite", { selector: "[aria-disabled] *" })).toBeInTheDocument();
  });

  it("binds refill and delete to the right enclosure", async () => {
    const { refill, remove } = renderBoxes();

    fireEvent.click(within(screen.getAllByRole("article")[0]).getByRole("button", { name: "Wasser aufgefüllt" }));
    // Form-Actions bekommen zusätzlich die FormData – entscheidend sind die gebundenen Argumente
    await waitFor(() => expect(refill.mock.calls[0]?.slice(0, 2)).toEqual([1, "water"]));

    fireEvent.click(screen.getByRole("button", { name: "Gehege A2 löschen" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Gehege löschen" }));
    await waitFor(() => expect(remove.mock.calls[0]?.[0]).toBe(2));
  });

  it("is a pure view without management actions (adopters)", () => {
    render(<BoxManagement page={page({ current_page: 1, last_page: 2 })} />);

    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Neues Gehege anlegen" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Tier 1/ })).not.toBeInTheDocument(); // keine Tierakte
    expect(screen.getByRole("link", { name: "Nächste Seite" })).toBeInTheDocument(); // blättern geht
  });

  it("links staff to creating enclosures and to the animal file", () => {
    renderBoxes();

    expect(screen.getByRole("link", { name: "Neues Gehege anlegen" })).toHaveAttribute("href", "/boxes/new");
    expect(screen.getByRole("link", { name: /Tier 1/ })).toHaveAttribute("href", "/animals/101");
  });

  it("lets staff put a fitting animal into a free enclosure", async () => {
    const { assign } = renderBoxes();

    expect(screen.queryByRole("button", { name: "Tier in Gehege A1 setzen" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tier in Gehege A2 setzen" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Tier/), { target: { value: "7" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Zuweisen" }));

    await waitFor(() => expect(assign).toHaveBeenCalledOnce());
    expect(assign.mock.calls[0][0]).toBe(2); // gebunden an das Gehege
  });
});
