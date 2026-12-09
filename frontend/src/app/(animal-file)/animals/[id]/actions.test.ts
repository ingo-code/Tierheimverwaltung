import { beforeEach, describe, expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { deleteAnimal, updateAnimal } from "@/lib/api/animals";
import { deleteAnimalAction, updateAnimalAction } from "./actions";

vi.mock("@/lib/api/animals", () => ({ updateAnimal: vi.fn(), deleteAnimal: vi.fn() }));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
const updateMock = vi.mocked(updateAnimal);
const deleteMock = vi.mocked(deleteAnimal);

const empty = { errors: {}, values: {} };

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("updateAnimalAction", () => {
  beforeEach(() => updateMock.mockReset());

  it("sends the prepared form, stays on the page and reloads the animal (new water need)", async () => {
    updateMock.mockResolvedValue({ ok: true, data: {} as never });

    await expect(updateAnimalAction(7, empty, formData({ name: "Luna", birth_date_estimated: "on" }))).resolves.toEqual({
      errors: {},
      values: { name: "Luna", birth_date_estimated: "on" },
      saved: true,
    });
    expect(refresh).toHaveBeenCalled();

    const [id, payload] = updateMock.mock.calls[0];
    expect(id).toBe(7);
    expect(payload.get("name")).toBe("Luna");
    expect(payload.get("birth_date_estimated")).toBe("1");
  });

  it("returns the errors and the submitted values", async () => {
    const errors = { name: ["Bitte einen Namen angeben."] };
    updateMock.mockResolvedValue({ ok: false, errors });

    await expect(updateAnimalAction(7, empty, formData({ name: "" }))).resolves.toEqual({ errors, values: { name: "" } });
  });
});

describe("deleteAnimalAction", () => {
  it("deletes the animal and goes back to the slider", async () => {
    deleteMock.mockResolvedValue();

    await expect(deleteAnimalAction(7)).rejects.toThrow("NEXT_REDIRECT");
    expect(deleteMock).toHaveBeenCalledWith(7);
  });
});
