import { readToken } from "@/lib/auth/sessionToken";

/**
 * Einziger Zugang zur Laravel-API – nur serverseitig verwenden
 * (Server Components, Server Actions). API_URL ist bewusst ohne
 * NEXT_PUBLIC_-Präfix und gelangt so nie in den Browser.
 * Tokens ebenso, sie liegen in httpOnly-Cookies:
 *   Personal         nach der Anmeldung
 *   Interessent:in   sobald jemand beim ersten Interesse Kontaktdaten angibt; Gäste fragen ohne Token an
 */

export type FieldErrors = Record<string, string[]>;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: FieldErrors };

/** Als wer fragt der Next-Server bei Laravel an? */
export type ApiActor = "staff" | "adopter";

type ApiRequest = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** null = ohne Token (Anmeldung) */
  as?: ApiActor | null;
};

/** Unerwartete Antwort (z. B. 500, 404) – wird von error.tsx bzw. dem Aufrufer behandelt. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function baseUrl(): string {
  return process.env.API_URL ?? "http://localhost:8000";
}

/**
 * IDs kommen teils aus Server Actions und damit ungeprüft aus dem Browser. Löst sich der Pfad anders auf
 * als geschrieben (z. B. durch „..“), würde unser Token an eine andere Route gehen.
 */
function apiUrl(path: string): string {
  const url = `${baseUrl()}${path}`;
  const { pathname, hash } = new URL(url);
  if (!path.startsWith("/api/") || hash !== "" || path.split(/[?#]/)[0] !== pathname) {
    throw new Error("Ungültiger API-Pfad");
  }
  return url;
}

export async function apiFetch<T>(
  path: string,
  { method = "GET", body, as = "staff" }: ApiRequest = {},
): Promise<ApiResult<T>> {
  const url = apiUrl(path);
  const headers = new Headers({ Accept: "application/json" });
  const token = as && (await readToken(as));
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  // FormData (z. B. mit Foto) geht als multipart – den Content-Type samt boundary setzt fetch selbst
  const isMultipart = body instanceof FormData;
  if (body !== undefined && !isMultipart) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : isMultipart ? body : JSON.stringify(body),
    cache: "no-store",
  });

  if (response.status === 422) {
    const payload = (await response.json()) as { errors?: FieldErrors };
    return { ok: false, errors: payload.errors ?? {} };
  }

  if (!response.ok) {
    throw new ApiError(response.status, `API ${method} ${path} antwortete mit ${response.status}`);
  }

  // 202/204 (z. B. „Nachricht angenommen“) kommen ohne Inhalt
  const text = await response.text();
  return { ok: true, data: (text ? JSON.parse(text) : null) as T };
}
