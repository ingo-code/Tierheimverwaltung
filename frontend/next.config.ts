import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:8000";
const isDev = process.env.NODE_ENV === "development";

// 'unsafe-inline' braucht Next.js ohne Nonces; Nonces gehen nicht mit statisch vorgerenderten Seiten.
// Fotos kommen lokal direkt von Laravel (apiUrl), blob: ist die Vorschau vor dem Upload.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${apiUrl}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Wirkt nur über HTTPS; über http://localhost ignorieren Browser den Header
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Nur der Demo-Container (docker/demo) baut „standalone“; lokal bleibt `next start` nutzbar
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Dev-Anzeige oben rechts – unten liegt auf dem Handy das ArcMenu
  devIndicators: { position: "top-right" },
  cacheComponents: true,
  partialPrefetching: true,
  // Im Demo-Container ist Laravel von außen nicht erreichbar – Fotos laufen deshalb über Next.js
  async rewrites() {
    return [{ source: "/storage/:path*", destination: `${apiUrl}/storage/:path*` }];
  },
  // „Tier anlegen“ schickt das Foto über eine Server Action (Standard: 1 MB). Laravel erlaubt 10 MB.
  // proxy.ts puffert den Upload ebenfalls und braucht darum dieselbe Grenze.
  experimental: { serverActions: { bodySizeLimit: "11mb" }, proxyClientMaxBodySize: "11mb" },
};

export default nextConfig;
