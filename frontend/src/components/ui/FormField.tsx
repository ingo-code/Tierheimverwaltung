import type { ReactNode } from "react";

/** Gemeinsame Optik für Inputs und Selects (Design.md: Inputs `rounded`). */
export const inputClasses =
  "focus-ring min-h-12 w-full rounded border border-line bg-surface px-4 text-body-md text-ink aria-invalid:border-status-alert";

type FieldProps = {
  id: string;
  name: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

type FormFieldProps = {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  /** Render-Prop: bekommt die Attribute, die Label, Fehler und Feld verbinden. */
  children: (field: FieldProps) => ReactNode;
};

/** Label + Feld + Fehlermeldung – einheitlich und barrierefrei verknüpft. */
export function FormField({ label, name, error, required, children }: FormFieldProps) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-md text-ink">
        {label}
        {required && <span className="ml-1 text-terracotta">*</span>}
      </label>
      {children({
        id,
        name,
        required,
        ...(error ? { "aria-invalid": true, "aria-describedby": errorId } : {}),
      })}
      {error && (
        <p id={errorId} className="text-label-md text-status-alert">
          {error}
        </p>
      )}
    </div>
  );
}
