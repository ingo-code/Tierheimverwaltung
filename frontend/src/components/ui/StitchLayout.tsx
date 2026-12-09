import type { ReactNode } from "react";
import { TopNav } from "./TopNav";
import { stitchFontVariables } from "@/lib/stitchFonts";

/**
 * Rahmen der Seiten nach Stitch-Designs (Tierakte, Box-Verwaltung): eigene Schriften und Flächenfarbe
 * nur in diesem Route-Segment (F31). Oben die gemeinsame TopNav, unten Platz für die feste
 * Bereichsleiste auf dem Handy (wie im Layout von (sections)).
 */
export function StitchLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col bg-file-surface pb-28 lg:pb-0">
      <TopNav />
      <div className={`${stitchFontVariables} mt-4 flex w-full flex-1 flex-col font-match-body text-file-ink antialiased`}>
        {children}
      </div>
    </div>
  );
}
