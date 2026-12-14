import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { listCandidates, recordSwipe, registerGuest } from "@/lib/api/matching";
import { storeToken } from "@/lib/auth/sessionToken";
import { loadMoreCandidatesAction, saveContactAction, swipeAction } from "./actions";

vi.mock("@/lib/api/matching", () => ({ listCandidates: vi.fn(), recordSwipe: vi.fn(), registerGuest: vi.fn() }));
vi.mock("@/lib/auth/sessionToken", () => ({ readToken: vi.fn(), storeToken: vi.fn() }));
const recordSwipeMock = vi.mocked(recordSwipe);
const listCandidatesMock = vi.mocked(listCandidates);

describe("matching actions", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    recordSwipeMock.mockReset();
    listCandidatesMock.mockReset();
  });

  it("reports recorded and skipped swipes as ok", async () => {
    recordSwipeMock.mockResolvedValueOnce("recorded").mockResolvedValueOnce("skipped");

    await expect(swipeAction(7, "like")).resolves.toEqual({ ok: true });
    await expect(swipeAction(7, "pass")).resolves.toEqual({ ok: true });
    expect(recordSwipeMock).toHaveBeenCalledWith(7, "like");
  });

  it("asks for contact details when a guest is interested", async () => {
    recordSwipeMock.mockResolvedValueOnce("needs_contact");

    await expect(swipeAction(7, "like")).resolves.toEqual({ ok: false, needsContact: true });
  });

  it("reports a failed swipe as not ok", async () => {
    recordSwipeMock.mockImplementation(async () => {
      throw new Error("API down");
    });

    await expect(swipeAction(7, "like")).resolves.toEqual({ ok: false });
  });

  it("loads the next page of candidates", async () => {
    const page = { data: [], nextCursor: null };
    listCandidatesMock.mockResolvedValue(page);

    await expect(loadMoreCandidatesAction("dog", "c1")).resolves.toBe(page);
    expect(listCandidatesMock).toHaveBeenCalledWith("dog", "c1");
  });
});

describe("saveContactAction", () => {
  const registerMock = vi.mocked(registerGuest);
  const empty = { errors: {}, values: {} };

  function contact(): FormData {
    const data = new FormData();
    data.set("name", "Mia");
    data.set("email", "mia@example.test");
    data.set("photo", new File([], "", { type: "application/octet-stream" }));
    return data;
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("remembers the guest and leaves out an empty photo", async () => {
    registerMock.mockResolvedValue({ ok: true, data: "5|gast" });

    const state = await saveContactAction(empty, contact());

    expect(state.errors).toEqual({});
    expect(registerMock.mock.calls[0][0].has("photo")).toBe(false);
    expect(storeToken).toHaveBeenCalledWith("adopter", "5|gast");
  });

  it("returns Laravel's errors with the entered values", async () => {
    registerMock.mockResolvedValue({ ok: false, errors: { email: ["ungültig"] } });

    await expect(saveContactAction(empty, contact())).resolves.toEqual({
      errors: { email: ["ungültig"] },
      values: { name: "Mia", email: "mia@example.test" },
    });
    expect(storeToken).not.toHaveBeenCalled();
  });

  it("explains the limit instead of failing", async () => {
    registerMock.mockRejectedValue(new ApiError(429, "zu viele"));

    expect((await saveContactAction(empty, contact())).errors.email?.[0]).toMatch(/eine Minute/);
  });
});
