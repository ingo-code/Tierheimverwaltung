import { AdopterOnly } from "@/components/auth/RoleGate";
import { TopNav } from "@/components/ui/TopNav";

/**
 * Öffentlicher Bereich für Interessent:innen, Hintergrund wie code.html. Oben die gemeinsame TopNav,
 * unten Platz für die feste Bereichsleiste auf dem Handy (wie im Layout von (sections)).
 */
export default function MatchingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex w-full flex-1 flex-col bg-deck-stage pb-28 lg:pb-0">
      <TopNav />
      <main className="flex w-full flex-1 flex-col items-center justify-center">
        <AdopterOnly>{children}</AdopterOnly>
      </main>
    </div>
  );
}
