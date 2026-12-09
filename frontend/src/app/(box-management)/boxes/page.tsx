import type { Metadata } from "next";
import { Suspense } from "react";
import { BoxManagement } from "@/components/boxes/BoxManagement";
import { getEnclosureFormOptions, listEnclosures } from "@/lib/api/enclosures";
import { navigationItem } from "@/lib/navigation";
import { assignAnimalAction, deleteEnclosureAction, refillSupplyAction } from "./actions";

const { label } = navigationItem("boxes");

export const metadata: Metadata = { title: label };

/** Box-Verwaltung (BX-4): Seitengröße und Seite kommen aus der URL, alles andere aus Laravel. */
export default function BoxesPage({ searchParams }: PageProps<"/boxes">) {
  return (
    // Daten kommen bei jedem Aufruf frisch aus Laravel → dynamischer Teil in Suspense
    <Suspense fallback={<p className="p-8 text-sm text-file-ink-muted">Gehege werden geladen …</p>}>
      <BoxesLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function BoxesLoader({ searchParams }: Pick<PageProps<"/boxes">, "searchParams">) {
  const { per_page, page } = await searchParams;
  // parallel laden: Gehege-Seite + passende Tiere ohne Gehege je Bereich (für „+ Tier“)
  const [enclosures, options] = await Promise.all([
    listEnclosures({ per_page: first(per_page), page: first(page) }),
    getEnclosureFormOptions(),
  ]);
  const placeableAnimals = Object.fromEntries(options.areas.map((area) => [area.id, area.placeable_animals]));

  return (
    <BoxManagement
      page={enclosures}
      refill={refillSupplyAction}
      remove={deleteEnclosureAction}
      assign={assignAnimalAction}
      placeableAnimals={placeableAnimals}
    />
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
