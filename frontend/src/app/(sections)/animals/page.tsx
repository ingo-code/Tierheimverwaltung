import type { Metadata } from "next";
import { Suspense } from "react";
import { CardDeck } from "@/components/slider/CardDeck";
import { ButtonLink } from "@/components/ui/Button";
import { listAnimalCards } from "@/lib/api/animalCards";
import { navigationItem } from "@/lib/navigation";
import { loadMoreAnimalCardsAction } from "./actions";

const { label } = navigationItem("animals");

export const metadata: Metadata = { title: label };

/** Interner Tierslider (TS-F1): Personal blättert durch alle Tiere im Bestand. */
export default function AnimalsPage() {
  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">{label}</h1>
        <ButtonLink href="/animals/new">Tier anlegen</ButtonLink>
      </header>
      {/* Daten kommen bei jedem Aufruf frisch aus Laravel → dynamischer Teil in Suspense */}
      <Suspense fallback={<p className="text-body-md text-ink-muted">Tiere werden geladen …</p>}>
        <AnimalDeck />
      </Suspense>
    </>
  );
}

async function AnimalDeck() {
  const firstPage = await listAnimalCards();

  return (
    <CardDeck
      mode="browse"
      initialCards={firstPage.data}
      initialCursor={firstPage.nextCursor}
      loadMore={loadMoreAnimalCardsAction}
    />
  );
}
