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
  return navigationItems.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  )?.key;
}

/** Einträge in der Reihenfolge des Startseiten-Bogens (oben → unten). */
export function arcOrder(): NavigationItem[] {
  return [...navigationItems].sort((a, b) => a.arcPosition - b.arcPosition);
}
