"use server";

import { listAnimalCards } from "@/lib/api/animalCards";

/** Nächste Seite für den internen Tierslider – der Browser kennt die API nicht, darum über den Next-Server. */
export async function loadMoreAnimalCardsAction(cursor: string) {
  return listAnimalCards(cursor);
}
