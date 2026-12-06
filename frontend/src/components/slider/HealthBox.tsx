import type { CardHealth } from "@/lib/api/animalCards";

/** Reine Zuordnung status → Farbe. Den Text liefert Laravel fertig. */
const STYLES: Record<CardHealth["status"], { box: string; dot: string }> = {
  healthy: {
    box: "border-deck-healthy-line bg-deck-healthy-tint text-deck-healthy-ink",
    dot: "bg-deck-healthy shadow-[0_0_0_4px_rgb(34_197_94/0.22)]",
  },
  ailment: {
    box: "border-deck-ailment-line bg-deck-ailment-tint text-deck-ailment-ink",
    dot: "bg-deck-ailment shadow-[0_0_0_4px_rgb(239_68_68/0.2)]",
  },
};

export function HealthBox({ health }: { health: CardHealth }) {
  const style = STYLES[health.status];

  return (
    <div
      data-status={health.status}
      className={`mt-3.5 flex items-center gap-[11px] rounded-[14px] border px-3.5 py-2.5 text-sm leading-[1.35] font-semibold @max-[300px]:mt-0 @max-[300px]:gap-2 @max-[300px]:px-2.5 @max-[300px]:py-1.5 @max-[300px]:text-xs ${style.box}`}
    >
      <span aria-hidden="true" className={`size-[13px] shrink-0 rounded-full ${style.dot}`} />
      <span>{health.label}</span>
    </div>
  );
}
