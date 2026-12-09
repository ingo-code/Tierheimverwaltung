"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { AnimalFormState } from "@/components/animals/AnimalForm";
import { animalPayload, formValues } from "@/lib/animalFormData";
import { deleteAnimal, updateAnimal } from "@/lib/api/animals";

/**
 * Tierakte speichern: Stammdaten + optional neues Foto → Laravel. Keine eigene Validierung.
 * Danach bleibt die Seite offen und lädt das Tier neu – z. B. mit dem neu berechneten Trinkbedarf.
 */
export async function updateAnimalAction(
  id: number,
  _previous: AnimalFormState,
  formData: FormData,
): Promise<AnimalFormState> {
  const result = await updateAnimal(id, animalPayload(formData));

  if (!result.ok) {
    return { errors: result.errors, values: formValues(formData) };
  }

  refresh();
  return { errors: {}, values: formValues(formData), saved: true };
}

/** Tier löschen (Soft Delete in Laravel), danach zurück zum Slider. */
export async function deleteAnimalAction(id: number): Promise<void> {
  await deleteAnimal(id);
  redirect("/animals");
}
