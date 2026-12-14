import { beforeEach, describe, expect, it, vi } from "vitest";
import { hasAdopterAccount } from "@/lib/api/account";
import { isStaffTokenValid } from "@/lib/api/staffAuth";
import { readToken } from "./sessionToken";
import { getAccountRole, getViewerRole, requireRole } from "./viewer";

vi.mock("@/lib/api/account", () => ({ hasAdopterAccount: vi.fn() }));
vi.mock("@/lib/api/staffAuth", () => ({ isStaffTokenValid: vi.fn() }));
vi.mock("./sessionToken", () => ({ readToken: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

const tokenMock = vi.mocked(readToken);
const validMock = vi.mocked(isStaffTokenValid);

describe("viewer", () => {
  beforeEach(() => vi.resetAllMocks());

  it("treats visitors without a login as adopters and does not ask Laravel", async () => {
    tokenMock.mockResolvedValue(undefined);

    await expect(getViewerRole()).resolves.toBe("adopter");
    expect(validMock).not.toHaveBeenCalled();
  });

  it("trusts a staff cookie only when Laravel accepts the token", async () => {
    tokenMock.mockResolvedValue("1|abc");

    validMock.mockResolvedValueOnce(true);
    await expect(getViewerRole()).resolves.toBe("staff");

    validMock.mockResolvedValueOnce(false);
    await expect(getViewerRole()).resolves.toBe("adopter");
  });

  it("lets only the wanted role in and sends the other one away", async () => {
    tokenMock.mockResolvedValue("1|abc");

    validMock.mockResolvedValueOnce(true);
    await expect(requireRole("staff", "/login")).resolves.toBeUndefined();

    validMock.mockResolvedValueOnce(false);
    await expect(requireRole("staff", "/matching")).rejects.toThrow("REDIRECT /matching");

    validMock.mockResolvedValueOnce(true);
    await expect(requireRole("adopter", "/animals")).rejects.toThrow("REDIRECT /animals");
  });

  it("knows accounts, but treats guests with contact details as not logged in", async () => {
    tokenMock.mockResolvedValue(undefined);
    await expect(getAccountRole()).resolves.toBeNull();

    tokenMock.mockImplementation(async (role) => (role === "adopter" ? "2|abc" : undefined));
    vi.mocked(hasAdopterAccount).mockResolvedValueOnce(false);
    await expect(getAccountRole()).resolves.toBeNull();

    vi.mocked(hasAdopterAccount).mockResolvedValueOnce(true);
    await expect(getAccountRole()).resolves.toBe("adopter");
  });
});
