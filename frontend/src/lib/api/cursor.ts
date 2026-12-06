/** Laravel-Antwort von cursorPaginate() über eine Resource-Collection. */
export type LaravelCursorResponse<T> = {
  data: T[];
  meta: { next_cursor: string | null };
};

/** Eine Seite Daten + Merker für die nächste Seite (null = keine weitere). */
export type CursorPage<T> = { data: T[]; nextCursor: string | null };

export function toCursorPage<T>(response: LaravelCursorResponse<T>): CursorPage<T> {
  return { data: response.data, nextCursor: response.meta.next_cursor };
}

/** Hängt den Cursor an, wenn es einen gibt. */
export function withCursor(path: string, cursor?: string | null): string {
  if (!cursor) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}cursor=${encodeURIComponent(cursor)}`;
}
