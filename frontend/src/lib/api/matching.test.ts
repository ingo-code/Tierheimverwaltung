import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { listCandidates, listSpecies, listUnseenMatches, markMatchSeen, sendMatchMessage, type PublicAnimalCard } from "./matching";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const luna: PublicAnimalCard = {
  id: 7,
  name: "Luna",
  breed: "Europäisch Kurzhaar",
  species: "cat",
  photo_url: null,
  health: { status: "ailment", label: "Besondere Pflege nötig" },
  water_need: { label: "0,200–0,240 l / Tag" },
};

describe("matching api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("loads candidates of a species as adopter", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: [luna], meta: { next_cursor: null } } });

    await expect(listCandidates("cat", "c1")).resolves.toEqual({ data: [luna], nextCursor: null });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matching/candidates?species=cat&cursor=c1", { as: "adopter" });

    apiFetchMock.mockResolvedValue({ ok: false, errors: { species: ["ungültig"] } });
    await expect(listCandidates("goat")).resolves.toBeNull();
  });
});

describe("matching api (TS-F2)", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("lists the species with their open count", async () => {
    const species = [{ species: "dog", label: "Hunde", open_count: 3 }];
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: species } });

    await expect(listSpecies()).resolves.toEqual(species);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matching/species", { as: "adopter" });
  });

  it("lists unseen confirmed matches", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: [] } });

    await expect(listUnseenMatches()).resolves.toEqual([]);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matching/matches/unseen", { as: "adopter" });
  });

  it("marks a match as seen and sends a message", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: null });

    await markMatchSeen(31);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matching/matches/31/seen", { method: "POST", as: "adopter" });

    await expect(sendMatchMessage(31, "Hallo")).resolves.toEqual({ ok: true, data: null });
    expect(apiFetchMock).toHaveBeenLastCalledWith("/api/matching/matches/31/message", {
      method: "POST",
      body: { text: "Hallo" },
      as: "adopter",
    });
  });
});
