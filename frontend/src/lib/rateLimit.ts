/**
 * Zählt Anfragen pro Schlüssel in festen Zeitfenstern (im Speicher dieses Prozesses).
 * Das reicht, solange Next.js als ein einzelner Prozess läuft.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  let windowStart = 0;
  const hits = new Map<string, number>();

  return function isAllowed(key: string, now = Date.now()): boolean {
    if (now - windowStart >= windowMs) {
      windowStart = now;
      hits.clear(); // hält den Speicher klein, auch bei vielen verschiedenen Adressen
    }
    const count = (hits.get(key) ?? 0) + 1;
    hits.set(key, count);
    return count <= limit;
  };
}
