"use client";

import { useActionState } from "react";
import { DialogCancelButton, DialogShell } from "@/components/ui/DialogShell";
import { pillClasses } from "@/components/ui/pillClasses";
import { Field, stitchInputClasses } from "@/components/ui/StitchField";
import type { FieldErrors } from "@/lib/api/client";
import { ChatBubbleIcon } from "./MatchIcons";

export type ContactState = {
  errors: FieldErrors;
  /** Zuletzt gesendete Texte, damit nach einem Fehler nichts verloren geht. */
  values: Record<string, string>;
};

/** Server Action: Kontaktdaten eines Gastes an Laravel geben. Leere errors = gespeichert. */
export type SaveContact = (state: ContactState, formData: FormData) => Promise<ContactState>;

type ContactDialogProps = {
  save: SaveContact;
  onSaved: () => void;
  onCancel: () => void;
};

/** Erscheint einmal beim ersten „Interessiert“ eines Gastes. Prüft nichts selbst – Fehler kommen aus Laravel. */
export function ContactDialog({ save, onSaved, onCancel }: ContactDialogProps) {
  const [state, formAction, pending] = useActionState(
    async (previous: ContactState, formData: FormData) => {
      const next = await save(previous, formData);
      if (Object.keys(next.errors).length === 0) onSaved();
      return next;
    },
    { errors: {}, values: {} },
  );
  const error = (name: string) => state.errors[name]?.[0];

  return (
    <DialogShell
      title="Schön, dass du dich interessierst!"
      text="Wie erreicht dich das Tierheim? Deine Angaben sieht nur unser Team."
      icon={<ChatBubbleIcon size={20} />}
      iconClassName="bg-deck-healthy-tint text-match-primary"
      onCancel={onCancel}
    >
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <Field label="Name" name="name" error={error("name")} required>
          {(field) => <input {...field} type="text" autoComplete="name" defaultValue={state.values.name} className={stitchInputClasses} />}
        </Field>
        <Field label="E-Mail" name="email" error={error("email")} required>
          {(field) => <input {...field} type="email" autoComplete="email" defaultValue={state.values.email} className={stitchInputClasses} />}
        </Field>
        <Field label="Foto (freiwillig)" name="photo" error={error("photo")} hint="JPG, PNG oder WebP, max. 10 MB">
          {(field) => <input {...field} type="file" accept="image/jpeg,image/png,image/webp" className={stitchInputClasses} />}
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <DialogCancelButton
            onCancel={onCancel}
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}
          />
          <button
            type="submit"
            disabled={pending}
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-match-primary text-white hover:bg-match-primary-container disabled:opacity-60`}
          >
            {pending ? "Wird gesendet …" : "Interesse senden"}
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
