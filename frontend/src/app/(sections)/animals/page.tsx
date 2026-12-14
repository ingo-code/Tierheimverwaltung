import type { Metadata } from "next";
import { Suspense } from "react";
import { StaffOnly } from "@/components/auth/RoleGate";
import { CardDeck } from "@/components/slider/CardDeck";
import { ButtonLink } from "@/components/ui/Button";
import { listAnimalCards } from "@/lib/api/animalCards";
import { navigationItem } from "@/lib/navigation";
import { loadMoreAnimalCardsAction } from "./actions";

const { label } = navigationItem("animals");

export const metadata: Metadata = { title: label };

/** Interner Tierslider (TS-F1): Personal blättert durch alle Tiere im Bestand. Interessent:innen kommen direkt ins Matching. */
export default function AnimalsPage() {
  return (
    <StaffOnly otherwise="/matching">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">{label}</h1>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/humans/accounts" variant="ghost">
            Personal freigeben
          </ButtonLink>
          <ButtonLink href="/animals/matches" variant="ghost">
            Match freischalten
          </ButtonLink>
          <ButtonLink href="/animals/new">Tier anlegen</ButtonLink>
        </div>
      </header>
      {/* Daten kommen bei jedem Aufruf frisch aus Laravel → dynamischer Teil in Suspense */}
      {/* Handy: Bühne randlos (gegen px-5 des Layouts), damit die Karte so breit wie möglich bleibt (F25) */}
      <div className="-mx-5 lg:mx-0">
        <Suspense fallback={<p className="px-5 text-body-md text-ink-muted lg:px-0">Tiere werden geladen …</p>}>
          <AnimalDeck />
        </Suspense>
      </div>
    </StaffOnly>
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
