import type { AnimalDetail, AnimalPhoto } from "@/lib/api/animals";

/**
 * Hauptfoto für die Tierakte – oder null, falls (noch) keins da ist.
 * Eigene Datei, weil Client Components es nutzen und der API-Client nicht in den Browser gehört.
 */
export function primaryPhoto(animal: AnimalDetail): AnimalPhoto | null {
  return animal.photos.find((photo) => photo.is_primary) ?? null;
}
