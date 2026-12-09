"use client";

import { useId } from "react";
import { useFormStatus } from "react-dom";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { pillClasses } from "./pillClasses";

type ConfirmDeleteDialogProps = {
  title: string;
  text: string;
  /** Beschriftung des roten Buttons, z. B. „Tier löschen“. */
  confirmLabel: string;
  onCancel: () => void;
  /** Server Action – löscht (und leitet ggf. weiter). */
  onConfirm: () => Promise<void>;
};

/**
 * Rückfrage vor dem Löschen – eigener Dialog statt window.confirm.
 * Optik aus den Stitch-Designs (Tierakte, Box-Verwaltung): Fläche weiß, Buttons als Pills.
 */
export function ConfirmDeleteDialog({ title, text, confirmLabel, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  const id = useId();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-heading`}
        aria-describedby={`${id}-text`}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
        className="flex w-full max-w-md flex-col gap-4 rounded-[24px] bg-white p-6 shadow-lg animate-surface-enter"
      >
        <div className="flex items-start gap-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-file-error-container text-file-error">
            <DeleteIcon size={20} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 id={`${id}-heading`} className="font-match-display text-base leading-[22px] font-semibold text-file-ink">
              {title}
            </h2>
            <p id={`${id}-text`} className="text-sm leading-[21px] text-file-ink-muted">
              {text}
            </p>
          </div>
        </div>
        <form action={onConfirm} className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            autoFocus
            className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}
          >
            Abbrechen
          </button>
          <ConfirmButton label={confirmLabel} />
        </form>
      </div>
    </div>
  );
}

function ConfirmButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-error text-white hover:opacity-90 disabled:opacity-60`}
    >
      {pending ? "Wird gelöscht …" : label}
    </button>
  );
}
