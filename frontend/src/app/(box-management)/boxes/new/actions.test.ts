import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/api/enclosures", () => ({ createEnclosure: vi.fn() }));

const { redirect } = await import("next/navigation");
const { createEnclosure } = await import("@/lib/api/enclosures");
const { createEnclosureAction } = await import("./actions");

function form(): FormData {
  const data = new FormData();
  data.set("code", "G1");
  data.set("size_m2", "20");
  return data;
}

describe("createEnclosureAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("goes back to the box overview after creating", async () => {
    vi.mocked(createEnclosure).mockResolvedValue({ ok: true, data: {} as never });

    await createEnclosureAction({ errors: {}, values: {} }, form());

    expect(redirect).toHaveBeenCalledWith("/boxes");
  });

  it("returns Laravel's field errors with the entered values", async () => {
    vi.mocked(createEnclosure).mockResolvedValue({ ok: false, errors: { code: ["Der Code ist vergeben."] } });

    await expect(createEnclosureAction({ errors: {}, values: {} }, form())).resolves.toEqual({
      errors: { code: ["Der Code ist vergeben."] },
      values: { code: "G1", size_m2: "20" },
    });
    expect(redirect).not.toHaveBeenCalled();
  });
});
