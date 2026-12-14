import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./client";
import { listCandidates, listSpecies, listUnseenMatches, markMatchSeen, registerGuest, sendMatchMessage, type PublicAnimalCard } from "./matching";

vi.mock("./client", async (original) => ({ ...(await original<typeof import("./client")>()), apiFetch: vi.fn() }));
vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const luna: PublicAnimalCard = {
  id: 7,
  name: "Luna",
  breed: "Europäisch Kurzhaar",
  species: "cat",
  photo_url: null,
  health: { status: "ailment", label: "Besondere Pflege nötig" },
  water_need: { label: "0,20–0,24 l / Tag" },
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

  it("has no matches for guests Laravel does not know yet", async () => {
    apiFetchMock.mockRejectedValueOnce(new ApiError(401, "unbekannt"));
    await expect(listUnseenMatches()).resolves.toEqual([]);

    apiFetchMock.mockRejectedValueOnce(new ApiError(500, "kaputt"));
    await expect(listUnseenMatches()).rejects.toThrow("kaputt");
  });

  it("registers a guest without sending an old token", async () => {
    const input = new FormData();
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: { token: "5|gast" } } });

    await expect(registerGuest(input)).resolves.toEqual({ ok: true, data: "5|gast" });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/adopter/register", { method: "POST", body: input, as: null });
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
