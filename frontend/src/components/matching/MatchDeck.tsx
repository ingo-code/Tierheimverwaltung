"use client";

import { useRef, useState } from "react";
import { CardDeck } from "@/components/slider/CardDeck";
import type { CursorPage } from "@/lib/api/cursor";
import type { Decision, PublicAnimalCard } from "@/lib/api/matching";
import { ContactDialog, type SaveContact } from "./ContactDialog";

/** needsContact: Laravel kennt die Person noch nicht und braucht erst Name und E-Mail. */
export type SwipeResult = { ok: boolean; needsContact?: boolean };

type MatchDeckProps = {
  initialCards: PublicAnimalCard[];
  initialCursor: string | null;
  loadMore: (cursor: string) => Promise<CursorPage<PublicAnimalCard>>;
  swipe: (animalId: number, decision: Decision) => Promise<SwipeResult>;
  saveContact: SaveContact;
};

type Question = { answer: Promise<boolean>; resolve: (saved: boolean) => void };

/** Kartenstapel für Gäste und bekannte Personen: fragt beim ersten Interesse nach den Kontaktdaten. */
export function MatchDeck({ swipe, saveContact, ...deck }: MatchDeckProps) {
  const [asking, setAsking] = useState(false);
  const question = useRef<Question | null>(null);

  /** Öffnet den Dialog; mehrere schnelle Likes warten auf dieselbe Antwort. */
  function askForContact(): Promise<boolean> {
    if (!question.current) {
      let resolve: Question["resolve"] = () => {};
      const answer = new Promise<boolean>((done) => {
        resolve = done;
      });
      question.current = { answer, resolve };
      setAsking(true);
    }
    return question.current.answer;
  }

  function answer(saved: boolean) {
    question.current?.resolve(saved);
    question.current = null;
    setAsking(false);
  }

  async function decide(animalId: number, decision: Decision) {
    const result = await swipe(animalId, decision);
    if (!result.needsContact) return result;

    return (await askForContact()) ? swipe(animalId, decision) : { ok: false, cancelled: true };
  }

  return (
    <>
      <CardDeck mode="match" {...deck} decide={decide} />
      {asking && <ContactDialog save={saveContact} onSaved={() => answer(true)} onCancel={() => answer(false)} />}
    </>
  );
}
