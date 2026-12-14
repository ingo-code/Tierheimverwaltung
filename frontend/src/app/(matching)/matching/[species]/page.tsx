import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MatchDeck } from "@/components/matching/MatchDeck";
import { listCandidates } from "@/lib/api/matching";
import { loadMoreCandidatesAction, saveContactAction, swipeAction } from "./actions";

export const metadata: Metadata = { title: "Tiere entdecken" };

/** Öffentlicher Slider (TS-F1): Interessent:innen entscheiden pro Tier – ← passt nicht, → interessiert. */
export default function MatchingPage({ params }: PageProps<"/matching/[species]">) {
  return (
    <>
      <h1 className="sr-only">Tiere entdecken</h1>
      <Suspense fallback={<p className="text-sm text-deck-label">Tiere werden geladen …</p>}>
        <CandidateDeck params={params} />
      </Suspense>
    </>
  );
}

async function CandidateDeck({ params }: Pick<PageProps<"/matching/[species]">, "params">) {
  const { species } = await params;
  // Welche Tierarten es gibt, weiß nur Laravel – bei unbekannter Art (422) gibt es die Seite nicht
  const firstPage = await listCandidates(species);
  if (!firstPage) notFound();

  return (
    <MatchDeck
      initialCards={firstPage.data}
      initialCursor={firstPage.nextCursor}
      loadMore={loadMoreCandidatesAction.bind(null, species)}
      swipe={swipeAction}
      saveContact={saveContactAction}
    />
  );
}
