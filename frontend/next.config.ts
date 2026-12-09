import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-Anzeige oben rechts – unten liegt auf dem Handy das ArcMenu
  devIndicators: { position: "top-right" },
  cacheComponents: true,
  partialPrefetching: true,
  // „Tier anlegen“ schickt das Foto über eine Server Action (Standard: 1 MB). Laravel erlaubt 10 MB.
  experimental: { serverActions: { bodySizeLimit: "11mb" } },
};

export default nextConfig;
