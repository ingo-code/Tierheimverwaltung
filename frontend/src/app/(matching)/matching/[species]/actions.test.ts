import { beforeEach, describe, expect, it, vi } from "vitest";
import { listCandidates, recordSwipe } from "@/lib/api/matching";
import { loadMoreCandidatesAction, swipeAction } from "./actions";

vi.mock("@/lib/api/matching", () => ({ listCandidates: vi.fn(), recordSwipe: vi.fn() }));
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
