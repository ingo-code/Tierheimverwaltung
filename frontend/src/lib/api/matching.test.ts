import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { listCandidates, type PublicAnimalCard } from "./matching";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const luna: PublicAnimalCard = {
  id: 7,
  name: "Luna",
  breed: "Europäisch Kurzhaar",
  species: "cat",
  photo_url: null,
  health: { status: "ailment", label: "Besondere Pflege nötig" },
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
  it.todo("lists the species with their open count");
  it.todo("lists unseen confirmed matches");
  it.todo("marks a match as seen and sends a message");
});
