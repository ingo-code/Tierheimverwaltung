import { apiFetch, type ApiResult } from "./client";

/** Eingegangener Like aus Sicht des Personals – entspricht App\Http\Resources\MatchResource (Laravel). */
export type IncomingMatch = {
  id: number;
  adopter: { id: number; name: string; email: string };
  animal: { id: number; name: string; photo_url: string | null };
};

/** Likes, über die das Personal noch nicht entschieden hat. */
export async function listNewMatches(): Promise<IncomingMatch[]> {
  const result = await apiFetch<{ data: IncomingMatch[] }>("/api/matches?status=new");
  if (!result.ok) throw new Error("Unerwartete Validierungsantwort bei den Matches");
  return result.data.data;
}

/** Like bestätigen → die Person sieht beim nächsten Besuch den Match-Screen. Schon entschieden → 422. */
export async function confirmMatch(matchId: number): Promise<ApiResult<unknown>> {
  return apiFetch(`/api/matches/${matchId}`, { method: "PATCH", body: { status: "confirmed" } });
}
