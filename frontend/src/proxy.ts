import { NextResponse, type NextRequest } from "next/server";
import { createRateLimiter } from "@/lib/rateLimit";

/**
 * Schutz gegen Massenanfragen, pro Besucher:in. Laravel sieht alle Anfragen vom Next-Server kommen
 * und kann Besucher:innen darum nicht unterscheiden – das geht nur hier.
 */
const MINUTE = 60_000;
export const MAX_REQUESTS = 300;
export const MAX_WRITES = 60;

const allowsRequest = createRateLimiter(MAX_REQUESTS, MINUTE);
const allowsWrite = createRateLimiter(MAX_WRITES, MINUTE);

/** IPv6-Anschlüsse bekommen ein ganzes /64-Netz – gezählt wird darum das Netz, nicht die Adresse. */
function clientKey(ip: string): string {
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}

export function proxy(request: NextRequest) {
  // X-Real-IP setzt der Reverse-Proxy. Ohne ihn (lokal) gibt es nichts zu begrenzen.
  const ip = request.headers.get("x-real-ip");
  if (!ip) return NextResponse.next();

  const key = clientKey(ip);
  const isRead = request.method === "GET" || request.method === "HEAD";
  if (allowsRequest(key) && (isRead || allowsWrite(key))) return NextResponse.next();

  return new NextResponse("Zu viele Anfragen. Bitte kurz warten.", {
    status: 429,
    headers: { "Retry-After": "60", "Content-Type": "text/plain; charset=utf-8" },
  });
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
