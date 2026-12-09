"use server";

import { redirect } from "next/navigation";
import type { AnimalFormState } from "@/components/animals/AnimalForm";
import { animalPayload, formValues } from "@/lib/animalFormData";
import { createAnimal } from "@/lib/api/animals";

/** Server Action für „Tier anlegen“: Formular → multipart → Laravel. Keine eigene Validierung. */
export async function createAnimalAction(
  _previous: AnimalFormState,
  formData: FormData,
): Promise<AnimalFormState> {
  const result = await createAnimal(animalPayload(formData));

  if (!result.ok) {
    return { errors: result.errors, values: formValues(formData) };
  }

  redirect("/animals");
}
