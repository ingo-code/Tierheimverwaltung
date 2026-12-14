"use client";

import { useFormStatus } from "react-dom";
import { buttonClasses } from "@/components/ui/Button";
import type { IncomingMatch } from "@/lib/api/matches";

type IncomingMatchesProps = {
  matches: IncomingMatch[];
  /** Server Action: Match freischalten. */
  confirm: (matchId: number) => Promise<void>;
};

/** Eingegangene Likes mit Button „Match freischalten“ (F23). Zeigt nur an, was Laravel liefert. */
export function IncomingMatches({ matches, confirm }: IncomingMatchesProps) {
  if (matches.length === 0) {
    return <p className="rounded-md bg-surface p-10 text-center text-body-md text-ink-muted shadow-card">Gerade gibt es keine neuen Anfragen.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {matches.map(({ id, adopter, animal }) => (
        <li key={id} className="flex flex-wrap items-center gap-4 rounded-md bg-surface p-6 shadow-card">
          {animal.photo_url && (
            // Fotos kommen bereits als WebP (max. 1200 px) aus Laravel – keine weitere Optimierung nötig
            // eslint-disable-next-line @next/next/no-img-element
            <img src={animal.photo_url} alt={animal.name} className="size-16 rounded-full object-cover" />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-title-md text-ink">
              {adopter.name} möchte {animal.name} kennenlernen
            </h2>
            <p className="truncate text-body-md text-ink-muted">{adopter.email}</p>
          </div>
          <form action={confirm.bind(null, id)}>
            <ConfirmButton label={`Match von ${adopter.name} und ${animal.name} freischalten`} />
          </form>
        </li>
      ))}
    </ul>
  );
}

function ConfirmButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} aria-label={label} className={buttonClasses()}>
      {pending ? "Wird freigeschaltet …" : "Match freischalten"}
    </button>
  );
}
