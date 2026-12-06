"use client";

import { useActionState } from "react";
import type { FieldErrors } from "@/lib/api/client";

export const MESSAGE_MAX_LENGTH = 2000;

export type MessageState = { status: "idle" | "sent"; errors: FieldErrors; text: string };

export const initialMessageState: MessageState = { status: "idle", errors: {}, text: "" };

type Props = {
  action: (previous: MessageState, formData: FormData) => Promise<MessageState>;
  onClose: () => void;
};

/** F30: Nachricht ans Tierheim. Geprüft wird in Laravel – das Formular zeigt nur dessen Fehler an. */
export function MessageForm({ action, onClose }: Props) {
  const [state, formAction, pending] = useActionState(action, initialMessageState);
  const error = state.errors.text?.[0];

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col gap-2 rounded-[24px] bg-match-primary-container p-6 text-center">
        <p className="font-match-display text-base leading-[22px] font-semibold">Deine Nachricht ist unterwegs.</p>
        <p className="text-sm leading-[21px] text-match-on-container">Das Tierheim antwortet dir per E-Mail.</p>
        <button type="button" onClick={onClose} className="mt-2 text-sm underline underline-offset-2">
          Zurück
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label htmlFor="match-message" className="text-sm leading-[18px] tracking-[0.1px]">
        Deine Nachricht an das Tierheim
      </label>
      <textarea
        id="match-message"
        name="text"
        required
        maxLength={MESSAGE_MAX_LENGTH}
        rows={5}
        defaultValue={state.text}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "match-message-error" : undefined}
        className="w-full resize-none rounded-[16px] bg-white p-4 text-sm leading-[21px] text-match-primary outline-none focus-visible:ring-2 focus-visible:ring-match-on-container"
      />
      {error && (
        <p id="match-message-error" role="alert" className="text-sm text-match-on-container">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-white px-6 py-4 text-sm leading-[18px] tracking-[0.1px] text-match-primary shadow-md transition-transform duration-[120ms] ease-out hover:bg-match-surface-low active:scale-95 disabled:opacity-60"
        >
          {pending ? "Wird gesendet …" : "Senden"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full border border-white/40 px-6 py-4 text-sm leading-[18px] tracking-[0.1px] transition-transform duration-[120ms] ease-out hover:bg-match-primary-container active:scale-95"
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
