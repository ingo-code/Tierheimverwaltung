"use server";

import { refresh } from "next/cache";
import type { AssignAnimalState } from "@/components/boxes/AssignAnimalDialog";
import { deleteEnclosure, placeAnimal, refillSupply, type SupplyKind } from "@/lib/api/enclosures";

/** Personal hat Wasser/Futter aufgefüllt → Laravel speichert 100 %, Seite lädt die neuen Stände. */
export async function refillSupplyAction(enclosureId: number, kind: SupplyKind): Promise<void> {
  await refillSupply(enclosureId, kind);
  refresh();
}

/**
 * Freies Gehege löschen. Ist es inzwischen belegt (422), wird nur neu geladen –
 * die Karte zeigt dann „Belegt“ und der Lösch-Button ist gesperrt.
 */
export async function deleteEnclosureAction(enclosureId: number): Promise<void> {
  await deleteEnclosure(enclosureId);
  refresh();
}

/**
 * Tier ohne Gehege in ein freies Gehege setzen (BX-6). Alle Regeln prüft Laravel;
 * Fehler (z. B. inzwischen belegt) gehen zurück in den Dialog.
 */
export async function assignAnimalAction(enclosureId: number, _previous: AssignAnimalState, formData: FormData): Promise<AssignAnimalState> {
  const result = await placeAnimal(Number(formData.get("animal_id")), enclosureId);
  if (!result.ok) return { errors: result.errors };

  refresh();
  return { errors: {} };
}
