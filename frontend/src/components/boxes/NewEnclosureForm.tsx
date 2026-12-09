"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowBackIcon } from "@/components/animals/AnimalFileIcons";
import { pillClasses } from "@/components/ui/pillClasses";
import { Field, stitchInputClasses } from "@/components/ui/StitchField";
import type { FieldErrors } from "@/lib/api/client";
import type { EnclosureCard as EnclosureCardData, EnclosureFormOptions } from "@/lib/api/enclosures";
import { AddIcon } from "./BoxIcons";
import { EnclosureCard } from "./EnclosureCard";

export type NewEnclosureFormState = { errors: FieldErrors; values: Record<string, string> };

type NewEnclosureFormProps = {
  options: EnclosureFormOptions;
  /** Server Action: Gehege anlegen; bei Erfolg geht es zurück zur Übersicht. */
  save: (state: NewEnclosureFormState, formData: FormData) => Promise<NewEnclosureFormState>;
};

const FORM_ID = "new-enclosure";
const INITIAL_STATE: NewEnclosureFormState = { errors: {}, values: {} };

/**
 * Neues Gehege anlegen (docs/design/Gehäge/neues_gehege_anlegen.html): links die Live-Vorschau –
 * dieselbe Karte wie auf der Box-Seite –, rechts das Formular. Geprüft wird nur in Laravel.
 */
export function NewEnclosureForm({ options, save }: NewEnclosureFormProps) {
  const [state, formAction, pending] = useActionState(save, INITIAL_STATE);
  const [code, setCode] = useState("");
  const [size, setSize] = useState("20");
  const [areaId, setAreaId] = useState(String(options.areas[0]?.id ?? ""));
  const [animalId, setAnimalId] = useState("");
  const [water, setWater] = useState(100);
  const [food, setFood] = useState(100);

  const area = options.areas.find((candidate) => String(candidate.id) === areaId);
  const animals = area?.placeable_animals ?? [];
  const animal = animals.find((candidate) => String(candidate.id) === animalId) ?? null;
  const error = (name: string) => state.errors[name]?.[0];

  function changeArea(nextAreaId: string) {
    setAreaId(nextAreaId);
    // Tier passt evtl. nicht in den neuen Bereich – die Liste dafür kommt aus Laravel
    const nextAnimals = options.areas.find((candidate) => String(candidate.id) === nextAreaId)?.placeable_animals ?? [];
    if (!nextAnimals.some((candidate) => String(candidate.id) === animalId)) setAnimalId("");
  }

  const preview: EnclosureCardData = {
    id: 0,
    code,
    name: code.trim() ? `Gehege ${code.trim()}` : "Neues Gehege",
    area_id: area?.id ?? 0,
    area: area?.name ?? "",
    size_m2: Number(size) || 0,
    occupied: animal !== null,
    animal,
    water: { percent: water, is_low: water <= options.low_threshold },
    food: { percent: food, is_low: food <= options.low_threshold },
  };

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-file-outline/50 bg-white px-5 py-4 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Link
              href="/boxes"
              aria-label="Zurück zum Box- und Gehege-Management"
              className={`${pillClasses} size-10 bg-file-container text-file-ink hover:bg-file-container-high`}
            >
              <ArrowBackIcon size={20} />
            </Link>
            <div className="flex flex-col">
              <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Box- &amp; Gehege-Management</span>
              <h1 className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">
                Neues Gehege anlegen
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/boxes"
              className={`${pillClasses} bg-file-container px-6 py-2 text-sm leading-[18px] tracking-[0.1px] text-file-ink hover:bg-file-container-high`}
            >
              Abbrechen
            </Link>
            <button
              type="submit"
              form={FORM_ID}
              disabled={pending}
              className={`${pillClasses} gap-2 bg-match-primary px-6 py-2 text-white shadow-sm hover:bg-match-primary-container disabled:opacity-60`}
            >
              <AddIcon size={18} />
              <span className="text-sm leading-[18px] tracking-[0.1px]">{pending ? "Wird angelegt …" : "Gehege anlegen"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-5 py-8 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <section aria-labelledby="preview-heading" className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 id="preview-heading" className="font-match-display text-base leading-[22px] font-semibold text-file-ink">
                Live-Vorschau
              </h2>
              <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Ansicht wie auf Hauptseite</span>
            </div>
            <EnclosureCard enclosure={preview} />
          </section>

          <form
            id={FORM_ID}
            action={formAction}
            className="flex flex-col gap-6 rounded-[24px] border border-file-outline/40 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-file-outline/30 pb-2">
              <h2 className="font-match-display text-2xl leading-[30px] font-bold tracking-[-0.3px] text-file-ink">Gehege-Details</h2>
              <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">* Pflichtfelder</span>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Gehegename" name="code" error={error("code")} required>
                {(field) => (
                  <input
                    {...field}
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="z. B. G1"
                    className={stitchInputClasses}
                  />
                )}
              </Field>

              <Field label="Gehegegröße (m²)" name="size_m2" error={error("size_m2")} required>
                {(field) => (
                  <input
                    {...field}
                    type="number"
                    min={options.size.min}
                    max={options.size.max}
                    value={size}
                    onChange={(event) => setSize(event.target.value)}
                    className={`${stitchInputClasses} tabular-nums`}
                  />
                )}
              </Field>

              <Field label="Bereich" name="area_id" error={error("area_id")}>
                {(field) => (
                  <select {...field} value={areaId} onChange={(event) => changeArea(event.target.value)} className={`${stitchInputClasses} select-chevron`}>
                    {options.areas.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field label="Tier zuweisen" name="animal_id" error={error("animal_id")}>
                {(field) => (
                  <select {...field} value={animalId} onChange={(event) => setAnimalId(event.target.value)} className={`${stitchInputClasses} select-chevron`}>
                    <option value="">Kein Tier (Frei)</option>
                    {animals.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name} · {option.species_label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <SupplySlider label="Trinkwasser Vorrat (%)" name="water_level" value={water} onChange={setWater} accent="accent-match-primary" error={error("water_level")} />
              <SupplySlider label="Futter Vorrat (%)" name="food_level" value={food} onChange={setFood} accent="accent-box-secondary" error={error("food_level")} />
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

type SupplySliderProps = {
  label: string;
  name: string;
  value: number;
  onChange: (value: number) => void;
  accent: string;
  error?: string;
};

/** Regler 0–100 % mit Wertanzeige rechts neben dem Label (wie im Design). */
function SupplySlider({ label, name, value, onChange, accent, error }: SupplySliderProps) {
  const id = `field-${name}`;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm leading-[18px] tracking-[0.1px] text-file-ink">
          {label}
        </label>
        <span className="font-stitch-mono text-xs leading-4 font-medium tabular-nums text-file-ink-muted">{value}%</span>
      </div>
      <input
        id={id}
        name={name}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-invalid={error ? true : undefined}
        className={`w-full cursor-pointer ${accent}`}
      />
      {error && <p className="text-xs leading-4 text-file-error">{error}</p>}
    </div>
  );
}
