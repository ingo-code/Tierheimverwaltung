import type { CardHealth } from "@/lib/api/animalCards";

/**
 * Was eine Karte im Stapel anzeigen kann – passt auf AnimalCard (intern) und PublicAnimalCard.
 * Ob die Gehege-Zeile erscheint, entscheidet allein das JSON (enclosure vorhanden oder nicht).
 */
export type DeckCard = {
  id: number;
  name: string;
  breed: string;
  photo_url: string | null;
  enclosure?: { label: string } | null;
  health: CardHealth;
};

export type SwipeDirection = "left" | "right";
