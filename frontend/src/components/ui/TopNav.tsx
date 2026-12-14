import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { ActiveNavLinks } from "./ActiveNavLinks";
import { NavLinks } from "./NavLinks";

/** Glas-Leiste: Name → Startseite; Bereiche oben (Desktop) bzw. unten (Handy). */
export function TopNav() {
  return (
    <header className="sticky top-0 z-10 isolate lg:top-4 lg:mx-12">
      {/*
        Glas als eigene Ebene: backdrop-filter direkt am header würde ihn zum
        Bezugsrahmen für die fixed-Leiste machen – auf dem Handy säße sie dann oben.
      */}
      <div
        aria-hidden="true"
        className="glass absolute inset-0 -z-10 border-x-0 border-t-0 lg:rounded-full lg:border"
      />
      <div className="flex h-16 items-center justify-between px-5 lg:px-3 lg:pl-6">
        <Link
          href="/"
          className="focus-ring rounded-full font-serif text-headline-md text-forest"
        >
          Tierheim Waldblick
        </Link>

        <div className="flex items-center gap-1">
          <nav
            aria-label="Hauptbereiche"
            className="glass fixed inset-x-4 bottom-4 rounded-full p-1 lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-filter-none"
          >
            {/* Fallback ohne Markierung, falls die URL erst zur Laufzeit bekannt ist */}
            <Suspense fallback={<NavLinks />}>
              <ActiveNavLinks />
            </Suspense>
          </nav>
          {/* Wer angemeldet ist, steht erst beim Aufruf fest */}
          <Suspense fallback={null}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
