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

function formData(entries: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

/** Was an Laravel ging – als einfaches Objekt, damit es sich gut vergleichen lässt. */
function sent(): Record<string, FormDataEntryValue> {
  return Object.fromEntries(createAnimalMock.mock.calls[0][0].entries());
}

const empty = { errors: {}, values: {} };
const photo = new File(["bild"], "balu.jpg", { type: "image/jpeg" });

describe("createAnimalAction", () => {
  beforeEach(() => createAnimalMock.mockReset());

  it("sends the form with photo as multipart and redirects to the list on success", async () => {
    createAnimalMock.mockResolvedValue({ ok: true, data: {} as never });

    await expect(
      createAnimalAction(
        empty,
        formData({ species: "dog", name: "Balu", breed: "Beagle", sex: "male", color: "", birth_date: "", weight_kg: "4.25", birth_date_estimated: "on", photo }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT");

    const { photo: sentPhoto, ...fields } = sent();
    expect(fields).toEqual({
      species: "dog",
      name: "Balu",
      breed: "Beagle",
      sex: "male",
      color: "",
      birth_date: "",
      weight_kg: "4.25",
      birth_date_estimated: "1",
    });
    expect((sentPhoto as File).name).toBe("balu.jpg");
  });

  it("sends an unchecked estimate as 0 and leaves out an empty file input", async () => {
    createAnimalMock.mockResolvedValue({ ok: true, data: {} as never });
    // So schickt der Browser ein leeres Dateifeld
    const noFile = new File([], "", { type: "application/octet-stream" });

    await expect(createAnimalAction(empty, formData({ species: "cat", photo: noFile }))).rejects.toThrow("NEXT_REDIRECT");

    expect(sent().birth_date_estimated).toBe("0");
    expect(sent()).not.toHaveProperty("photo");
  });

  it("returns errors and the submitted text values (without the photo) when Laravel rejects the input", async () => {
    const errors = { name: ["The name field is required."] };
    createAnimalMock.mockResolvedValue({ ok: false, errors });

    const state = await createAnimalAction(empty, formData({ species: "cat", name: "", photo }));

    expect(state).toEqual({ errors, values: { species: "cat", name: "" } });
  });
});
