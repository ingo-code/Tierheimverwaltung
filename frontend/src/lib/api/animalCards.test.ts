import { beforeEach, describe, expect, it, vi } from "vitest";
import { listAnimalCards, type AnimalCard } from "./animalCards";
import { apiFetch } from "./client";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const balu: AnimalCard = {
  id: 1,
  name: "Balu",
  breed: "Golden-Retriever-Mischling",
  species: "dog",
  photo_url: null,
  enclosure: { code: "A3", area: "Hundeauslauf", label: "A3 · Hundeauslauf" },
  health: { status: "healthy", label: "Gesund", more_count: 0 },
  water_need: { label: "1,500–1,800 l / Tag" },
};

describe("animal cards api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("loads a page of cards with the next cursor", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: [balu], meta: { next_cursor: "abc=" } } });

    await expect(listAnimalCards()).resolves.toEqual({ data: [balu], nextCursor: "abc=" });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animal-cards");

    await listAnimalCards("abc=");
    expect(apiFetchMock).toHaveBeenLastCalledWith("/api/animal-cards?cursor=abc%3D");
  });
});
