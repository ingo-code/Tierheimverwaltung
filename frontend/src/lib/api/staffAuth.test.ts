import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./client";
import { isStaffTokenValid } from "./staffAuth";

vi.mock("./client", async (original) => ({ ...(await original<typeof import("./client")>()), apiFetch: vi.fn() }));
vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

describe("staff auth api", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("knows valid and rejected tokens", async () => {
    apiFetchMock.mockResolvedValueOnce({ ok: true, data: {} });
    await expect(isStaffTokenValid()).resolves.toBe(true);

    for (const status of [401, 403]) {
      apiFetchMock.mockRejectedValueOnce(new ApiError(status, "nein"));
      await expect(isStaffTokenValid()).resolves.toBe(false);
    }
  });

  it("does not mistake an outage for a logout", async () => {
    apiFetchMock.mockRejectedValue(new ApiError(500, "kaputt"));

    await expect(isStaffTokenValid()).rejects.toThrow("kaputt");
  });
});
