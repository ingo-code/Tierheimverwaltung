"use client";

import { DataLoadError } from "@/components/ui/DataLoadError";

/** Fehlergrenze der Box-Verwaltung (API nicht erreichbar oder ungültige Seitenangabe). */
export default function BoxesError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-8">
      <DataLoadError error={error} retry={reset} message="Gehege konnten nicht geladen werden." />
    </div>
  );
}
