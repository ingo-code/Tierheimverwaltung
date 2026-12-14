"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import type { CursorPage } from "@/lib/api/cursor";
import type { Decision } from "@/lib/api/matching";
import { AnimalCard } from "./AnimalCard";
import type { DeckCard, SwipeDirection } from "./types";
import { dragTransform, useSwipe, type DragOffset } from "./useSwipe";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

/** DESIGN.md → Motion */
export const CARD_SWIPE_MS = 320;
const CARD_SNAP_MS = 280;
/** F12: Nachladen, sobald nur noch so viele Karten übrig sind */
const PRELOAD_WHEN_LEFT = 3;

export const ERROR_TEXT = "Tierdaten konnten nicht geladen werden";

const ARROW_LABELS = {
  browse: { left: "Vorheriges Tier", right: "Nächstes Tier" },
  match: { left: "Passt nicht", right: "Interessiert" }, // F21
} as const;

const DECISIONS: Record<SwipeDirection, Decision> = { left: "pass", right: "like" };

type Props<T extends DeckCard> = {
  /** browse = Personal blättert vor/zurück; match = Interessent:in entscheidet (Like/Pass) */
  mode: "browse" | "match";
  initialCards: T[];
  initialCursor: string | null;
  loadMore: (cursor: string) => Promise<CursorPage<T>>;
  /** nur im match-Modus: ok=false → Karte kommt zurück, mit Fehlertext außer bei cancelled (selbst abgebrochen) */
  decide?: (animalId: number, decision: Decision) => Promise<{ ok: boolean; cancelled?: boolean }>;
};

type Failure = { kind: "load" } | { kind: "decision"; direction: SwipeDirection };

/** Kartenstapel aus docs/design/Tierslider/code.html – nur Darstellung und Gesten, keine Fachlogik. */
export function CardDeck<T extends DeckCard>({ mode, initialCards, initialCursor, loadMore, decide }: Props<T>) {
  const [cards, setCards] = useState(initialCards);
  const [cursor, setCursor] = useState(initialCursor);
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<SwipeDirection | null>(null);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const loadingRef = useRef(false);

  // Aktueller Stand für zeitverzögerte Abläufe (Animation, Server-Antwort) – sonst veraltete Closures
  const latest = useRef({ cards, cursor });
  useEffect(() => {
    latest.current = { cards, cursor };
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const top = cards[index];
  const visible = cards.slice(index, index + 3);
  const canGoBack = mode === "browse" && index > 0;

  async function fetchMore() {
    const from = latest.current.cursor;
    if (!from || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const page = await loadMore(from);
      setCards((current) => [...current, ...page.data]);
      setCursor(page.nextCursor);
      setFailure(null);
    } catch {
      setFailure({ kind: "load" });
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  function finish(direction: SwipeDirection, position: number) {
    setLeaving(null);

    const nextIndex = mode === "browse" && direction === "left" ? position - 1 : position + 1;
    setIndex(nextIndex);
    if (latest.current.cards.length - nextIndex <= PRELOAD_WHEN_LEFT) void fetchMore();

    if (mode === "match" && decide) {
      const card = latest.current.cards[position];
      const putBack = (reason: Failure | null) => {
        setIndex(position);
        setFailure(reason);
      };
      const failed: Failure = { kind: "decision", direction };
      decide(card.id, DECISIONS[direction])
        .then((result) => (result.ok ? setFailure(null) : putBack(result.cancelled ? null : failed)))
        .catch(() => putBack(failed));
    }
  }

  function slideOut(direction: SwipeDirection) {
    if (leaving) return;
    if (direction === "left" && mode === "browse" && !canGoBack) return;

    // Leerzustand: zurückblättern ohne Animation, nach vorne gibt es nichts
    if (!top) {
      if (direction === "left" && mode === "browse") setIndex(index - 1);
      return;
    }

    if (reducedMotion) {
      finish(direction, index);
      return;
    }
    setLeaving(direction);
    const position = index;
    timer.current = setTimeout(() => finish(direction, position), CARD_SWIPE_MS);
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [role=dialog]")) return;
    if (event.key === "ArrowLeft") slideOut("left");
    if (event.key === "ArrowRight") slideOut("right");
  });

  useEffect(() => {
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const { offset, handlers } = useSwipe({ onSwipe: slideOut, disabled: leaving !== null });

  function retry() {
    if (failure?.kind === "decision") slideOut(failure.direction);
    else void fetchMore();
  }

  const labels = ARROW_LABELS[mode];

  // Bühne = Container (cqw): Karte min(360px, 100cqw − 2·(40px Pfeil + 8px Abstand)); cqw zählt ohne die 24px Bühnenrand, F15/F25.
  // Handy: Pfeile 40px direkt neben der Karte; ab md 48px am Bühnenrand wie in code.html.

  return (
    <div className="@container relative flex w-full items-center justify-center gap-2 overflow-hidden bg-deck-stage px-6 py-10 select-none md:px-0">
      <DeckArrow side="left" label={labels.left} onClick={() => slideOut("left")} disabled={mode === "browse" && !canGoBack} />

      <div className="relative aspect-[360/500] w-[min(360px,100cqw-96px)] shrink-0 md:w-[360px]" aria-live="polite">
        {visible.map((card, offsetInStack) => (
          <article
            key={card.id}
            aria-hidden={offsetInStack > 0}
            aria-label={offsetInStack === 0 ? card.name : undefined}
            className={`@container absolute inset-0 flex flex-col overflow-hidden rounded-[24px] border border-[rgb(24_24_27/0.07)] bg-white shadow-deck-card will-change-transform ${
              offsetInStack === 0 ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"
            }`}
            style={cardStyle(offsetInStack, { drag: offset, leaving, reducedMotion })}
            {...(offsetInStack === 0 ? handlers : {})}
          >
            {/* Intern (browse) führt der Gesundheitsstatus zur Tierakte, im öffentlichen Matching nicht */}
            <AnimalCard card={card} detailHref={mode === "browse" ? `/animals/${card.id}` : undefined} />
          </article>
        ))}

        {!top && (
          <div className="flex size-full items-center justify-center rounded-[24px] border border-dashed border-[rgb(24_24_27/0.12)] p-8 text-center text-sm font-medium text-deck-label">
            {loading ? "Weitere Tiere werden geladen …" : "Keine weiteren Tiere"}
          </div>
        )}
      </div>

      <DeckArrow side="right" label={labels.right} onClick={() => slideOut("right")} disabled={!top} />

      {failure && (
        <p role="alert" className="absolute bottom-3 left-1/2 -translate-x-1/2 text-sm font-medium text-deck-ailment-ink">
          {ERROR_TEXT} –{" "}
          <button type="button" onClick={retry} className="focus-ring underline underline-offset-2">
            erneut versuchen
          </button>
        </p>
      )}
    </div>
  );
}

const STACK: { transform: string; opacity: number; zIndex: number }[] = [
  { transform: "translate3d(0, 0, 0) rotate(0deg)", opacity: 1, zIndex: 20 },
  { transform: "scale(0.95) translateY(14px)", opacity: 0.92, zIndex: 10 },
  { transform: "scale(0.9) translateY(28px)", opacity: 0.6, zIndex: 5 },
];

/** Position im Stapel → Stil (Werte aus code.html: .is-top / .is-next / .is-back / slideOut). */
export function cardStyle(
  offsetInStack: number,
  { drag, leaving, reducedMotion }: { drag: DragOffset | null; leaving: SwipeDirection | null; reducedMotion: boolean },
): CSSProperties {
  const transition = (ms: number) => (reducedMotion ? "none" : `transform ${ms}ms var(--ease-deck), opacity 300ms ease`);
  const base = { ...STACK[offsetInStack], transition: transition(CARD_SWIPE_MS) };

  if (offsetInStack === 0) {
    if (leaving) {
      const sign = leaving === "right" ? 1 : -1;
      return { ...base, transform: `translate3d(${sign * 460}px, 24px, 0) rotate(${sign * 18}deg)`, opacity: 0 };
    }
    if (drag) return { ...base, transform: dragTransform(drag), transition: "none" };
    return { ...base, transition: transition(CARD_SNAP_MS) };
  }

  // Während die oberste Karte hinausfliegt, rückt die nächste nach
  if (offsetInStack === 1 && leaving) return { ...base, transform: "scale(1) translateY(0)", opacity: 1 };
  return base;
}

function DeckArrow({
  side,
  label,
  onClick,
  disabled,
}: {
  side: SwipeDirection;
  label: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`focus-ring relative z-30 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgb(24_24_27/0.08)] bg-white text-deck-ink shadow-deck-arrow transition-[scale,background-color,box-shadow] duration-[180ms] ease-deck hover:scale-[1.06] hover:bg-deck-arrow-hover hover:shadow-deck-arrow-hover active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100 md:absolute md:top-1/2 md:size-12 md:-translate-y-1/2 ${
        side === "left" ? "md:left-[18px]" : "md:right-[18px]"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
        aria-hidden="true"
      >
        <polyline points={side === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"} />
      </svg>
    </button>
  );
}
