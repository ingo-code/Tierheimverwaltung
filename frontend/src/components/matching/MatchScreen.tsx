"use client";

import { useState, useTransition } from "react";
import type { ConfirmedMatch } from "@/lib/api/matching";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { ChatBubbleIcon, CloseIcon, StarIcon } from "./MatchIcons";
import { MessageForm, type MessageState } from "./MessageForm";

/** DESIGN.md → surface-exit */
export const SURFACE_EXIT_MS = 160;

type Props = {
  match: ConfirmedMatch;
  /** Match gilt als gesehen (F27) – danach zeigt die Seite den nächsten oder die Tierart-Auswahl */
  markSeen: (matchId: number) => Promise<void>;
  sendMessage: (previous: MessageState, formData: FormData) => Promise<MessageState>;
};

/** „Es ist ein Match!“ nach docs/design/Match/es_ist_ein_match.html. */
export function MatchScreen({ match, markSeen, sendMessage }: Props) {
  const [writing, setWriting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [, startTransition] = useTransition();
  const reducedMotion = usePrefersReducedMotion();
  const { animal } = match;

  function dismiss() {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => startTransition(() => markSeen(match.id)), reducedMotion ? 0 : SURFACE_EXIT_MS);
  }

  return (
    <div
      className={`mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-6 py-8 motion-reduce:animate-none ${
        leaving ? "animate-surface-exit" : "animate-surface-enter"
      }`}
    >
      <header className="flex items-center justify-end">
        <button
          type="button"
          aria-label="Match-Ansicht schließen"
          onClick={dismiss}
          className="inline-flex size-10 items-center justify-center rounded-full bg-match-primary-container transition-opacity duration-[120ms] ease-out hover:opacity-90"
        >
          <CloseIcon size={20} />
        </button>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-2 text-match-on-container" data-testid="stars">
            <StarIcon size={20} />
            <StarIcon size={36} className="text-white" />
            <StarIcon size={20} />
          </div>
          <h1 className="font-match-display text-[30px] leading-[36px] font-bold tracking-[-0.5px] text-balance">Es ist ein Match!</h1>
          <p className="max-w-prose text-sm leading-[21px] text-pretty text-match-on-container">
            Du und {match.headline_name} habt euch gefunden.
          </p>
        </div>

        <div className="relative flex items-center justify-center py-2">
          <Portrait src={match.adopter_photo_url} alt="Du" className="z-10 -mr-4" />
          <div className="relative z-30 flex size-12 items-center justify-center rounded-full border-4 border-match-primary bg-white text-match-primary shadow-xl">
            <StarIcon size={24} />
          </div>
          <Portrait src={animal.photo_url} alt={animal.name} className="z-20 -ml-4" />
        </div>

        <div className="flex w-full max-w-xs flex-col items-center gap-2 rounded-[24px] bg-match-primary-container px-6 py-4">
          <div className="flex flex-col items-center gap-1">
            <span className="font-match-display text-base leading-[22px] font-semibold">
              {animal.enclosure_label ? `${animal.name} · ${animal.enclosure_label}` : animal.name}
            </span>
            <span className="text-xs leading-4 tracking-[0.2px] text-match-on-container">{animal.breed}</span>
          </div>
          <HealthBadge health={animal.health} />
        </div>
      </div>

      <footer className="flex flex-col gap-2 pt-4">
        {writing ? (
          <MessageForm action={sendMessage} onClose={() => setWriting(false)} />
        ) : (
          <>
            <button
              type="button"
              onClick={() => setWriting(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-match-primary shadow-md transition-transform duration-[120ms] ease-out hover:bg-match-surface-low active:scale-95"
            >
              <ChatBubbleIcon size={20} />
              <span className="text-sm leading-[18px] tracking-[0.1px]">Nachricht senden</span>
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-6 py-4 transition-transform duration-[120ms] ease-out hover:bg-match-primary-container active:scale-95"
            >
              <span className="text-sm leading-[18px] tracking-[0.1px]">Weiter entdecken</span>
            </button>
          </>
        )}
      </footer>
    </div>
  );
}

function Portrait({ src, alt, className }: { src: string | null; alt: string; className: string }) {
  return (
    <div className={`relative size-32 rounded-full bg-white p-1 shadow-xl ${className}`}>
      {src ? (
        // Signierte bzw. bereits komprimierte Bilder aus Laravel
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full rounded-full object-animal" />
      ) : (
        <div role="img" aria-label={alt} className="size-full rounded-full bg-deck-photo" />
      )}
    </div>
  );
}

const BADGE_STYLES = {
  healthy: { badge: "bg-deck-healthy-tint text-deck-healthy-ink", dot: "bg-deck-healthy" },
  ailment: { badge: "bg-deck-ailment-tint text-deck-ailment-ink", dot: "bg-deck-ailment" },
} as const;

function HealthBadge({ health }: { health: ConfirmedMatch["animal"]["health"] }) {
  const style = BADGE_STYLES[health.status];

  return (
    <span role="status" className={`inline-flex items-center gap-2 rounded-full px-4 py-1 ${style.badge}`}>
      <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${style.dot}`} />
      <span className="text-xs leading-4 tracking-[0.2px]">{health.label}</span>
    </span>
  );
}
