import { ApiError, apiFetch, type ApiActor, type ApiResult } from "./client";

/** Gemeinsame Anmeldung und Registrierung – Laravel sagt, welche Rolle das Konto hat. */
export type Session = { role: ApiActor; token: string };

export type Registration = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirmation: string;
  is_staff: boolean;
};

/** Falsche Zugangsdaten und noch nicht freigegebene Konten kommen als Feldfehler (422) zurück. */
export async function logIn(email: string, password: string): Promise<ApiResult<Session>> {
  return unwrap(await apiFetch<{ data: Session }>("/api/login", { method: "POST", body: { email, password }, as: null }));
}

/**
 * token = null: Personal-Konto, das noch auf Freigabe wartet.
 * Das Token eines Gastes geht mit, damit er seine Likes behält.
 */
export async function register(input: Registration): Promise<ApiResult<{ role: ApiActor; token: string | null }>> {
  return unwrap(await apiFetch("/api/register", { method: "POST", body: input, as: "adopter" }));
}

/** Konto mit Passwort – im Unterschied zum Gast, der nur Kontaktdaten angegeben hat. */
export async function hasAdopterAccount(): Promise<boolean> {
  try {
    const result = await apiFetch<{ data: { has_account: boolean } }>("/api/adopter/me", { as: "adopter" });
    return result.ok && result.data.data.has_account;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return false;
    throw error;
  }
}

export async function logOutAdopter(): Promise<void> {
  await apiFetch("/api/adopter/logout", { method: "POST", as: "adopter" });
}

function unwrap<T>(result: ApiResult<{ data: T }>): ApiResult<T> {
  return result.ok ? { ok: true, data: result.data.data } : result;
}
