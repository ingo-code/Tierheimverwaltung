"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { ConfirmDeleteDialog } from "@/components/ui/ConfirmDeleteDialog";
import { FieldErrors } from "@/components/ui/FileDropzone";
import { sexOptions, speciesOptions } from "@/lib/animalOptions";
import { primaryPhoto, type AnimalDetail } from "@/lib/api/animals";
import type { AnimalFormState } from "./AnimalForm";
import { ArrowBackIcon, CheckIcon } from "./AnimalFileIcons";
import { PhotoPanel } from "./PhotoPanel";
import { fileInputClasses, pillClasses } from "./animalFileStyles";

type AnimalFileProps = {
  animal: AnimalDetail;
  /** Server Action: Stammdaten + optional neues Foto speichern. */
  save: (state: AnimalFormState, formData: FormData) => Promise<AnimalFormState>;
  /** Server Action: Tier löschen (Soft Delete), danach weiter zum Slider. */
  remove: () => Promise<void>;
};

const FORM_ID = "animal-file";

/** Formularwerte aus dem gespeicherten Tier – so wie ein abgeschicktes Formular sie liefern würde. */
function initialValues(animal: AnimalDetail): Record<string, string> {
  return {
    species: animal.species,
    name: animal.name,
    breed: animal.breed,
    sex: animal.sex,
    color: animal.color ?? "",
    birth_date: animal.birth_date ?? "",
    weight_kg: animal.weight_kg === null ? "" : String(animal.weight_kg),
    ...(animal.birth_date_estimated ? { birth_date_estimated: "on" } : {}),
  };
}

/**
 * Tierakte bearbeiten (docs/design/Tier-Detail/tier_detail_bearbeiten.html).
 * Prüft nichts selbst – Fehler kommen aus Laravel (422) und stehen am Feld.
 */
export function AnimalFile({ animal, save, remove }: AnimalFileProps) {
  const [state, formAction, pending] = useActionState(save, { errors: {}, values: initialValues(animal) });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const error = (name: string) => state.errors[name]?.[0];
  const value = (name: string) => state.values[name] ?? "";

  return (
    <>
      <form id={FORM_ID} action={formAction} noValidate className="flex flex-1 flex-col">
        <header className="border-b border-file-outline/50 bg-white px-4 py-4 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 lg:gap-6">
            <div className="flex items-center gap-4">
              <Link
                href="/animals"
                aria-label="Zurück zum Tierslider"
                className={`${pillClasses} size-10 bg-file-container text-file-ink hover:bg-file-container-high`}
              >
                <ArrowBackIcon size={20} />
              </Link>
              <div className="flex flex-col">
                <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Tierakte bearbeiten</span>
                <h1 className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">{animal.name}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {state.saved && !pending && (
                <span role="status" className="inline-flex items-center gap-1 px-2 text-sm leading-[18px] text-match-primary">
                  <CheckIcon size={18} />
                  Gespeichert
                </span>
              )}
              <Link href="/animals" className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}>
                Abbrechen
              </Link>
              <button
                type="submit"
                disabled={pending}
                className={`${pillClasses} gap-2 px-6 py-2 text-sm leading-[18px] bg-match-primary text-white shadow-sm hover:bg-match-primary-container disabled:opacity-60`}
              >
                <CheckIcon size={18} />
                {pending ? "Wird gespeichert …" : "Speichern"}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <PhotoPanel
              // neues Hauptfoto nach dem Speichern → Panel neu aufbauen, gewählte Datei verwerfen
              key={primaryPhoto(animal)?.id ?? "kein-foto"}
              animal={animal}
              errors={state.errors.photo}
              onDelete={() => setConfirmingDelete(true)}
              className="lg:col-span-5"
            />

            <section
              aria-labelledby="form-heading"
              className="flex flex-col gap-6 rounded-[24px] border border-file-outline/40 bg-white p-6 shadow-sm lg:col-span-7"
            >
              <div className="flex items-center justify-between border-b border-file-outline/30 pb-2">
                <h2 id="form-heading" className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">
                  Stammdaten
                </h2>
                <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">* Pflichtfelder</span>
              </div>

              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <Field label="Tierart" name="species" error={error("species")} required>
                  {(field) => (
                    <select {...field} defaultValue={value("species")} className={`${fileInputClasses} select-chevron`}>
                      <option value="">Bitte wählen</option>
                      {speciesOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>

                <Field label="Name" name="name" error={error("name")} required>
                  {(field) => <input {...field} type="text" defaultValue={value("name")} className={fileInputClasses} />}
                </Field>

                <Field label="Rasse" name="breed" error={error("breed")} required>
                  {(field) => <input {...field} type="text" defaultValue={value("breed")} className={fileInputClasses} />}
                </Field>

                <Field label="Geschlecht" name="sex" error={error("sex")} required>
                  {(field) => (
                    <select {...field} defaultValue={value("sex")} className={`${fileInputClasses} select-chevron`}>
                      <option value="">Bitte wählen</option>
                      {sexOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>

                <Field label="Farbe" name="color" error={error("color")}>
                  {(field) => <input {...field} type="text" defaultValue={value("color")} className={fileInputClasses} />}
                </Field>

                <Field label="Gewicht (kg)" name="weight_kg" error={error("weight_kg")} hint={`Trinkwasser: ${animal.water_need.label}`}>
                  {(field) => (
                    <input
                      {...field}
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="120"
                      inputMode="decimal"
                      defaultValue={value("weight_kg")}
                      className={`${fileInputClasses} tabular-nums`}
                    />
                  )}
                </Field>

                <Field label="Geburtsdatum" name="birth_date" error={error("birth_date")}>
                  {(field) => <input {...field} type="date" defaultValue={value("birth_date")} className={`${fileInputClasses} tabular-nums`} />}
                </Field>

                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      name="birth_date_estimated"
                      defaultChecked={value("birth_date_estimated") === "on"}
                      className="file-checkbox size-5 focus-ring"
                    />
                    <span className="text-sm leading-[21px] text-file-ink">Geburtsdatum geschätzt</span>
                  </label>
                </div>
              </div>
            </section>
          </div>
        </main>
      </form>

      {confirmingDelete && (
        <ConfirmDeleteDialog
          title={`${animal.name} löschen?`}
          text="Das Tier verschwindet aus Slider, Matching und Listen, ein Gehege-Platz wird frei. Die Akte bleibt im Hintergrund gespeichert."
          confirmLabel="Tier löschen"
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

type FieldAttributes = {
  id: string;
  name: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/** Label + Feld + Fehler in der Optik der Tierakte (barrierefrei verknüpft wie FormField). */
function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  /** Zusatzinfo unter dem Feld (z. B. Trinkwasser aus Laravel), per aria-describedby verknüpft. */
  hint?: string;
  required?: boolean;
  children: (field: FieldAttributes) => ReactNode;
}) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm leading-[18px] tracking-[0.1px] text-file-ink">
        {label}
        {required && <span className="text-file-error">*</span>}
      </label>
      {children({ id, name, required, "aria-describedby": describedBy, ...(error ? { "aria-invalid": true } : {}) })}
      {error && <FieldErrors id={errorId} errors={[error]} className="text-xs leading-4 text-file-error" />}
      {hint && (
        <p id={hintId} className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
