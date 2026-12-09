"use client";

import { useFormStatus } from "react-dom";
import { pillClasses } from "@/components/ui/pillClasses";
import type { SupplyKind, SupplyLevel } from "@/lib/api/enclosures";
import { PetSuppliesIcon, RefillIcon, WaterDropIcon } from "./BoxIcons";

const KIND = {
  water: { label: "Wasser", Icon: WaterDropIcon, iconClass: "text-match-primary", barClass: "bg-match-primary" },
  food: { label: "Futter", Icon: PetSuppliesIcon, iconClass: "text-box-secondary", barClass: "bg-box-secondary" },
} as const;

type SupplyGaugeProps = {
  kind: SupplyKind;
  level: SupplyLevel;
  /** Server Action: Vorrat auf 100 % setzen. Fehlt sie (Live-Vorschau), gibt es keinen Button. */
  refill?: () => Promise<void>;
};

/** Kachel „Wasser“ bzw. „Futter“ einer Gehege-Karte: Füllstand als Balken + Button „aufgefüllt“. */
export function SupplyGauge({ kind, level, refill }: SupplyGaugeProps) {
  const { label, Icon, iconClass, barClass } = KIND[kind];

  return (
    <div className="flex flex-1 flex-col justify-between gap-2 rounded-[20px] border border-file-outline/40 bg-file-container-low p-4">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1 text-file-ink">
          <Icon size={18} className={iconClass} />
          <span className="text-sm leading-[18px] tracking-[0.1px]">{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-stitch-mono text-xs leading-4 font-medium tabular-nums text-file-ink">{level.percent}%</span>
          {refill && (
            <form action={refill}>
              <RefillButton label={label} />
            </form>
          )}
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={level.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} Vorrat ${level.percent} Prozent`}
        className="h-4 w-full overflow-hidden rounded-full bg-file-container-high"
      >
        <div
          className={`h-full rounded-full transition-all duration-[120ms] ease-out ${level.is_low ? "bg-deck-ailment" : barClass}`}
          style={{ width: `${level.percent}%` }}
        />
      </div>
    </div>
  );
}

function RefillButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={`${label} aufgefüllt`}
      title={`${label} aufgefüllt`}
      className={`${pillClasses} size-7 text-file-ink-muted hover:bg-file-container-high hover:text-file-ink disabled:opacity-50`}
    >
      <RefillIcon size={16} className={pending ? "animate-spin" : undefined} />
    </button>
  );
}
