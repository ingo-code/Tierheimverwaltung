"use client";

import { buttonClasses } from "./Button";
import { useFilePicker } from "./useFilePicker";

type FileDropzoneProps = {
  label: string;
  name: string;
  accept: string;
  hint?: string;
  required?: boolean;
  /** Alle Meldungen aus Laravel (z. B. „zu dunkel“ und „unscharf“ gleichzeitig). */
  errors?: string[];
};

/**
 * Datei-Feld zum Klicken oder Hineinziehen (docs/design/Tier-anlegen/DESIGN.md).
 * Prüft nichts selbst – das echte <input type="file"> geht mit dem Formular an den Server.
 */
export function FileDropzone({ label, name, accept, hint, required, errors = [] }: FileDropzoneProps) {
  const { inputRef, picked, dragging, dropHandlers, onInputChange } = useFilePicker();

  const id = `field-${name}`;
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const hasErrors = errors.length > 0;

  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-label-md text-ink">
        {label}
        {required && <span className="ml-1 text-terracotta">*</span>}
      </span>

      <label
        htmlFor={id}
        data-dragging={dragging || undefined}
        {...dropHandlers}
        className={`flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed bg-surface p-6 text-center transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta data-dragging:border-forest data-dragging:bg-forest/5 ${
          hasErrors ? "border-status-alert" : "border-line"
        }`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          name={name}
          accept={accept}
          required={required}
          aria-labelledby={labelId}
          aria-invalid={hasErrors || undefined}
          aria-describedby={hasErrors ? errorId : undefined}
          onChange={(event) => onInputChange(event.target.files)}
          className="sr-only"
        />

        {picked ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- lokale blob:-Vorschau, next/image passt nicht */}
            <img
              src={picked.previewUrl}
              alt={`Vorschau: ${picked.file.name}`}
              className="max-h-64 max-w-full rounded object-contain"
            />
            <span className="text-label-md text-ink-muted">{picked.file.name}</span>
            <span className={buttonClasses("ghost")}>Anderes Foto wählen</span>
          </>
        ) : (
          <>
            <span className="text-body-md text-ink">
              Foto hierher ziehen oder <span className="text-forest underline">auswählen</span>
            </span>
            {hint && <span className="text-label-md text-ink-muted">{hint}</span>}
          </>
        )}
      </label>

      {hasErrors && <FieldErrors id={errorId} errors={errors} className="text-label-md text-status-alert" />}
    </div>
  );
}

/** Mehrere Fehlermeldungen untereinander – per id mit dem Feld verknüpft (aria-describedby). */
export function FieldErrors({ id, errors, className }: { id: string; errors: string[]; className: string }) {
  return (
    <div id={id} className={`flex flex-col gap-1 ${className}`}>
      {errors.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}
