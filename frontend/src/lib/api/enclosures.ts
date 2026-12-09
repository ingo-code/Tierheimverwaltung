import { apiFetch, type ApiResult } from "./client";

/** Wasser oder Futter (App\Domain\Housing\SupplyKind). */
export type SupplyKind = "water" | "food";

/** Füllstand – fertig berechnet in Laravel, inkl. „niedrig“ (≤ 25 %). */
export type SupplyLevel = { percent: number; is_low: boolean };

/** Entspricht App\Http\Resources\EnclosureOverviewResource (Laravel). */
export type EnclosureCard = {
  id: number;
  code: string;
  name: string;
  area: string;
  size_m2: number;
  occupied: boolean;
  animal: { id: number; name: string; species_label: string; photo_url: string | null } | null;
  water: SupplyLevel;
  food: SupplyLevel;
};

export type EnclosurePage = {
  data: EnclosureCard[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    /** Über alle Gehege, nicht nur diese Seite. */
    summary: { occupied: number; free: number };
    /** Erlaubte Seitengrößen für den Umschalter (2/4/6/8) – Regel liegt in Laravel. */
    page_sizes: number[];
  };
};

/**
 * Eine Seite der Box-Übersicht. Seitengröße/Seite gehen roh an Laravel –
 * geprüft (2/4/6/8, Standard 6) wird dort, ungültige Werte führen zur Fehlerseite.
 */
export async function listEnclosures(query: { per_page?: string; page?: string } = {}): Promise<EnclosurePage> {
  const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])));
  const suffix = params.size > 0 ? `?${params}` : "";

  const result = await apiFetch<EnclosurePage>(`/api/enclosures${suffix}`);
  if (!result.ok) throw new Error("Ungültige Seitenangabe für die Box-Übersicht");
  return result.data;
}

/** Personal hat aufgefüllt → Laravel setzt den Vorrat auf 100 %. */
export async function refillSupply(enclosureId: number, kind: SupplyKind): Promise<void> {
  await apiFetch(`/api/enclosures/${enclosureId}/refills`, { method: "POST", body: { kind } });
}

/** Freies Gehege löschen. Belegt → 422 mit Meldung unter `enclosure`. */
export async function deleteEnclosure(enclosureId: number): Promise<ApiResult<null>> {
  return apiFetch<null>(`/api/enclosures/${enclosureId}`, { method: "DELETE" });
}
