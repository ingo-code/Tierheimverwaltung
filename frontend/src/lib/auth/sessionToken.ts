import { cookies } from "next/headers";
import type { ApiActor } from "@/lib/api/client";

/**
 * Laravel-Tokens der Besucher:in, je Rolle in einem httpOnly-Cookie: JavaScript im Browser kommt nicht heran.
 * Ob ein Token noch gilt, entscheidet allein Laravel.
 */
const HOUR = 60 * 60;

const COOKIES: Record<ApiActor, { name: string; maxAge: number }> = {
  staff: { name: "staff_token", maxAge: 12 * HOUR },
  // Gäste haben kein Passwort – ohne Cookie finden sie ihre Matches nicht wieder, darum lange gültig
  adopter: { name: "adopter_token", maxAge: 90 * 24 * HOUR },
};

export async function readToken(role: ApiActor): Promise<string | undefined> {
  return (await cookies()).get(COOKIES[role].name)?.value;
}

export async function storeToken(role: ApiActor, token: string): Promise<void> {
  const { name, maxAge } = COOKIES[role];
  (await cookies()).set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  });
}

export async function clearToken(role: ApiActor): Promise<void> {
  (await cookies()).delete(COOKIES[role].name);
}
