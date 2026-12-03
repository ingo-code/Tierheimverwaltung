/**
 * Auswahllisten fürs Formular. Werte = Laravel-Enums `Species` / `Sex`.
 * Welche Werte gültig sind, entscheidet allein das Backend (StoreAnimalRequest).
 */
export const speciesOptions = [
  { value: "dog", label: "Hund" },
  { value: "cat", label: "Katze" },
] as const;

export const sexOptions = [
  { value: "male", label: "männlich" },
  { value: "female", label: "weiblich" },
  { value: "unknown", label: "unbekannt" },
] as const;
