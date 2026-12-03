import type { Metadata } from "next";
import { Suspense } from "react";
import { AnimalTable } from "@/components/animals/AnimalTable";
import { ButtonLink } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { listAnimals } from "@/lib/api/animals";
import { navigationItem } from "@/lib/navigation";

const { label, href } = navigationItem("animals");

export const metadata: Metadata = { title: label };

/** Bestandsliste (Übergang bis zum Tierslider, TS-F1). */
export default function AnimalsPage({ searchParams }: PageProps<"/animals">) {
  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">{label}</h1>
        <ButtonLink href="/animals/new">Tier anlegen</ButtonLink>
      </header>
      {/* Daten kommen bei jedem Aufruf frisch aus Laravel → dynamischer Teil in Suspense */}
      <Suspense fallback={<p className="text-body-md text-ink-muted">Tiere werden geladen …</p>}>
        <AnimalList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AnimalList({ searchParams }: Pick<PageProps<"/animals">, "searchParams">) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const { data, meta } = await listAnimals(currentPage);

  return (
    <div className="flex flex-col gap-6">
      <AnimalTable animals={data} />
      <Pagination currentPage={meta.current_page} lastPage={meta.last_page} basePath={href} />
    </div>
  );
}
