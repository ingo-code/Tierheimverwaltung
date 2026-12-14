import { refresh } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { approveStaff, rejectStaff } from "@/lib/api/staffRequests";
import { approveStaffAction, rejectStaffAction } from "./actions";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));
vi.mock("@/lib/api/staffRequests", () => ({ approveStaff: vi.fn(), rejectStaff: vi.fn() }));

describe("staff request actions", () => {
  beforeEach(() => vi.resetAllMocks());

  it("reloads the list, also when someone else was faster", async () => {
    vi.mocked(approveStaff).mockRejectedValue(new ApiError(404, "weg"));
    vi.mocked(rejectStaff).mockResolvedValue({ ok: false, errors: { staff: ["schon freigegeben"] } });

    await expect(approveStaffAction(7)).resolves.toBe(false);
    await rejectStaffAction(8);

    expect(approveStaff).toHaveBeenCalledWith(7);
    expect(rejectStaff).toHaveBeenCalledWith(8);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it("reports a successful approval", async () => {
    vi.mocked(approveStaff).mockResolvedValue({ ok: true, data: undefined });

    await expect(approveStaffAction(7)).resolves.toBe(true);
  });

  it("does not hide other failures", async () => {
    vi.mocked(approveStaff).mockRejectedValue(new ApiError(500, "kaputt"));

    await expect(approveStaffAction(7)).rejects.toThrow("kaputt");
  });
});
