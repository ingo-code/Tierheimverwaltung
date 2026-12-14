import type { Metadata } from "next";
import { StaffOnly } from "@/components/auth/RoleGate";
import { IncomingMatches } from "@/components/matches/IncomingMatches";
import { ButtonLink } from "@/components/ui/Button";
import { listNewMatches } from "@/lib/api/matches";
import { confirmMatchAction } from "./actions";

export const metadata: Metadata = { title: "Match freischalten" };

/** Personal: eingegangene Likes ansehen und freischalten (F23, F34). */
export default function MatchesPage() {
  return (
    <StaffOnly>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">Match freischalten</h1>
        <ButtonLink href="/animals" variant="ghost">
          ← Zur Übersicht
        </ButtonLink>
      </header>
      <MatchesLoader />
    </StaffOnly>
  );
}

async function MatchesLoader() {
  return <IncomingMatches matches={await listNewMatches()} confirm={confirmMatchAction} />;
}
