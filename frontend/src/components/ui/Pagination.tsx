import Link from "next/link";

type PaginationProps = {
  currentPage: number;
  lastPage: number;
  /** Pfad ohne Query, z. B. "/animals" – die Seite wird als ?page=n angehängt. */
  basePath: string;
};

const linkClasses =
  "focus-ring inline-flex min-h-12 items-center rounded-full px-5 text-label-md text-ink transition-colors hover:bg-forest/8";

/** Vor/Zurück-Navigation für seitenweise Listen aus der API (meta.current_page / meta.last_page). */
export function Pagination({ currentPage, lastPage, basePath }: PaginationProps) {
  if (lastPage <= 1) {
    return null;
  }

  const hrefFor = (page: number) => `${basePath}?page=${page}`;

  return (
    <nav aria-label="Seitennavigation" className="flex items-center justify-between gap-4">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className={linkClasses} aria-label="Vorherige Seite">
          ← Zurück
        </Link>
      ) : (
        <span />
      )}
      <span className="text-label-md text-ink-muted tabular-nums">
        Seite {currentPage} von {lastPage}
      </span>
      {currentPage < lastPage ? (
        <Link href={hrefFor(currentPage + 1)} className={linkClasses} aria-label="Nächste Seite">
          Weiter →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
