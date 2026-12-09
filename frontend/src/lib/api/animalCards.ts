import { apiFetch } from "./client";
import { toCursorPage, withCursor, type CursorPage, type LaravelCursorResponse } from "./cursor";

/** Ampel der Tierkarte – Laravel liefert fertige Werte (HealthSummary). */
export type CardHealth = { status: "healthy" | "ailment"; label: string };

/** Trinkwasserbedarf als fertiger Text, z. B. „0,200–0,240 l / Tag“ oder „unbekannt“ (WaterNeed). */
export type CardWaterNeed = { label: string };

/** Entspricht App\Http\Resources\AnimalCardResource (intern, Personal). */
export type AnimalCard = {
  id: number;
  name: string;
  breed: string;
  species: "dog" | "cat";
  photo_url: string | null;
  enclosure: { code: string; area: string; label: string } | null;
  health: CardHealth & { more_count: number };
  water_need: CardWaterNeed;
};

export async function listAnimalCards(cursor?: string | null): Promise<CursorPage<AnimalCard>> {
  const result = await apiFetch<LaravelCursorResponse<AnimalCard>>(withCursor("/api/animal-cards", cursor));
  if (!result.ok) {
    throw new Error("Unerwartete Validierungsantwort beim Laden der Tierkarten");
  }
  return toCursorPage(result.data);
}
