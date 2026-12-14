import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { confirmMatch, listNewMatches } from "./matches";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

describe("matches api (staff)", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("loads only undecided matches", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: [] } });

    await expect(listNewMatches()).resolves.toEqual([]);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matches?status=new");
  });

  it("confirms a match", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: {} });

    await confirmMatch(31);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/matches/31", { method: "PATCH", body: { status: "confirmed" } });
  });
});
