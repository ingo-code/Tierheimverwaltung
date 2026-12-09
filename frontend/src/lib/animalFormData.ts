/**
 * Formular „Tier“ (Anlegen + Tierakte) → multipart für Laravel. Keine Prüfung – nur Weiterreichen.
 * Leere Texte gehen als "" – Laravel macht daraus null (ConvertEmptyStringsToNull).
 */

const TEXT_FIELDS = ["species", "name", "breed", "sex", "color", "birth_date", "weight_kg"] as const;

/** Nur die Texteingaben – damit lässt sich das Formular nach einem Fehler wieder vorbelegen. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value; // Dateien lassen sich nicht vorbelegen
  }
  return values;
}

export function animalPayload(formData: FormData): FormData {
  const values = formValues(formData);
  const payload = new FormData();

  for (const field of TEXT_FIELDS) {
    if (field in values) payload.set(field, values[field]);
  }
  payload.set("birth_date_estimated", values.birth_date_estimated === "on" ? "1" : "0");

  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    payload.set("photo", photo);
  }

  return payload;
}
