/**
 * Einziger Zugang zur Laravel-API – nur serverseitig verwenden
 * (Server Components, Server Actions). API_URL ist bewusst ohne
 * NEXT_PUBLIC_-Präfix und gelangt so nie in den Browser.
 * API_TOKEN (Personal-Token aus `php artisan staff:token`) ebenso.
 */

export type FieldErrors = Record<string, string[]>;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: FieldErrors };

type ApiRequest = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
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
  { method = "GET", body }: ApiRequest = {},
): Promise<ApiResult<T>> {
  const headers = new Headers({ Accept: "application/json" });
  const token = process.env.API_TOKEN;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (response.status === 422) {
    const payload = (await response.json()) as { errors?: FieldErrors };
    return { ok: false, errors: payload.errors ?? {} };
  }

  if (!response.ok) {
    throw new ApiError(response.status, `API ${method} ${path} antwortete mit ${response.status}`);
  }

  return { ok: true, data: (await response.json()) as T };
}
