"use server";

import { redirect } from "next/navigation";
import type { AnimalFormState } from "@/components/animals/AnimalForm";
import { animalPayload, formValues } from "@/lib/animalFormData";
import { deleteAnimal, updateAnimal } from "@/lib/api/animals";

/** Tierakte speichern: Stammdaten + optional neues Foto → Laravel. Keine eigene Validierung. */
export async function updateAnimalAction(
  id: number,
  _previous: AnimalFormState,
  formData: FormData,
): Promise<AnimalFormState> {
  const result = await updateAnimal(id, animalPayload(formData));

  if (!result.ok) {
    return { errors: result.errors, values: formValues(formData) };
  }

  redirect("/animals");
}

/** Tier löschen (Soft Delete in Laravel), danach zurück zum Slider. */
export async function deleteAnimalAction(id: number): Promise<void> {
  await deleteAnimal(id);
  redirect("/animals");
}
