import Link from "next/link";
import type { SpeciesOption } from "@/lib/api/matching";

/**
 * Titelbilder je Tierart (DESIGN.md: vom Tierheim gewählt, statische Assets in public/species/).
 * Quellen und Lizenzen: backend/database/seeders/photos/CREDITS.md. null = Platzhalterfarbe.
 */
const TITLE_IMAGES: Record<SpeciesOption["species"], string | null> = {
  dog: "/species/dog.jpg",
  cat: "/species/cat.jpg",
};

/** Großer Bild-Button der Tierart-Auswahl (tierart_auswahl.html: .choice) – die ganze Karte ist ein Link. */
export function SpeciesChoice({ option }: { option: SpeciesOption }) {
  const image = TITLE_IMAGES[option.species];

  return (
    <Link
      href={`/matching/${option.species}`}
      aria-label={`${option.label} ansehen`}
      className="relative flex w-full flex-col overflow-hidden rounded-[24px] border border-[rgb(24_24_27/0.07)] bg-white text-left text-deck-ink shadow-deck-card transition-[translate,scale,box-shadow] duration-[180ms] ease-deck hover:-translate-y-[3px] hover:scale-[1.01] hover:shadow-deck-card-hover focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-match-primary active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 md:w-[360px]"
    >
      <div className="h-[180px] w-full overflow-hidden bg-deck-photo md:h-[270px]">
        {image && (
          // Feste Titelbilder aus public/ – keine Optimierung nötig
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" draggable={false} className="block size-full object-animal" />
        )}
      </div>
      <div className="flex items-center justify-between gap-3 px-[22px] py-[18px]">
        <div>
          <div className="text-2xl leading-[1.2] font-bold tracking-[-0.02em]">{option.label}</div>
          <div className="mt-0.5 text-sm font-medium text-deck-label">
            {option.open_count > 0 ? `${option.open_count} warten auf dich` : "Gerade keine neuen Tiere"}
          </div>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[rgb(24_24_27/0.08)] bg-white shadow-deck-arrow"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
