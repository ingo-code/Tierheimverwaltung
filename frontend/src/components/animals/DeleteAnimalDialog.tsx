"use client";

import { useFormStatus } from "react-dom";
import { DeleteIcon } from "./AnimalFileIcons";
import { pillClasses } from "./animalFileStyles";

type DeleteAnimalDialogProps = {
  name: string;
  onCancel: () => void;
  /** Server Action – löscht und leitet weiter. */
  onConfirm: () => Promise<void>;
};

/** Rückfrage vor dem Löschen – eigener Dialog statt window.confirm, in der Optik der Tierakte. */
export function DeleteAnimalDialog({ name, onCancel, onConfirm }: DeleteAnimalDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-heading"
        aria-describedby="delete-text"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
        className="flex w-full max-w-md flex-col gap-4 rounded-[24px] bg-white p-6 shadow-lg animate-surface-enter"
      >
        <h2 id="delete-heading" className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">
          {name} löschen?
        </h2>
        <p id="delete-text" className="text-sm leading-[21px] text-file-ink-muted">
          Das Tier verschwindet aus Slider, Matching und Listen, ein Gehege-Platz wird frei. Die Akte bleibt im
          Hintergrund gespeichert.
        </p>
        <form action={onConfirm} className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            autoFocus
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}
          >
            Abbrechen
          </button>
          <ConfirmButton />
        </form>
      </div>
    </div>
  );
}

function ConfirmButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${pillClasses} gap-2 px-6 py-2 text-sm leading-[18px] bg-file-error text-white hover:bg-file-on-error-container disabled:opacity-60`}
    >
      <DeleteIcon size={18} />
      {pending ? "Wird gelöscht …" : "Tier löschen"}
    </button>
  );
}
