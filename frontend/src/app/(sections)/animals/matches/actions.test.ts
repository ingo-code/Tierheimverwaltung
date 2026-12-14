import { expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { confirmMatch } from "@/lib/api/matches";
import { confirmMatchAction } from "./actions";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/api/matches", () => ({ confirmMatch: vi.fn() }));

it("confirms the match and reloads the list, also when someone else was faster", async () => {
  vi.mocked(confirmMatch).mockResolvedValue({ ok: false, errors: { status: ["schon entschieden"] } });

  await confirmMatchAction(31);

  expect(confirmMatch).toHaveBeenCalledWith(31);
  expect(refresh).toHaveBeenCalledOnce();
});
