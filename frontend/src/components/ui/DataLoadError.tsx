"use client";

import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/Button";

/** Gemeinsamer Inhalt der Fehlergrenzen (error.tsx), z. B. wenn die Laravel-API nicht erreichbar ist. */
export function DataLoadError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 rounded-md bg-surface p-10 text-center shadow-card">
      <p className="text-body-md text-ink">Tierdaten konnten nicht geladen werden.</p>
      <button type="button" onClick={() => retry()} className={buttonClasses("ghost")}>
        Erneut versuchen
      </button>
    </section>
  );
}
