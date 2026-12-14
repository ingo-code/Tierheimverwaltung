import { useId } from "react";

type SwitchProps = {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
};

/** Ja/Nein-Schieber. Technisch eine Checkbox – funktioniert in jedem Formular und mit der Tastatur. */
export function Switch({ name, label, hint, defaultChecked }: SwitchProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-1">
      <div className="relative flex min-h-12 items-center gap-3 text-body-md text-ink">
        <input
          id={id}
          type="checkbox"
          role="switch"
          name={name}
          defaultChecked={defaultChecked}
          aria-describedby={hint ? hintId : undefined}
          className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="relative h-8 w-14 shrink-0 rounded-full bg-ink-muted/40 transition after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-surface after:shadow-card after:transition peer-checked:bg-forest peer-checked:after:translate-x-6 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta"
        />
        <label htmlFor={id}>{label}</label>
        {/* Zustand nie nur über Farbe (Design.md) */}
        <span aria-hidden="true" className="ml-auto text-label-md text-ink-muted peer-checked:hidden">
          Nein
        </span>
        <span aria-hidden="true" className="ml-auto hidden text-label-md text-forest peer-checked:inline">
          Ja
        </span>
      </div>
      {hint && (
        <p id={hintId} className="text-label-md text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
