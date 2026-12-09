"use server";

import { redirect } from "next/navigation";
import type { AnimalFormState } from "@/components/animals/AnimalForm";
import { createAnimal } from "@/lib/api/animals";

const TEXT_FIELDS = ["species", "name", "breed", "sex", "color", "birth_date", "weight_kg"] as const;

/**
 * Server Action für „Tier anlegen“: Formular → multipart → Laravel. Keine eigene Validierung.
 * Leere Texte gehen als "" – Laravel macht daraus null (ConvertEmptyStringsToNull).
 */
export async function createAnimalAction(
  _previous: AnimalFormState,
  formData: FormData,
): Promise<AnimalFormState> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value; // Dateien lassen sich nicht wieder vorbelegen
  }

  const input = new FormData();
  for (const field of TEXT_FIELDS) {
    if (field in values) input.set(field, values[field]);
  }
  input.set("birth_date_estimated", values.birth_date_estimated === "on" ? "1" : "0");

  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    input.set("photo", photo);
  }

  const result = await createAnimal(input);

  if (!result.ok) {
    return { errors: result.errors, values };
  }

  redirect("/animals");
}
