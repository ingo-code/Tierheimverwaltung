import type { CardHealth } from "./animalCards";
import { ApiError, apiFetch } from "./client";
import { toCursorPage, withCursor, type CursorPage, type LaravelCursorResponse } from "./cursor";

/** Entspricht App\Http\Resources\PublicAnimalCardResource (öffentlich: kein Gehege, keine Diagnose). */
export type PublicAnimalCard = {
  id: number;
  name: string;
  breed: string;
  species: "dog" | "cat";
  photo_url: string | null;
  health: CardHealth;
};

export type Decision = "like" | "pass";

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
