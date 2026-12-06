import { HealthBox } from "./HealthBox";
import type { DeckCard } from "./types";

/** Reine Anzeige einer Tierkarte (code.html: .card-image-wrap + .card-body). */
export function AnimalCard({ card }: { card: DeckCard }) {
  return (
    <>
      <div className="relative h-[270px] w-full shrink-0 overflow-hidden bg-deck-photo" data-testid="card-photo">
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
      <div className="flex flex-1 flex-col justify-between bg-white px-[22px] pt-5 pb-[22px]">
        <div>
          <h2 className="mb-3 text-2xl leading-[1.2] font-bold tracking-[-0.02em] text-deck-ink">{card.name}</h2>
          <dl className="flex flex-col gap-2">
            <MetaRow label="Rasse" value={card.breed} />
            {card.enclosure && <MetaRow label="Gehege" value={card.enclosure.label} />}
          </dl>
        </div>
        <HealthBox health={card.health} />
      </div>
    </>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm leading-[1.4]">
      <dt className="shrink-0 font-medium text-deck-label">{label}</dt>
      <dd className="text-right font-semibold text-deck-value">{value}</dd>
    </div>
  );
}
