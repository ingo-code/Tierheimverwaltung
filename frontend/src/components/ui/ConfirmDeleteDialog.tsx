"use client";

import { useFormStatus } from "react-dom";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { DialogCancelButton, DialogShell } from "./DialogShell";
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

/** Rückfrage vor dem Löschen – eigener Dialog statt window.confirm (Tierakte, Box-Verwaltung). */
export function ConfirmDeleteDialog({ title, text, confirmLabel, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  return (
    <DialogShell title={title} text={text} icon={<DeleteIcon size={20} />} iconClassName="bg-file-error-container text-file-error" onCancel={onCancel}>
      <form action={onConfirm} className="flex justify-end gap-2 pt-1">
        <DialogCancelButton
          onCancel={onCancel}
          className={`${pillClasses} px-6 py-2 text-sm leading-[18px] bg-file-container text-file-ink hover:bg-file-container-high`}
        />
        <ConfirmButton label={confirmLabel} />
      </form>
    </DialogShell>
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
