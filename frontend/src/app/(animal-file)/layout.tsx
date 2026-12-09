import { TopNav } from "@/components/ui/TopNav";
import { stitchFontVariables } from "@/lib/stitchFonts";

/**
 * Tierakte (docs/design/Tier-Detail): eigene Schriften und Farben nur in diesem Route-Segment (wie F31).
 * Oben die gemeinsame TopNav, darunter der Aktenkopf (Zurück / Speichern) aus AnimalFile.
 * Unten Platz für die feste Bereichsleiste auf dem Handy (wie im Layout von (sections)).
 */
export default function AnimalFileLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col bg-file-surface pb-28 lg:pb-0">
      <TopNav />
      <div className={`${stitchFontVariables} mt-4 flex w-full flex-1 flex-col font-match-body text-file-ink antialiased`}>
        {children}
      </div>
    </div>
  );
}
