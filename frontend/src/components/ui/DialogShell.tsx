"use client";

import { useId, type ReactNode } from "react";

type DialogShellProps = {
  title: string;
  text: string;
  /** Runder Icon-Kreis links neben dem Titel, z. B. rot (Löschen) oder grün (Zuweisen). */
  icon: ReactNode;
  iconClassName: string;
  onCancel: () => void;
  /** Formular mit den Buttons (und ggf. Feldern). */
  children: ReactNode;
};

/**
 * Gemeinsamer Rahmen der Dialoge aus den Stitch-Designs (Lösch-Dialog in box_gehege_management.html):
 * dunkler Hintergrund, weiße Fläche, Icon + Titel + Text; Escape oder Klick daneben schließt.
 */
export function DialogShell({ title, text, icon, iconClassName, onCancel, children }: DialogShellProps) {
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
          <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${iconClassName}`}>{icon}</span>
          <div className="flex flex-col gap-1">
            <h2 id={`${id}-heading`} className="font-match-display text-base leading-[22px] font-semibold text-file-ink">
              {title}
            </h2>
            <p id={`${id}-text`} className="text-sm leading-[21px] text-file-ink-muted">
              {text}
            </p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

/** „Abbrechen“ der Dialoge – grau, bekommt beim Öffnen den Fokus. */
export function DialogCancelButton({ onCancel, className }: { onCancel: () => void; className: string }) {
  return (
    <button type="button" onClick={onCancel} autoFocus className={className}>
      Abbrechen
    </button>
  );
}
