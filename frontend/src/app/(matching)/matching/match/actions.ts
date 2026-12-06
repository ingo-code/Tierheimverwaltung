"use server";

import { redirect } from "next/navigation";
import type { MessageState } from "@/components/matching/MessageForm";
import { markMatchSeen, sendMatchMessage } from "@/lib/api/matching";

/** Match gesehen → dieselbe Seite neu: nächster Match oder (wenn keiner mehr) Tierart-Auswahl. */
export async function markSeenAction(matchId: number): Promise<void> {
  await markMatchSeen(matchId);
  redirect("/matching/match");
}

/** F30: Text → Laravel. Fehler pro Feld (422) gehen zurück ins Formular, der Text bleibt stehen. */
export async function sendMessageAction(
  matchId: number,
  _previous: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const text = String(formData.get("text") ?? "");
  const result = await sendMatchMessage(matchId, text);

  return result.ok ? { status: "sent", errors: {}, text: "" } : { status: "idle", errors: result.errors, text };
}
