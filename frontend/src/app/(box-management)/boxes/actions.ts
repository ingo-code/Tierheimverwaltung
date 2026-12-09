"use server";

import { refresh } from "next/cache";
import { deleteEnclosure, refillSupply, type SupplyKind } from "@/lib/api/enclosures";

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
