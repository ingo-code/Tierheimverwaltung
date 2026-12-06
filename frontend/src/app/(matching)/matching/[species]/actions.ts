"use server";

import { listCandidates, recordSwipe, type Decision } from "@/lib/api/matching";

export async function loadMoreCandidatesAction(species: string, cursor: string) {
  const page = await listCandidates(species, cursor);
  if (!page) {
    throw new Error(`Unbekannte Tierart: ${species}`);
  }
  return page;
}

/**
 * Like/Pass speichern. ok=false → der Stapel legt die Karte zurück und bietet „erneut versuchen“.
 * 409 (schon entschieden) und 410 (vermittelt) zählen als ok: die Karte wird still übersprungen.
 */
export async function swipeAction(animalId: number, decision: Decision): Promise<{ ok: boolean }> {
  try {
    await recordSwipe(animalId, decision);
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false };
  }
}
