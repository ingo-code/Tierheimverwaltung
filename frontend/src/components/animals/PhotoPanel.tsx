"use client";

import { FieldErrors } from "@/components/ui/FileDropzone";
import { useFilePicker } from "@/components/ui/useFilePicker";
import type { AnimalDetail } from "@/lib/api/animals";
import { primaryPhoto } from "@/lib/primaryPhoto";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { AddPhotoIcon, EditIcon } from "./AnimalFileIcons";
import { pillClasses } from "./animalFileStyles";

/** Ganzes Tier zeigen: natürliches Seitenverhältnis, nichts abgeschnitten, Höhe begrenzt. */
const photoClasses = "mx-auto block h-auto max-h-[28rem] w-full object-contain";

type PhotoPanelProps = {
  animal: AnimalDetail;
  errors?: string[];
  /** „Löschen“ löscht das ganze Tier – die Rückfrage übernimmt der Aufrufer. */
  onDelete: () => void;
  className?: string;
};

/**
 * Linke Karte der Tierakte: aktuelles Foto, neues Foto per „Bearbeiten“ oder Drag & Drop.
 * Das neue Foto geht beim Speichern mit dem Formular an Laravel (Feld `photo`) und wird dort geprüft.
 */
export function PhotoPanel({ animal, errors = [], onDelete, className = "" }: PhotoPanelProps) {
  const { inputRef, picked, dragging, dropHandlers, onInputChange, openDialog } = useFilePicker();
  const current = primaryPhoto(animal);
  const hasErrors = errors.length > 0;

  return (
    <section
      aria-labelledby="foto-heading"
      className={`flex flex-col gap-4 rounded-[24px] border border-file-outline/40 bg-white p-6 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between">
        <h2 id="foto-heading" className="font-match-display text-base leading-[22px] font-semibold text-file-ink">
          Foto<span className="text-file-error" aria-hidden="true">*</span>
        </h2>
        <span className="text-xs leading-4 tracking-[0.2px] text-file-ink-muted">Pflichtfeld</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp"
        aria-labelledby="foto-heading"
        aria-invalid={hasErrors || undefined}
        aria-describedby={hasErrors ? "field-photo-error" : undefined}
        onChange={(event) => onInputChange(event.target.files)}
        className="sr-only"
      />

      <div
        data-testid="photo-drop"
        data-dragging={dragging || undefined}
        {...dropHandlers}
        className={`overflow-hidden rounded-[20px] border bg-file-container transition-colors data-dragging:border-2 data-dragging:border-dashed data-dragging:border-match-primary ${
          hasErrors ? "border-file-error" : "border-file-outline/40"
        }`}
      >
        {/* eslint-disable @next/next/no-img-element -- Fotos sind schon WebP aus Laravel bzw. lokale blob:-Vorschau */}
        {picked ? (
          <img src={picked.previewUrl} alt={`Neues Tierfoto: ${picked.file.name}`} className={photoClasses} />
        ) : current ? (
          <img src={current.url} alt={`Aktuelles Tierfoto von ${animal.name}`} className={photoClasses} />
        ) : (
          <div className="flex h-80 flex-col items-center justify-center gap-2 p-6 text-center text-file-ink-muted">
            <AddPhotoIcon size={40} />
            <span className="text-sm leading-[21px]">Kein Foto ausgewählt</span>
          </div>
        )}
        {/* eslint-enable @next/next/no-img-element */}
      </div>

      {picked && <p className="text-xs leading-4 text-file-ink-muted">Neues Foto wird beim Speichern übernommen.</p>}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={openDialog}
          className={`${pillClasses} gap-2 px-4 py-2 text-sm leading-[18px] bg-file-secondary-container text-file-on-secondary-container hover:bg-file-surface-variant`}
        >
          <EditIcon size={18} />
          Bearbeiten
        </button>
        <button
          type="button"
          onClick={onDelete}
          className={`${pillClasses} group gap-2 border border-file-error/30 px-4 py-2 text-sm leading-[18px] bg-file-error-container text-file-on-error-container hover:bg-file-error hover:text-white`}
        >
          <DeleteIcon size={18} className="text-file-error group-hover:text-white" />
          Löschen
        </button>
      </div>

      {hasErrors && <FieldErrors id="field-photo-error" errors={errors} className="text-xs leading-4 text-file-error" />}
    </section>
  );
}
