import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MatchScreen } from "@/components/matching/MatchScreen";
import { listUnseenMatches } from "@/lib/api/matching";
import { markSeenAction, sendMessageAction } from "./actions";

export const metadata: Metadata = { title: "Es ist ein Match" };

/** F27: ungesehene, bestätigte Matches nacheinander – der älteste zuerst. */
export default function MatchPage() {
  return (
    <Suspense>
      <CurrentMatch />
    </Suspense>
  );
}

async function CurrentMatch() {
  const [match] = await listUnseenMatches();
  if (!match) redirect("/matching");

  return (
    <MatchScreen
      key={match.id}
      match={match}
      markSeen={markSeenAction}
      sendMessage={sendMessageAction.bind(null, match.id)}
    />
  );
}
