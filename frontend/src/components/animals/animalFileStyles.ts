/** Gemeinsame Klassen der Tierakte (tier_detail_bearbeiten.html). */

/** Runde Buttons/Links – gemeinsam mit der Box-Verwaltung, daher in components/ui. */
export { pillClasses } from "@/components/ui/pillClasses";

/** Inputs und Selects: rounded 14px, heller Hintergrund, Rahmen outline-variant, Fokus in primary. */
export const fileInputClasses =
  "min-h-10 w-full rounded-[14px] border border-file-outline bg-file-container-low px-4 py-2 text-sm leading-[21px] text-file-ink outline-none focus-visible:border-match-primary focus-visible:ring-1 focus-visible:ring-match-primary aria-invalid:border-file-error";
