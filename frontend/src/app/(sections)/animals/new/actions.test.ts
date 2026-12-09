import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAnimal } from "@/lib/api/animals";
import { createAnimalAction } from "./actions";

vi.mock("@/lib/api/animals", () => ({ createAnimal: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
const createAnimalMock = vi.mocked(createAnimal);

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const empty = { errors: {}, values: {} };

describe("createAnimalAction", () => {
  beforeEach(() => createAnimalMock.mockReset());

  it("sends the form as JSON and redirects to the list on success", async () => {
    createAnimalMock.mockResolvedValue({ ok: true, data: {} as never });

    await expect(
      createAnimalAction(
        empty,
        formData({ species: "dog", name: "Balu", breed: "Beagle", sex: "male", color: "", birth_date: "", weight_kg: "4.25", birth_date_estimated: "on" }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(createAnimalMock).toHaveBeenCalledWith({
      species: "dog",
      name: "Balu",
      breed: "Beagle",
      sex: "male",
      color: null,
      birth_date: null,
      weight_kg: "4.25",
      birth_date_estimated: true,
    });
  });

  it("sends an empty weight as null", async () => {
    createAnimalMock.mockResolvedValue({ ok: true, data: {} as never });

    await expect(createAnimalAction(empty, formData({ species: "cat", weight_kg: "" }))).rejects.toThrow("NEXT_REDIRECT");

    expect(createAnimalMock).toHaveBeenCalledWith(expect.objectContaining({ weight_kg: null }));
  });

  it("returns errors and the submitted values when Laravel rejects the input", async () => {
    const errors = { name: ["The name field is required."] };
    createAnimalMock.mockResolvedValue({ ok: false, errors });

    const state = await createAnimalAction(empty, formData({ species: "cat", name: "" }));

    expect(state).toEqual({ errors, values: { species: "cat", name: "" } });
  });
});
