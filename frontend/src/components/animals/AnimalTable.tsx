import type { Animal } from "@/lib/api/animals";

type AnimalTableProps = {
  animals: Animal[];
};

const columns = ["Name", "Tierart", "Rasse", "Geschlecht", "Alter"] as const;

/** Schlichte Bestandsliste (Übergang bis zum Tierslider, TS-F1). Nur Darstellung. */
export function AnimalTable({ animals }: AnimalTableProps) {
  if (animals.length === 0) {
    return (
      <p className="rounded-md bg-surface p-10 text-center text-body-md text-ink-muted shadow-card">
        Noch keine Tiere erfasst.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md bg-surface shadow-card">
      <table className="w-full min-w-[640px] text-left text-body-md">
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th key={column} scope="col" className="px-6 py-4 text-label-sm uppercase text-ink-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {animals.map((animal) => (
            <tr key={animal.id} className="border-b border-line last:border-0">
              <th scope="row" className="px-6 py-4 text-title-md text-ink">
                {animal.name}
              </th>
              <td className="px-6 py-4">{animal.species_label}</td>
              <td className="px-6 py-4">{animal.breed}</td>
              <td className="px-6 py-4">{animal.sex_label}</td>
              <td className="px-6 py-4 tabular-nums">{animal.age_label ?? "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
