import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAnimal, type Animal } from "./animals";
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
    const input = { species: "cat", name: "Luna", breed: "Europäisch Kurzhaar", sex: "female" };

    await expect(createAnimal(input)).resolves.toEqual({ ok: true, data: luna });
    expect(apiFetchMock).toHaveBeenCalledWith("/api/animals", { method: "POST", body: input });
  });

  it("returns field errors when Laravel rejects the input", async () => {
    const errors = { name: ["The name field is required."] };
    apiFetchMock.mockResolvedValue({ ok: false, errors });

    await expect(createAnimal({})).resolves.toEqual({ ok: false, errors });
  });
});
