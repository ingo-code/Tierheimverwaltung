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
  created_at: string;
};

export type PageMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type Paginated<T> = { data: T[]; meta: PageMeta };

/** Rohe Formulareingaben – geprüft wird ausschließlich in Laravel. */
export type AnimalInput = Record<string, string | boolean | null>;

export async function listAnimals(page = 1): Promise<Paginated<Animal>> {
  const result = await apiFetch<Paginated<Animal>>(`/api/animals?page=${page}`);
  if (!result.ok) {
    throw new Error("Unerwartete Validierungsantwort beim Auflisten");
  }
  return result.data;
}

export async function createAnimal(input: AnimalInput): Promise<ApiResult<Animal>> {
  const result = await apiFetch<{ data: Animal }>("/api/animals", {
    method: "POST",
    body: input,
  });
  return result.ok ? { ok: true, data: result.data.data } : result;
}
