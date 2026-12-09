import { stitchFontVariables } from "@/lib/stitchFonts";

/**
 * Tierakte (docs/design/Tier-Detail): eigene Schriften und Farben nur in diesem Route-Segment (wie F31),
 * eigener Kopfbereich statt TopNav – deshalb eine eigene Route-Gruppe neben (sections).
 */
export default function AnimalFileLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${stitchFontVariables} flex min-h-full w-full flex-1 flex-col bg-file-surface font-match-body text-file-ink antialiased`}>
      {children}
    </div>
  );
}
