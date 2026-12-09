import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnimalFile } from "@/components/animals/AnimalFile";
import { getAnimal } from "@/lib/api/animals";
import { ApiError } from "@/lib/api/client";
import { deleteAnimalAction, updateAnimalAction } from "./actions";

export const metadata: Metadata = { title: "Tierakte" };

/** Tierakte eines Tieres – Einstieg über den Gesundheitsstatus auf der Karte im Tierslider. */
export default function AnimalFilePage({ params }: PageProps<"/animals/[id]">) {
  return (
    // Daten kommen bei jedem Aufruf frisch aus Laravel → dynamischer Teil in Suspense
    <Suspense fallback={<p className="p-8 text-sm text-file-ink-muted">Tierakte wird geladen …</p>}>
      <AnimalFileLoader params={params} />
    </Suspense>
  );
}

async function AnimalFileLoader({ params }: Pick<PageProps<"/animals/[id]">, "params">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const animal = await getAnimal(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound(); // gelöscht oder nie vorhanden
    throw error;
  });

  return (
    <AnimalFile
      animal={animal}
      save={updateAnimalAction.bind(null, animal.id)}
      remove={deleteAnimalAction.bind(null, animal.id)}
    />
  );
}
