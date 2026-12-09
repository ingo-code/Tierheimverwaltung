import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { deleteEnclosure, listEnclosures, refillSupply, type EnclosurePage } from "./enclosures";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const page: EnclosurePage = {
  data: [],
  meta: { current_page: 1, last_page: 1, per_page: 6, total: 0, summary: { occupied: 0, free: 0 }, page_sizes: [2, 4, 6, 8] },
};

describe("enclosures api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("loads the default page without query", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: page });

    await expect(listEnclosures()).resolves.toEqual(page);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures");
  });

  it("passes page size and page through to Laravel", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: page });

    await listEnclosures({ per_page: "4", page: "2" });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures?per_page=4&page=2");
  });

  it("fails when Laravel rejects the page size", async () => {
    apiFetchMock.mockResolvedValue({ ok: false, errors: { per_page: ["ungültig"] } });

    await expect(listEnclosures({ per_page: "5" })).rejects.toThrow();
  });

  it("refills a supply", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: null });

    await refillSupply(3, "water");
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures/3/refills", { method: "POST", body: { kind: "water" } });
  });

  it("deletes an enclosure and passes Laravel's answer on", async () => {
    const errors = { enclosure: ["Gehege A3 ist belegt – Tier zuerst umsetzen."] };
    apiFetchMock.mockResolvedValue({ ok: false, errors });

    await expect(deleteEnclosure(3)).resolves.toEqual({ ok: false, errors });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures/3", { method: "DELETE" });
  });
});
