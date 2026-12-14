import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialMessageState } from "@/components/matching/MessageForm";
import { markMatchSeen, sendMatchMessage } from "@/lib/api/matching";
import { markSeenAction, sendMessageAction } from "./actions";

vi.mock("@/lib/api/matching", () => ({ markMatchSeen: vi.fn(), sendMatchMessage: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

function form(text: string) {
  const data = new FormData();
  data.set("text", text);
  return data;
}

describe("match screen actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("marks a match as seen and shows the next one", async () => {
    await expect(markSeenAction(31)).rejects.toThrow("NEXT_REDIRECT");
    expect(markMatchSeen).toHaveBeenCalledWith(31);
  });

  it("sends a message and returns field errors", async () => {
    vi.mocked(sendMatchMessage).mockResolvedValueOnce({ ok: true, data: null });
    await expect(sendMessageAction(31, initialMessageState, form("Hallo"))).resolves.toEqual({
      status: "sent",
      errors: {},
      text: "",
    });
    expect(sendMatchMessage).toHaveBeenCalledWith(31, "Hallo");

    const errors = { text: ["Das Feld Text ist erforderlich."] };
    vi.mocked(sendMatchMessage).mockResolvedValueOnce({ ok: false, errors });
    await expect(sendMessageAction(31, initialMessageState, form(""))).resolves.toEqual({
      status: "idle",
      errors,
      text: "",
    });
  });
});
