import { redirect } from "next/navigation";
import { cache } from "react";
import { hasAdopterAccount } from "@/lib/api/account";
import { isStaffTokenValid } from "@/lib/api/staffAuth";
import type { ApiActor } from "@/lib/api/client";
import { readToken } from "./sessionToken";

/**
 * Wer schaut gerade zu? Angemeldetes Personal oder – ohne gültige Anmeldung – Interessent:in (auch als Gast).
 * Steuert nur die Darstellung; was erlaubt ist, prüft Laravel bei jeder Anfrage selbst.
 * `cache`: pro Seitenaufruf höchstens eine Rückfrage an Laravel.
 */
export const getViewerRole = cache(async (): Promise<ApiActor> => {
  if (!(await readToken("staff"))) return "adopter";
  return (await isStaffTokenValid()) ? "staff" : "adopter";
});

/** Mit welchem Konto ist jemand angemeldet? null = nicht angemeldet, auch Gäste mit Kontaktdaten. */
export const getAccountRole = cache(async (): Promise<ApiActor | null> => {
  if ((await getViewerRole()) === "staff") return "staff";
  if (!(await readToken("adopter"))) return null;
  return (await hasAdopterAccount()) ? "adopter" : null;
});

/** Seite nur für eine Rolle: die andere wird weitergeleitet. */
export async function requireRole(role: ApiActor, otherwise: string): Promise<void> {
  if ((await getViewerRole()) !== role) redirect(otherwise);
}
