import type { ReactNode } from "react";
import { FieldErrors } from "./FileDropzone";

/**
 * Formularfeld der Stitch-Designs (Tierakte, Neues Gehege): Label mit Pflicht-Stern,
 * Fehler aus Laravel und optionaler Hinweis darunter – per aria-describedby verknüpft.
 */

/** Inputs und Selects: rounded 14px, heller Hintergrund, Rahmen outline-variant, Fokus in primary. */
export const stitchInputClasses =
  "min-h-10 w-full rounded-[14px] border border-file-outline bg-file-container-low px-4 py-2 text-sm leading-[21px] text-file-ink outline-none focus-visible:border-match-primary focus-visible:ring-1 focus-visible:ring-match-primary aria-invalid:border-file-error";

export type FieldAttributes = {
  id: string;
  name: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

export function Field({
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
