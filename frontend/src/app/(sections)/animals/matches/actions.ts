"use server";

import { refresh } from "next/cache";
import { confirmMatch } from "@/lib/api/matches";

/**
 * Match freischalten. Hat inzwischen jemand anderes entschieden (422), wird nur neu geladen –
 * die Anfrage ist dann nicht mehr in der Liste.
 */
export async function confirmMatchAction(matchId: number): Promise<void> {
  await confirmMatch(matchId);
  refresh();
}
