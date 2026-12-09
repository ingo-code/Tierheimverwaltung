"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";

export type PickedFile = { file: File; previewUrl: string };

/**
 * Verhalten eines Datei-Felds ohne Optik: Auswahl per Klick oder Drag & Drop, Vorschau-URL,
 * Hervorhebung beim Ziehen. Die Datei liegt immer im echten <input type="file"> und geht mit dem Formular.
 * Genutzt von FileDropzone (Tier anlegen) und PhotoPanel (Tierakte).
 */
export function useFilePicker() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<PickedFile | null>(null);
  const [dragging, setDragging] = useState(false);

  function select(file: File | undefined) {
    setPicked(file ? { file, previewUrl: URL.createObjectURL(file) } : null);
  }

  // Alte Vorschau freigeben, sobald eine neue gewählt ist (oder das Feld verschwindet)
  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.previewUrl);
  }, [picked]);

  // React setzt das Formular nach jeder Server Action zurück – die gewählte Datei soll bleiben
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!input || !form || !picked) return;
    const keepFile = () => queueMicrotask(() => putIntoInput(input, picked.file));
    form.addEventListener("reset", keepFile);
    return () => form.removeEventListener("reset", keepFile);
  }, [picked]);

  const dropHandlers = {
    onDragEnter(event: DragEvent<HTMLElement>) {
      event.preventDefault();
      setDragging(true);
    },
    onDragOver(event: DragEvent<HTMLElement>) {
      event.preventDefault();
    },
    onDragLeave(event: DragEvent<HTMLElement>) {
      // Wechsel auf ein Kind-Element (Text, Vorschau) ist kein Verlassen der Fläche
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop(event: DragEvent<HTMLElement>) {
      event.preventDefault();
      setDragging(false);
      const file = event.dataTransfer.files[0];
      if (!file) return;
      putIntoInput(inputRef.current, file);
      select(file);
    },
  };

  return {
    inputRef,
    picked,
    dragging,
    dropHandlers,
    onInputChange: (files: FileList | null) => select(files?.[0]),
    openDialog: () => inputRef.current?.click(),
  };
}

/** Gezogene Datei ins echte Input legen, damit sie mit dem Formular gesendet wird. */
function putIntoInput(input: HTMLInputElement | null, file: File) {
  if (!input || typeof DataTransfer === "undefined") return; // jsdom kennt DataTransfer nicht
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}
