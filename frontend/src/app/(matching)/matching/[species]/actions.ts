"use server";

import type { ContactState } from "@/components/matching/ContactDialog";
import type { SwipeResult } from "@/components/matching/MatchDeck";
import { formValues } from "@/lib/animalFormData";
import { ApiError } from "@/lib/api/client";
import { listCandidates, recordSwipe, registerGuest, type Decision } from "@/lib/api/matching";
import { storeToken } from "@/lib/auth/sessionToken";

export async function loadMoreCandidatesAction(species: string, cursor: string) {
  const page = await listCandidates(species, cursor);
  if (!page) {
    throw new Error(`Unbekannte Tierart: ${species}`);
  }
  return page;
}

/**
 * Like/Pass speichern. ok=false → der Stapel legt die Karte zurück und bietet „erneut versuchen“.
 * needsContact → Gast interessiert sich zum ersten Mal, erst Kontaktdaten erfragen.
 * 409 (schon entschieden) und 410 (vermittelt) zählen als ok: die Karte wird still übersprungen.
 */
export async function swipeAction(animalId: number, decision: Decision): Promise<SwipeResult> {
  try {
    const outcome = await recordSwipe(animalId, decision);
    return outcome === "needs_contact" ? { ok: false, needsContact: true } : { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false };
  }
}

/** Kontaktdaten des Gastes → Laravel; das Token merkt sich der Browser, damit nur einmal gefragt wird. */
export async function saveContactAction(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const values = formValues(formData);
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size === 0) formData.delete("photo"); // so schickt der Browser ein leeres Dateifeld

  try {
    const result = await registerGuest(formData);
    if (!result.ok) return { errors: result.errors, values };
    await storeToken("adopter", result.data);
    return { errors: {}, values };
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 429)) throw error;
    return { errors: { email: ["Gerade melden sich viele. Bitte eine Minute warten."] }, values };
  }
}
