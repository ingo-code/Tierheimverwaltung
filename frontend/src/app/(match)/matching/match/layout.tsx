import { AdopterOnly } from "@/components/auth/RoleGate";
import { stitchFontVariables } from "@/lib/stitchFonts";

/**
 * F31: Der Match-Screen hat eigene Schriften (Instrument Sans + Alata) – nur in diesem Route-Segment geladen.
 * Er füllt den ganzen Bildschirm und liegt darum in einer eigenen Gruppe ohne TopNav.
 */
export default function MatchLayout({ children }: LayoutProps<"/matching/match">) {
  return (
    <main className={`${stitchFontVariables} flex w-full flex-1 flex-col bg-match-primary font-match-body text-white antialiased`}>
      <AdopterOnly>{children}</AdopterOnly>
    </main>
  );
}
