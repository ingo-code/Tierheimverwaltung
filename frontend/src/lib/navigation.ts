/**
 * Einzige Quelle für die Hauptbereiche der App.
 * Startseite (ArcMenu) und TopNav lesen beide von hier.
 */

export type NavigationIcon = "paw" | "person" | "grid";

/** Farbton des runden Icon-Buttons – Klassen dazu liegen in der Komponente. */
export type NavigationTone = "forest" | "light" | "terracotta";

export type NavigationKey = "animals" | "boxes" | "humans";

export type NavigationItem = {
  key: NavigationKey;
  label: string;
  href: string;
  /** Weiterer Pfad, der zu diesem Bereich gehört: Gäste landen über „Tier“ im Matching. */
  alsoActiveOn?: string;
  icon: NavigationIcon;
  tone: NavigationTone;
  /** Position auf dem Bogen der Startseite, 0 = oben. */
  arcPosition: number;
};

export const navigationItems: readonly NavigationItem[] = [
  {
    key: "animals",
    label: "Tier",
    href: "/animals",
    alsoActiveOn: "/matching",
    icon: "paw",
    tone: "forest",
    arcPosition: 2,
  },
  {
    key: "boxes",
    label: "Box",
    href: "/boxes",
    icon: "grid",
    tone: "terracotta",
    arcPosition: 0,
  },
  {
    key: "humans",
    label: "Mensch",
    href: "/humans",
    icon: "person",
    tone: "light",
    arcPosition: 1,
  },
];

export function navigationItem(key: NavigationKey): NavigationItem {
  const item = navigationItems.find((candidate) => candidate.key === key);
  if (!item) {
    throw new Error(`Unbekannter Navigationseintrag: ${key}`);
  }
  return item;
}

/** Bereich, zu dem ein Pfad gehört – auch für Unterseiten wie /animals/new. */
export function activeNavigationKey(
  pathname: string,
): NavigationKey | undefined {
  const isWithin = (path?: string) =>
    path !== undefined && (pathname === path || pathname.startsWith(`${path}/`));

  return navigationItems.find(
    ({ href, alsoActiveOn }) => isWithin(href) || isWithin(alsoActiveOn),
  )?.key;
}

/** Einträge in der Reihenfolge des Startseiten-Bogens (oben → unten). */
export function arcOrder(): NavigationItem[] {
  return [...navigationItems].sort((a, b) => a.arcPosition - b.arcPosition);
}
