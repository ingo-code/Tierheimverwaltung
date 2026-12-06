import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SpeciesChoice } from "@/components/matching/SpeciesChoice";
import { listSpecies, listUnseenMatches } from "@/lib/api/matching";

export const metadata: Metadata = { title: "Tierart wählen" };

/** Einstieg ins Matching (F26) – gibt es einen frisch bestätigten Match, kommt zuerst der Match-Screen (F27). */
export default function SpeciesChoicePage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-8 px-6 py-12 text-deck-ink">
      <header className="max-w-[420px] text-center">
        <h1 className="mb-2 text-[30px] leading-[1.2] font-bold tracking-[-0.02em] md:text-[40px]">
          Wen möchtest du kennenlernen?
        </h1>
        <p className="text-sm leading-normal font-medium text-deck-label">Wähle eine Tierart. Du kannst sie jederzeit wechseln.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-deck-label">Tierarten werden geladen …</p>}>
        <Choices />
      </Suspense>
    </div>
  );
}

async function Choices() {
  const [unseenMatches, species] = await Promise.all([listUnseenMatches(), listSpecies()]);
  if (unseenMatches.length > 0) redirect("/matching/match");

  return (
    <nav aria-label="Tierart wählen" className="flex w-full max-w-[360px] flex-col gap-4 md:max-w-[744px] md:flex-row md:gap-6">
      {species.map((option) => (
        <SpeciesChoice key={option.species} option={option} />
      ))}
    </nav>
  );
}
