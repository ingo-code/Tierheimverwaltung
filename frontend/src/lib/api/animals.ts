import type { CardWaterNeed } from "./animalCards";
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

/**
 * Neues Tier anlegen – als multipart, weil das Foto mitgeht.
 * Rohe Formulareingaben, geprüft wird ausschließlich in Laravel.
 */
export async function createAnimal(input: FormData): Promise<ApiResult<Animal>> {
  const result = await apiFetch<{ data: Animal }>("/api/animals", {
    method: "POST",
    body: input,
  });
  return result.ok ? { ok: true, data: result.data.data } : result;
}

/** Foto eines Tieres (App\Http\Resources\AnimalPhotoResource). */
export type AnimalPhoto = {
  id: number;
  url: string;
  width: number;
  height: number;
  is_primary: boolean;
};

/** Detailansicht: Stammdaten + Fotos + Trinkbedarf (fertiger Text aus Laravel). */
export type AnimalDetail = Animal & { photos: AnimalPhoto[]; water_need: CardWaterNeed };

export async function getAnimal(id: number): Promise<AnimalDetail> {
  const result = await apiFetch<{ data: AnimalDetail }>(`/api/animals/${id}`);
  if (!result.ok) throw new Error("GET liefert keine Validierungsfehler"); // 404 → ApiError
  return result.data.data;
}

/** Stammdaten + optional neues Hauptfoto. multipart geht nur per POST → Laravel liest `_method`. */
export async function updateAnimal(id: number, input: FormData): Promise<ApiResult<Animal>> {
  input.set("_method", "PATCH");
  const result = await apiFetch<{ data: Animal }>(`/api/animals/${id}`, { method: "POST", body: input });
  return result.ok ? { ok: true, data: result.data.data } : result;
}

export async function deleteAnimal(id: number): Promise<void> {
  await apiFetch<null>(`/api/animals/${id}`, { method: "DELETE" });
}

/** Hauptfoto für die Tierakte – oder null, falls (noch) keins da ist. */
export function primaryPhoto(animal: AnimalDetail): AnimalPhoto | null {
  return animal.photos.find((photo) => photo.is_primary) ?? null;
}
