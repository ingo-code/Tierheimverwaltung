import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/api/enclosures", () => ({
  refillSupply: vi.fn(() => Promise.resolve()),
  deleteEnclosure: vi.fn(() => Promise.resolve({ ok: true, data: null })),
}));

const { refresh } = await import("next/cache");
const { refillSupply, deleteEnclosure } = await import("@/lib/api/enclosures");
const { refillSupplyAction, deleteEnclosureAction } = await import("./actions");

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
});
