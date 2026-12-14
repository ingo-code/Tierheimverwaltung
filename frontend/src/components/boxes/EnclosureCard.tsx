"use client";

import Link from "next/link";
import { useState } from "react";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { ConfirmDeleteDialog } from "@/components/ui/ConfirmDeleteDialog";
import { pillClasses } from "@/components/ui/pillClasses";
import type { EnclosureCard as EnclosureCardData, PlaceableAnimal, SupplyKind } from "@/lib/api/enclosures";
import { AssignAnimalDialog, type AssignAnimal } from "./AssignAnimalDialog";
import { AddIcon, EmptyBoxIcon } from "./BoxIcons";
import { SupplyGauge } from "./SupplyGauge";

type EnclosureCardProps = {
  enclosure: EnclosureCardData;
  /** Tierakte des Tieres – nur fürs Personal, sonst ist das Tier nicht verlinkt. */
  animalHref?: string;
  /** Server Actions je Vorrat: auf 100 % setzen. */
  refill?: Record<SupplyKind, () => Promise<void>>;
  /** Server Action: freies Gehege löschen. */
  remove?: () => Promise<void>;
  /** Tier zuweisen (BX-6): passende Tiere ohne Gehege + Server Action. Nur bei freien Gehegen genutzt. */
  assignable?: { animals: PlaceableAnimal[]; assign: AssignAnimal };
};

/**
 * Gehege-Karte (box_gehege_management.html): Kopf mit Name, Größe, Status und Löschen;
 * links das Gehege als Grundriss mit Tier, rechts oben Wasser, darunter Futter.
 * Ohne Actions (Interessent:innen; Live-Vorschau beim Anlegen, neues_gehege_anlegen.html) ist sie eine reine Ansicht.
 */
export function EnclosureCard({ enclosure, animalHref, refill, remove, assignable }: EnclosureCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const canAssign = !enclosure.occupied && assignable !== undefined;
  const { animal } = enclosure;
  const animalLabel = animal ? `${animal.name} · ${animal.species_label}` : null;
  const animalClasses = "relative z-10 flex flex-col items-center gap-1 rounded-[20px]";
  const animalBadge = animal && (
    <>
      <Avatar name={animal.name} photoUrl={animal.photo_url} />
      <span className="rounded-full border border-file-outline/50 bg-white/95 px-2 py-1 font-match-display text-xs leading-4 tracking-[0.2px] text-file-ink shadow-sm">
        {animalLabel}
      </span>
    </>
  );

  return (
    <article className="flex flex-col gap-4 rounded-[24px] border border-file-outline/40 bg-white p-6 shadow-sm">
      <header className="flex items-start justify-between gap-4 border-b border-file-outline/30 pb-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h2 className="font-match-display text-base leading-[22px] font-semibold text-file-ink">{enclosure.name}</h2>
            <span className="rounded-lg bg-file-container px-2 py-1 font-stitch-mono text-xs leading-4 font-medium tabular-nums text-file-ink-muted">
              {enclosure.size_m2} m²
            </span>
          </div>
          <p className="text-sm leading-[21px] text-file-ink-muted">{animalLabel ?? "Kein Tier zugewiesen"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge occupied={enclosure.occupied} />
          {canAssign && (
            <button
              type="button"
              onClick={() => setAssigning(true)}
              disabled={assignable.animals.length === 0}
              aria-label={`Tier in ${enclosure.name} setzen`}
              title={assignable.animals.length === 0 ? "Kein passendes Tier ohne Gehege" : `Tier in ${enclosure.name} setzen`}
              className={`${pillClasses} gap-1 bg-match-primary px-2 py-1 text-xs leading-4 tracking-[0.2px] text-white hover:bg-match-primary-container disabled:pointer-events-none disabled:opacity-40`}
            >
              <AddIcon size={14} />
              Tier
            </button>
          )}
          {remove && (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            disabled={enclosure.occupied}
            aria-label={`${enclosure.name} löschen`}
            title={enclosure.occupied ? "Erst Tier umsetzen" : `${enclosure.name} löschen`}
            className={`${pillClasses} size-8 bg-file-error-container text-file-error hover:bg-file-error hover:text-white disabled:pointer-events-none disabled:opacity-40`}
          >
            <DeleteIcon size={18} />
          </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-12 items-stretch gap-4">
        <div className="relative col-span-7 flex min-h-[200px] items-center justify-center overflow-hidden rounded-[20px] border-2 border-dashed border-file-outline bg-file-container-low p-4">
          <FloorPlan />
          {animal ? (
            animalHref ? (
              <Link href={animalHref} className={`focus-ring ${animalClasses}`}>
                {animalBadge}
              </Link>
            ) : (
              <div className={animalClasses}>{animalBadge}</div>
            )
          ) : (
            <div className="relative z-10 flex flex-col items-center gap-1 text-file-ink-muted">
              <EmptyBoxIcon size={28} />
              <span className="text-xs leading-4 tracking-[0.2px]">Box verfügbar</span>
            </div>
          )}
        </div>

        <div className="col-span-5 flex flex-col justify-between gap-2">
          <SupplyGauge kind="water" level={enclosure.water} refill={refill?.water} />
          <SupplyGauge kind="food" level={enclosure.food} refill={refill?.food} />
        </div>
      </div>

      {assigning && canAssign && (
        <AssignAnimalDialog
          enclosureName={enclosure.name}
          animals={assignable.animals}
          assign={assignable.assign}
          onClose={() => setAssigning(false)}
        />
      )}

      {confirmingDelete && remove && (
        <ConfirmDeleteDialog
          title={`${enclosure.name} entfernen?`}
          text="Das Gehege wird aus der Box-Verwaltung entfernt. Zugewiesene Tiere bleiben erhalten."
          confirmLabel="Gehege löschen"
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={remove}
        />
      )}
    </article>
  );
}

function StatusBadge({ occupied }: { occupied: boolean }) {
  return occupied ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-deck-healthy-tint px-2 py-1 text-xs leading-4 tracking-[0.2px] text-deck-healthy-ink">
      <span className="size-2 shrink-0 rounded-full bg-deck-healthy" />
      Belegt
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-file-container px-2 py-1 text-xs leading-4 tracking-[0.2px] text-file-ink-muted">
      <span className="size-2 shrink-0 rounded-full bg-box-outline" />
      Frei
    </span>
  );
}

function Avatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  const classes = "size-16 rounded-full border-2 border-white shadow-md";

  if (!photoUrl) {
    return (
      <span className={`${classes} inline-flex items-center justify-center bg-file-secondary-container font-match-display text-xl text-file-on-secondary-container`}>
        {name.charAt(0)}
      </span>
    );
  }

  // Fotos kommen bereits als WebP (max. 1200 px) aus Laravel – keine weitere Optimierung nötig
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photoUrl} alt={name} className={`${classes} object-cover`} />;
}

/** Grundriss: Unterstand oben links, Tor unten, Wasser- und Futterstelle rechts. */
function FloorPlan() {
  return (
    <svg
      viewBox="0 0 280 180"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-file-outline/40"
    >
      <rect x="10" y="10" width="76" height="54" rx="8" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" />
      <line x1="115" y1="176" x2="165" y2="176" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="252" cy="48" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="242" y="120" width="20" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
