import { HealthBox } from "./HealthBox";
import type { DeckCard } from "./types";

/** Reine Anzeige einer Tierkarte (code.html: .card-image-wrap + .card-body). */
export function AnimalCard({ card }: { card: DeckCard }) {
  return (
    <>
      {/* Foto = 270/500 der Kartenhöhe; wird es eng (Handy), schrumpft das Foto, nicht der Text */}
      <div className="relative min-h-0 w-full shrink basis-[54%] overflow-hidden bg-deck-photo" data-testid="card-photo">
        {card.photo_url && (
          // Fotos kommen bereits als WebP (max. 1200 px) aus Laravel – keine weitere Optimierung nötig
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.photo_url}
            alt={card.name}
            draggable={false}
            className="pointer-events-none block size-full object-animal"
          />
        )}
      </div>
      <div className="flex flex-1 shrink-0 flex-col justify-between gap-3 bg-white px-[22px] pt-5 pb-[22px] @max-[300px]:gap-2 @max-[300px]:px-3 @max-[300px]:pt-2.5 @max-[300px]:pb-3">
        <div>
          <h2 className="mb-3 text-2xl leading-[1.2] font-bold tracking-[-0.02em] text-deck-ink @max-[300px]:mb-1.5 @max-[300px]:text-lg">{card.name}</h2>
          <dl className="flex flex-col gap-2 @max-[300px]:gap-1">
            <MetaRow label="Rasse" value={card.breed} />
            {card.enclosure && <MetaRow label="Gehege" value={card.enclosure.label} />}
            <MetaRow label="Trinkwasser" value={card.water_need.label} />
          </dl>
        </div>
        <HealthBox health={card.health} />
      </div>
    </>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm leading-[1.4] @max-[300px]:gap-2 @max-[300px]:text-xs">
      <dt className="shrink-0 font-medium text-deck-label">{label}</dt>
      <dd className="text-right font-semibold text-deck-value">{value}</dd>
    </div>
  );
}
