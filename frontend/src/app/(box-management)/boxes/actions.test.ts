import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/api/enclosures", () => ({
  refillSupply: vi.fn(() => Promise.resolve()),
  deleteEnclosure: vi.fn(() => Promise.resolve({ ok: true, data: null })),
  placeAnimal: vi.fn(() => Promise.resolve({ ok: true, data: null })),
}));

const { refresh } = await import("next/cache");
const { refillSupply, deleteEnclosure, placeAnimal } = await import("@/lib/api/enclosures");
const { refillSupplyAction, deleteEnclosureAction, assignAnimalAction } = await import("./actions");

describe("box actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("refills and reloads the page", async () => {
    await refillSupplyAction(3, "food");

    expect(refillSupply).toHaveBeenCalledWith(3, "food");
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("deletes and reloads the page, also when Laravel refuses", async () => {
    vi.mocked(deleteEnclosure).mockResolvedValueOnce({ ok: false, errors: { enclosure: ["belegt"] } });

    await deleteEnclosureAction(3);

    expect(deleteEnclosure).toHaveBeenCalledWith(3);
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("assigns the chosen animal and reloads the page", async () => {
    const formData = new FormData();
    formData.set("animal_id", "7");

    await expect(assignAnimalAction(3, { errors: {} }, formData)).resolves.toEqual({ errors: {} });

    expect(placeAnimal).toHaveBeenCalledWith(7, 3);
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("returns Laravel's errors to the dialog without reloading", async () => {
    vi.mocked(placeAnimal).mockResolvedValueOnce({ ok: false, errors: { enclosure_id: ["Gehege A3 ist bereits belegt."] } });
    const formData = new FormData();
    formData.set("animal_id", "7");

    await expect(assignAnimalAction(3, { errors: {} }, formData)).resolves.toEqual({
      errors: { enclosure_id: ["Gehege A3 ist bereits belegt."] },
    });
    expect(refresh).not.toHaveBeenCalled();
  });
});
