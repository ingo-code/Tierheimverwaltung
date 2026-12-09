"use server";

import { redirect } from "next/navigation";
import type { AnimalFormState } from "@/components/animals/AnimalForm";
import { createAnimal } from "@/lib/api/animals";

const TEXT_FIELDS = ["species", "name", "breed", "sex", "color", "birth_date", "weight_kg"] as const;

/** Server Action für „Tier anlegen“: Formular → JSON → Laravel. Keine eigene Validierung. */
export async function createAnimalAction(
  _previous: AnimalFormState,
  formData: FormData,
): Promise<AnimalFormState> {
  const values = Object.fromEntries(
    Array.from(formData.entries()).map(([key, value]) => [key, String(value)]),
  );

  const input = Object.fromEntries(
    TEXT_FIELDS.map((field) => [field, values[field] ? values[field] : null]),
  );

  const result = await createAnimal({
    ...input,
    birth_date_estimated: values.birth_date_estimated === "on",
  });

  if (!result.ok) {
    return { errors: result.errors, values };
  }

  redirect("/animals");
}
