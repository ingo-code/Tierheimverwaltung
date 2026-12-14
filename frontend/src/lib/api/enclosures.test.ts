import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { createEnclosure, deleteEnclosure, getEnclosureFormOptions, listEnclosures, placeAnimal, refillSupply, type EnclosurePage } from "./enclosures";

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

    await expect(listEnclosures({}, "staff")).resolves.toEqual(page);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures", { as: "staff" });
  });

  it("passes page size, page and role through to Laravel", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: page });

    await listEnclosures({ per_page: "4", page: "2" }, "adopter");
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures?per_page=4&page=2", { as: "adopter" });
  });

  it("fails when Laravel rejects the page size", async () => {
    apiFetchMock.mockResolvedValue({ ok: false, errors: { per_page: ["ungültig"] } });

    await expect(listEnclosures({ per_page: "5" }, "staff")).rejects.toThrow();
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

  it("loads the form options", async () => {
    const options = { areas: [], size: { min: 1, max: 99 }, low_threshold: 25 };
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: options } });

    await expect(getEnclosureFormOptions()).resolves.toEqual(options);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures/form-options");
  });

  it("creates an enclosure or passes field errors on", async () => {
    const input = new FormData();
    input.set("code", "G1");
    const errors = { code: ["vergeben"] };
    apiFetchMock.mockResolvedValue({ ok: false, errors });

    await expect(createEnclosure(input)).resolves.toEqual({ ok: false, errors });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/enclosures", { method: "POST", body: input });
  });

  it("places an animal into an enclosure via the placement endpoint", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: {} } });

    await expect(placeAnimal(7, 3)).resolves.toEqual({ ok: true, data: null });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals/7/placements", {
      method: "POST",
      body: { enclosure_id: 3, reason: "Auf der Box-Seite zugewiesen" },
    });
  });
});
