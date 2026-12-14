import Link from "next/link";
import { pillClasses } from "@/components/ui/pillClasses";
import type { EnclosureCard as EnclosureCardData, EnclosurePage, PlaceableAnimal, SupplyKind } from "@/lib/api/enclosures";
import type { AssignAnimalState } from "./AssignAnimalDialog";
import { AddIcon, ChevronLeftIcon, ChevronRightIcon, FenceIcon } from "./BoxIcons";
import { EnclosureCard } from "./EnclosureCard";

/** Alles, womit das Personal die Gehege verwaltet. */
type BoxManagementActions = {
  /** Server Action: Vorrat eines Geheges auffüllen. */
  refill: (enclosureId: number, kind: SupplyKind) => Promise<void>;
  /** Server Action: freies Gehege löschen. */
  remove: (enclosureId: number) => Promise<void>;
  /** Server Action: Tier ohne Gehege in ein freies Gehege setzen (BX-6). */
  assign: (enclosureId: number, state: AssignAnimalState, formData: FormData) => Promise<AssignAnimalState>;
  /** Passende Tiere ohne Gehege je Bereich (area_id) – aus Laravel (form-options). */
  placeableAnimals: Record<number, PlaceableAnimal[]>;
};

type BoxManagementProps = {
  page: EnclosurePage;
  /** Nur fürs Personal. Fehlt es (Interessent:innen), ist die Seite eine reine Ansicht. */
  manage?: BoxManagementActions;
};

/** Link auf die Box-Seite – Seitengröße und Seite stehen in der URL. */
function boxesHref(perPage: number, page?: number): string {
  return `/boxes?per_page=${perPage}${page ? `&page=${page}` : ""}`;
}

/** Box- & Gehege-Management (docs/design/Gehäge/box_gehege_management.html). Zeigt nur an, was Laravel liefert. */
export function BoxManagement({ page, manage }: BoxManagementProps) {
  const { meta } = page;

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-file-outline/50 bg-white px-5 py-4 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-match-primary text-white">
              <FenceIcon size={20} />
            </span>
            <div className="flex flex-col">
              <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Tierheim &amp; Gehege</span>
              <h1 className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">
                Box- &amp; Gehege-Management
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <PageSizeSwitch sizes={meta.page_sizes} current={meta.per_page} />
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-deck-healthy-tint px-4 py-1 text-xs leading-4 tracking-[0.2px] tabular-nums text-deck-healthy-ink">
                {meta.summary.occupied} Belegt
              </span>
              <span className="rounded-full bg-file-container px-4 py-1 text-xs leading-4 tracking-[0.2px] tabular-nums text-file-ink-muted">
                {meta.summary.free} Frei
              </span>
            </div>
            {manage && (
              <Link
                href="/boxes/new"
                className={`${pillClasses} gap-2 bg-match-primary px-6 py-2 text-white shadow-sm hover:bg-match-primary-container`}
              >
                <AddIcon size={18} />
                <span className="text-sm leading-[18px] tracking-[0.1px]">Neues Gehege anlegen</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 px-5 py-8 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-2">
          {page.data.map((enclosure) => (
            <EnclosureCard key={enclosure.id} enclosure={enclosure} {...(manage && cardActions(manage, enclosure))} />
          ))}
        </div>
        <Pager current={meta.current_page} last={meta.last_page} perPage={meta.per_page} />
      </main>
    </div>
  );
}

/** Server Actions fest an ein Gehege gebunden. */
function cardActions({ refill, remove, assign, placeableAnimals }: BoxManagementActions, { id, area_id, animal }: EnclosureCardData) {
  return {
    animalHref: animal ? `/animals/${animal.id}` : undefined,
    refill: { water: refill.bind(null, id, "water"), food: refill.bind(null, id, "food") },
    remove: remove.bind(null, id),
    assignable: { animals: placeableAnimals[area_id] ?? [], assign: assign.bind(null, id) },
  };
}

function PageSizeSwitch({ sizes, current }: { sizes: number[]; current: number }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-file-outline/40 bg-file-container-low px-4 py-1">
      <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Angezeigte Gehege:</span>
      <div role="group" aria-label="Anzahl angezeigter Gehege" className="flex items-center gap-1">
        {sizes.map((size) => (
          <Link
            key={size}
            href={boxesHref(size)}
            aria-current={size === current ? "true" : undefined}
            className={`${pillClasses} px-2 py-1 text-xs leading-4 tracking-[0.2px] ${
              size === current ? "bg-match-primary text-white" : "text-file-ink-muted hover:bg-file-container"
            }`}
          >
            {size}
          </Link>
        ))}
      </div>
    </div>
  );
}

function Pager({ current, last, perPage }: { current: number; last: number; perPage: number }) {
  if (last <= 1) return null;

  return (
    <nav aria-label="Seiten" className="mx-auto mt-8 flex max-w-7xl items-center justify-center gap-4">
      <PagerArrow label="Vorherige Seite" href={current > 1 ? boxesHref(perPage, current - 1) : null}>
        <ChevronLeftIcon size={20} />
      </PagerArrow>
      <span className="font-stitch-mono text-xs leading-4 font-medium tabular-nums text-file-ink-muted">
        Seite {current} von {last}
      </span>
      <PagerArrow label="Nächste Seite" href={current < last ? boxesHref(perPage, current + 1) : null}>
        <ChevronRightIcon size={20} />
      </PagerArrow>
    </nav>
  );
}

function PagerArrow({ label, href, children }: { label: string; href: string | null; children: React.ReactNode }) {
  const classes = `${pillClasses} size-10 border border-file-outline/40 bg-white`;

  if (href === null) {
    return (
      <span aria-disabled="true" className={`${classes} text-file-ink-muted opacity-40`}>
        {children}
        <span className="sr-only">{label}</span>
      </span>
    );
  }

  return (
    <Link href={href} aria-label={label} className={`${classes} text-file-ink hover:bg-file-container`}>
      {children}
    </Link>
  );
}
