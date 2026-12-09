import type { Metadata } from "next";
import { Suspense } from "react";
import { BoxManagement } from "@/components/boxes/BoxManagement";
import { listEnclosures } from "@/lib/api/enclosures";
import { navigationItem } from "@/lib/navigation";
import { deleteEnclosureAction, refillSupplyAction } from "./actions";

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
  const enclosures = await listEnclosures({ per_page: first(per_page), page: first(page) });

  return <BoxManagement page={enclosures} refill={refillSupplyAction} remove={deleteEnclosureAction} />;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
