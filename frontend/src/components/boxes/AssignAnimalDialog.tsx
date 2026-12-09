"use client";

import { useActionState } from "react";
import { DialogCancelButton, DialogShell } from "@/components/ui/DialogShell";
import { pillClasses } from "@/components/ui/pillClasses";
import { Field, stitchInputClasses } from "@/components/ui/StitchField";
import type { FieldErrors } from "@/lib/api/client";
import type { PlaceableAnimal } from "@/lib/api/enclosures";
import { AddIcon } from "./BoxIcons";

export type AssignAnimalState = { errors: FieldErrors };

/** Server Action: Tier aus dem Formular (`animal_id`) in das Gehege setzen. */
export type AssignAnimal = (state: AssignAnimalState, formData: FormData) => Promise<AssignAnimalState>;

type AssignAnimalDialogProps = {
  enclosureName: string;
  /** Passende Tiere ohne Gehege – Liste kommt aus Laravel (form-options). */
  animals: PlaceableAnimal[];
  assign: AssignAnimal;
  onClose: () => void;
};

/** „Tier in Gehege X setzen“ (BX-6) – Rahmen wie der Lösch-Dialog, Feld wie auf der Anlegen-Seite. */
export function AssignAnimalDialog({ enclosureName, animals, assign, onClose }: AssignAnimalDialogProps) {
  const [state, formAction, pending] = useActionState(async (previous: AssignAnimalState, formData: FormData) => {
    const next = await assign(previous, formData);
    if (Object.keys(next.errors).length === 0) onClose(); // Seite lädt neu, die Karte zeigt „Belegt“
    return next;
  }, { errors: {} });

  // Laravel meldet Regelverstöße am Feld enclosure_id oder animal_id – angezeigt wird am Tier-Feld
  const error = Object.values(state.errors).flat()[0];

  return (
    <DialogShell
      title={`Tier in ${enclosureName} setzen`}
      text="Zur Auswahl stehen Tiere ohne Gehege, die in diesen Bereich dürfen."
      icon={<AddIcon size={20} />}
      iconClassName="bg-deck-healthy-tint text-match-primary"
      onCancel={onClose}
    >
      <form action={formAction} className="flex flex-col gap-4">
        <Field label="Tier" name="animal_id" error={error} required>
          {(field) => (
            <select {...field} defaultValue="" className={`${stitchInputClasses} select-chevron`}>
              <option value="" disabled>
                Bitte wählen
              </option>
              {animals.map((animal) => (
                <option key={animal.id} value={animal.id}>
                  {animal.name} · {animal.species_label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <DialogCancelButton
            onCancel={onClose}
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}
          />
          <button
            type="submit"
            disabled={pending}
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-match-primary text-white hover:bg-match-primary-container disabled:opacity-60`}
          >
            {pending ? "Wird zugewiesen …" : "Zuweisen"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
