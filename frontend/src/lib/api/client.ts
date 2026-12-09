/**
 * Einziger Zugang zur Laravel-API – nur serverseitig verwenden
 * (Server Components, Server Actions). API_URL ist bewusst ohne
 * NEXT_PUBLIC_-Präfix und gelangt so nie in den Browser.
 * Tokens ebenso – bis es Login-Oberflächen gibt (Design fehlt), kommen sie aus der Umgebung:
 *   API_TOKEN          Personal         (`php artisan staff:token <email>`)
 *   ADOPTER_API_TOKEN  Interessent:in   (`php artisan adopter:token <email>`)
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
  as?: ApiActor;
};

const TOKEN_ENV: Record<ApiActor, string> = {
  staff: "API_TOKEN",
  adopter: "ADOPTER_API_TOKEN",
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

export async function apiFetch<T>(
  path: string,
  { method = "GET", body, as = "staff" }: ApiRequest = {},
): Promise<ApiResult<T>> {
  const headers = new Headers({ Accept: "application/json" });
  const token = process.env[TOKEN_ENV[as]];
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  // FormData (z. B. mit Foto) geht als multipart – den Content-Type samt boundary setzt fetch selbst
  const isMultipart = body instanceof FormData;
  if (body !== undefined && !isMultipart) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl()}${path}`, {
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
