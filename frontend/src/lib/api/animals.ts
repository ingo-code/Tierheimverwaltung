import { apiFetch, type ApiResult } from "./client";

/** Entspricht App\Http\Resources\AnimalResource (Laravel). */
export type Animal = {
  id: number;
  species: "dog" | "cat";
  species_label: string;
  name: string;
  breed: string;
  sex: "male" | "female" | "unknown";
  sex_label: string;
  color: string | null;
  birth_date: string | null;
  birth_date_estimated: boolean;
  age_label: string | null;
  weight_kg: number | null;
  created_at: string;
};

/** Rohe Formulareingaben – geprüft wird ausschließlich in Laravel. */
export type AnimalInput = Record<string, string | boolean | null>;

export async function createAnimal(input: AnimalInput): Promise<ApiResult<Animal>> {
  const result = await apiFetch<{ data: Animal }>("/api/animals", {
    method: "POST",
    body: input,
  });
  return result.ok ? { ok: true, data: result.data.data } : result;
}
