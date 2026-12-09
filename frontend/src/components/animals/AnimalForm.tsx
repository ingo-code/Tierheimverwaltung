"use client";

import { useActionState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { sexOptions, speciesOptions } from "@/lib/animalOptions";
import type { FieldErrors } from "@/lib/api/client";

export type AnimalFormState = {
  errors: FieldErrors;
  /** Zuletzt gesendete Werte, damit nach einem Fehler nichts verloren geht. */
  values: Record<string, string>;
  /** Tierakte: Speichern hat geklappt (die Seite bleibt offen). */
  saved?: boolean;
};

type AnimalFormProps = {
  action: (state: AnimalFormState, formData: FormData) => Promise<AnimalFormState>;
};

const initialState: AnimalFormState = { errors: {}, values: {} };

/** Formular „Tier anlegen“. Prüft nichts selbst – Fehler kommen aus Laravel (422). */
export function AnimalForm({ action }: AnimalFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const error = (name: string) => state.errors[name]?.[0];
  const value = (name: string) => state.values[name] ?? "";

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6 rounded-md bg-surface p-6 shadow-card lg:p-10">
      <div className="grid gap-6 lg:grid-cols-2">
        <FormField label="Tierart" name="species" error={error("species")} required>
          {(field) => (
            <select {...field} defaultValue={value("species")} className={inputClasses}>
              <option value="">Bitte wählen</option>
              {speciesOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField label="Name" name="name" error={error("name")} required>
          {(field) => <input {...field} type="text" defaultValue={value("name")} className={inputClasses} />}
        </FormField>

        <FormField label="Rasse" name="breed" error={error("breed")} required>
          {(field) => <input {...field} type="text" defaultValue={value("breed")} className={inputClasses} />}
        </FormField>

        <FormField label="Geschlecht" name="sex" error={error("sex")} required>
          {(field) => (
            <select {...field} defaultValue={value("sex")} className={inputClasses}>
              <option value="">Bitte wählen</option>
              {sexOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField label="Farbe" name="color" error={error("color")}>
          {(field) => <input {...field} type="text" defaultValue={value("color")} className={inputClasses} />}
        </FormField>

        <FormField label="Geburtsdatum" name="birth_date" error={error("birth_date")}>
          {(field) => <input {...field} type="date" defaultValue={value("birth_date")} className={inputClasses} />}
        </FormField>

        <FormField label="Gewicht (kg)" name="weight_kg" error={error("weight_kg")}>
          {(field) => (
            <input {...field} type="number" step="0.01" min="0.1" max="120" inputMode="decimal" defaultValue={value("weight_kg")} className={inputClasses} />
          )}
        </FormField>
      </div>

      <label className="flex items-center gap-3 text-body-md text-ink">
        <input
          type="checkbox"
          name="birth_date_estimated"
          defaultChecked={value("birth_date_estimated") === "on"}
          className="focus-ring size-5 accent-forest"
        />
        Geburtsdatum geschätzt
      </label>

      <FileDropzone
        label="Foto"
        name="photo"
        accept="image/jpeg,image/png,image/webp"
        hint="JPG, PNG oder WebP, max. 10 MB. Das Tier sollte scharf und gut beleuchtet sein."
        required
        errors={state.errors.photo}
      />

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={buttonClasses("primary")}>
          {pending ? "Wird gespeichert …" : "Tier speichern"}
        </button>
      </div>
    </form>
  );
}
