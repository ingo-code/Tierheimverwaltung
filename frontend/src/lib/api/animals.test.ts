import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAnimal, deleteAnimal, getAnimal, updateAnimal, type Animal, type AnimalDetail } from "./animals";
import { primaryPhoto } from "@/lib/primaryPhoto";
import { apiFetch } from "./client";

vi.mock("./client", () => ({ apiFetch: vi.fn() }));
const apiFetchMock = vi.mocked(apiFetch);

const luna: Animal = {
  id: 1,
  species: "cat",
  species_label: "Katze",
  name: "Luna",
  breed: "Europäisch Kurzhaar",
  sex: "female",
  sex_label: "weiblich",
  color: null,
  birth_date: null,
  birth_date_estimated: false,
  age_label: null,
  weight_kg: null,
  created_at: "2026-12-03T10:00:00+00:00",
};

describe("animals api", () => {
  beforeEach(() => apiFetchMock.mockReset());

  it("creates an animal and returns it", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: luna } });
    const input = new FormData();
    input.set("name", "Luna");

    await expect(createAnimal(input)).resolves.toEqual({ ok: true, data: luna });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals", { method: "POST", body: input });
  });

  it("returns field errors when Laravel rejects the input", async () => {
    const errors = { name: ["The name field is required."] };
    apiFetchMock.mockResolvedValue({ ok: false, errors });

    await expect(createAnimal(new FormData())).resolves.toEqual({ ok: false, errors });
  });

  it("loads the detail of an animal with its photos", async () => {
    const detail: AnimalDetail = { ...luna, water_need: { label: "unbekannt" }, photos: [] };
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: detail } });

    await expect(getAnimal(1)).resolves.toEqual(detail);
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals/1");
  });

  it("updates an animal as multipart POST with _method=PATCH", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: { data: luna } });
    const input = new FormData();
    input.set("name", "Luna");

    await expect(updateAnimal(1, input)).resolves.toEqual({ ok: true, data: luna });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals/1", { method: "POST", body: input });
    expect(input.get("_method")).toBe("PATCH");
  });

  it("deletes an animal", async () => {
    apiFetchMock.mockResolvedValue({ ok: true, data: null });

    await deleteAnimal(1);

    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals/1", { method: "DELETE" });
  });

  it("picks the primary photo", () => {
    const photo = (id: number, is_primary: boolean) => ({ id, url: `/p/${id}.webp`, width: 1, height: 1, is_primary });

    expect(primaryPhoto({ ...luna, water_need: { label: "unbekannt" }, photos: [photo(1, false), photo(2, true)] })?.id).toBe(2);
    expect(primaryPhoto({ ...luna, water_need: { label: "unbekannt" }, photos: [] })).toBeNull();
  });
});
