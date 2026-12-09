"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { buttonClasses } from "./Button";

type FileDropzoneProps = {
  label: string;
  name: string;
  accept: string;
  hint?: string;
  required?: boolean;
  /** Alle Meldungen aus Laravel (z. B. „zu dunkel“ und „unscharf“ gleichzeitig). */
  errors?: string[];
};

type Selected = { file: File; previewUrl: string };

/**
 * Datei-Feld zum Klicken oder Hineinziehen (docs/design/Tier-anlegen/DESIGN.md).
 * Prüft nichts selbst – das echte <input type="file"> geht mit dem Formular an den Server.
 */
export function FileDropzone({ label, name, accept, hint, required, errors = [] }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [dragging, setDragging] = useState(false);

  const id = `field-${name}`;
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;

  function select(file: File | undefined) {
    setSelected(file ? { file, previewUrl: URL.createObjectURL(file) } : null);
  }

  // Alte Vorschau freigeben, sobald eine neue gewählt ist (oder das Feld verschwindet)
  useEffect(() => {
    if (!selected) return;
    return () => URL.revokeObjectURL(selected.previewUrl);
  }, [selected]);

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (!file) return;
    putIntoInput(inputRef.current, file);
    select(file);
  }

  // React setzt das Formular nach jeder Server Action zurück – das gewählte Foto soll bleiben
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!input || !form || !selected) return;
    const keepFile = () => queueMicrotask(() => putIntoInput(input, selected.file));
    form.addEventListener("reset", keepFile);
    return () => form.removeEventListener("reset", keepFile);
  }, [selected]);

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
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          // Wechsel auf ein Kind-Element (Text, Vorschau) ist kein Verlassen der Fläche
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={handleDrop}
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
          onChange={(event) => select(event.target.files?.[0])}
          className="sr-only"
        />

        {selected ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- lokale blob:-Vorschau, next/image passt nicht */}
            <img
              src={selected.previewUrl}
              alt={`Vorschau: ${selected.file.name}`}
              className="max-h-64 max-w-full rounded object-contain"
            />
            <span className="text-label-md text-ink-muted">{selected.file.name}</span>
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

      {hasErrors && (
        <div id={errorId} className="flex flex-col gap-1 text-label-md text-status-alert">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
    </div>
  );
}

/** Gezogene Datei ins echte Input legen, damit sie mit dem Formular gesendet wird. */
function putIntoInput(input: HTMLInputElement | null, file: File) {
  if (!input || typeof DataTransfer === "undefined") return; // jsdom kennt DataTransfer nicht
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}
