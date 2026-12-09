"use server";

import { redirect } from "next/navigation";
import type { NewEnclosureFormState } from "@/components/boxes/NewEnclosureForm";
import { createEnclosure } from "@/lib/api/enclosures";

/** Neues Gehege → Laravel. Fehler stehen danach am Feld, Erfolg führt zurück zur Box-Übersicht. */
export async function createEnclosureAction(
  _previous: NewEnclosureFormState,
  formData: FormData,
): Promise<NewEnclosureFormState> {
  const result = await createEnclosure(formData);

  if (!result.ok) {
    return { errors: result.errors, values: Object.fromEntries([...formData].map(([key, value]) => [key, String(value)])) };
  }

  redirect("/boxes");
}
