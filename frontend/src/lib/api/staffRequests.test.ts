import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";
import { approveStaff, listStaffRequests, rejectStaff } from "./staffRequests";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

describe("staff requests api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("lists, approves and rejects requests", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: [] } });

    await expect(listStaffRequests()).resolves.toEqual([]);
    await approveStaff(7);
    await rejectStaff(8);

    expect(apiFetchMock.mock.calls).toEqual([
      ["/api/staff/requests"],
      ["/api/staff/requests/7/approve", { method: "POST" }],
      ["/api/staff/requests/8", { method: "DELETE" }],
    ]);
  });
});
