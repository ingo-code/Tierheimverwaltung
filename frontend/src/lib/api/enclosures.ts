import { apiFetch, type ApiActor, type ApiResult } from "./client";

/** Wasser oder Futter (App\Domain\Housing\SupplyKind). */
export type SupplyKind = "water" | "food";

/** Füllstand – fertig berechnet in Laravel, inkl. „niedrig“ (≤ 25 %). */
export type SupplyLevel = { percent: number; is_low: boolean };

/** Entspricht App\Http\Resources\EnclosureOverviewResource (Laravel). */
export type EnclosureCard = {
  id: number;
  code: string;
  name: string;
  area_id: number;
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
 * Ansehen dürfen beide Rollen.
 */
export async function listEnclosures(query: { per_page?: string; page?: string }, as: ApiActor): Promise<EnclosurePage> {
  const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])));
  const suffix = params.size > 0 ? `?${params}` : "";

  const result = await apiFetch<EnclosurePage>(`/api/enclosures${suffix}`, { as });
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

/** Tier ohne Gehege, das in einen Bereich darf (für „Tier zuweisen“). */
export type PlaceableAnimal = NonNullable<EnclosureCard["animal"]>;

/** Auswahl für „Neues Gehege anlegen“ – Regeln und Grenzen kommen aus Laravel. */
export type EnclosureFormOptions = {
  areas: { id: number; name: string; placeable_animals: PlaceableAnimal[] }[];
  size: { min: number; max: number };
  /** Ab diesem Wert (≤) gilt ein Vorrat als niedrig – für die Live-Vorschau. */
  low_threshold: number;
};

export async function getEnclosureFormOptions(): Promise<EnclosureFormOptions> {
  const result = await apiFetch<{ data: EnclosureFormOptions }>("/api/enclosures/form-options");
  if (!result.ok) throw new Error("GET liefert keine Validierungsfehler");
  return result.data.data;
}

/** Neues Gehege anlegen – rohe Formulareingaben, geprüft wird ausschließlich in Laravel. */
export async function createEnclosure(input: FormData): Promise<ApiResult<EnclosureCard>> {
  const result = await apiFetch<{ data: EnclosureCard }>("/api/enclosures", { method: "POST", body: input });
  return result.ok ? { ok: true, data: result.data.data } : result;
}

/** Tier ohne Gehege in ein freies Gehege setzen – nutzt den Placement-Endpunkt (TS-S2) mit allen Regeln. */
export async function placeAnimal(animalId: number, enclosureId: number): Promise<ApiResult<null>> {
  const result = await apiFetch(`/api/animals/${animalId}/placements`, {
    method: "POST",
    body: { enclosure_id: enclosureId, reason: "Auf der Box-Seite zugewiesen" },
  });
  return result.ok ? { ok: true, data: null } : result;
}
