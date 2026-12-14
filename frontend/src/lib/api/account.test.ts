import { beforeEach, describe, expect, it, vi } from "vitest";
import { hasAdopterAccount, logIn, register } from "./account";
import { ApiError, apiFetch } from "./client";

vi.mock("./client", async (original) => ({ ...(await original<typeof import("./client")>()), apiFetch: vi.fn() }));
vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const session = { role: "staff", token: "1|neu" };

describe("account api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("logs in without sending an old token", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: session } });

    await expect(logIn("mara@tierheim.test", "pw")).resolves.toEqual({ ok: true, data: session });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/login", {
      method: "POST",
      body: { email: "mara@tierheim.test", password: "pw" },
      as: null,
    });
  });

  it("registers with the guest's token, so that likes are kept", async () => {
    const errors = { email: ["vergeben"] };
    apiFetchMock.mockResolvedValue({ ok: false, errors });
    const input = { first_name: "Jana", last_name: "Sommer", email: "j@example.test", password: "x", password_confirmation: "x", is_staff: false };

    await expect(register(input)).resolves.toEqual({ ok: false, errors });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/register", { method: "POST", body: input, as: "adopter" });
  });

  it("tells accounts from guests and rejected tokens, but not from an outage", async () => {
    apiFetchMock.mockResolvedValueOnce({ ok: true, data: { data: { has_account: true } } });
    await expect(hasAdopterAccount()).resolves.toBe(true);

    apiFetchMock.mockResolvedValueOnce({ ok: true, data: { data: { has_account: false } } });
    await expect(hasAdopterAccount()).resolves.toBe(false);

    apiFetchMock.mockRejectedValueOnce(new ApiError(401, "nein"));
    await expect(hasAdopterAccount()).resolves.toBe(false);

    apiFetchMock.mockRejectedValueOnce(new ApiError(500, "kaputt"));
    await expect(hasAdopterAccount()).rejects.toThrow("kaputt");
  });
});
