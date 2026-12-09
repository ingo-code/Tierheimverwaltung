import type { CardHealth, CardWaterNeed } from "./animalCards";
import { ApiError, apiFetch, type ApiResult } from "./client";
import { toCursorPage, withCursor, type CursorPage, type LaravelCursorResponse } from "./cursor";

/** Entspricht App\Http\Resources\PublicAnimalCardResource (öffentlich: kein Gehege, keine Diagnose). */
export type PublicAnimalCard = {
  id: number;
  name: string;
  breed: string;
  species: "dog" | "cat";
  photo_url: string | null;
  health: CardHealth;
  water_need: CardWaterNeed;
};

export type Decision = "like" | "pass";

/** Tierart-Auswahl (F26): Anzahl der Tiere, die die Person noch nicht gesehen hat. */
export type SpeciesOption = { species: "dog" | "cat"; label: string; open_count: number };

/** Entspricht App\Http\Resources\ConfirmedMatchResource (Match-Screen, F27/F29). */
export type ConfirmedMatch = {
  id: number;
  headline_name: string;
  adopter_photo_url: string;
  animal: {
    name: string;
    breed: string;
    photo_url: string | null;
    enclosure_label: string | null;
    health: CardHealth;
  };
};

export async function listSpecies(): Promise<SpeciesOption[]> {
  const result = await apiFetch<{ data: SpeciesOption[] }>("/api/matching/species", { as: "adopter" });
  if (!result.ok) throw new Error("Unerwartete Validierungsantwort bei den Tierarten");
  return result.data.data;
}

export async function listUnseenMatches(): Promise<ConfirmedMatch[]> {
  const result = await apiFetch<{ data: ConfirmedMatch[] }>("/api/matching/matches/unseen", { as: "adopter" });
  if (!result.ok) throw new Error("Unerwartete Validierungsantwort bei den Matches");
  return result.data.data;
}

export async function markMatchSeen(matchId: number): Promise<void> {
  await apiFetch(`/api/matching/matches/${matchId}/seen`, { method: "POST", as: "adopter" });
}

/** F30: Nachricht ans Tierheim – Fehler pro Feld (422) kommen als ok=false zurück. */
export async function sendMatchMessage(matchId: number, text: string): Promise<ApiResult<null>> {
  return apiFetch<null>(`/api/matching/matches/${matchId}/message`, {
    method: "POST",
    body: { text },
    as: "adopter",
  });
}

/** recorded = gespeichert; skipped = schon entschieden (409) oder Tier vermittelt (410). */
export type SwipeOutcome = "recorded" | "skipped";

/** null, wenn Laravel die Tierart ablehnt (422) – die Seite zeigt dann 404. */
export async function listCandidates(
  species: string,
  cursor?: string | null,
): Promise<CursorPage<PublicAnimalCard> | null> {
  const path = withCursor(`/api/matching/candidates?species=${encodeURIComponent(species)}`, cursor);
  const result = await apiFetch<LaravelCursorResponse<PublicAnimalCard>>(path, { as: "adopter" });
  return result.ok ? toCursorPage(result.data) : null;
}

const SKIPPED_STATUSES = [409, 410];

export async function recordSwipe(animalId: number, decision: Decision): Promise<SwipeOutcome> {
  try {
    const result = await apiFetch("/api/matching/swipes", {
      method: "POST",
      body: { animal_id: animalId, decision },
      as: "adopter",
    });
    if (!result.ok) {
      throw new Error("Swipe wurde von Laravel abgelehnt");
    }
    return "recorded";
  } catch (error) {
    if (error instanceof ApiError && SKIPPED_STATUSES.includes(error.status)) {
      return "skipped";
    }
    throw error;
  }
}
