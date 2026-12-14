import type { Metadata } from "next";
import { StaffOnly } from "@/components/auth/RoleGate";
import { StaffRequests } from "@/components/staff/StaffRequests";
import { ButtonLink } from "@/components/ui/Button";
import { listStaffRequests } from "@/lib/api/staffRequests";
import { approveStaffAction, rejectStaffAction } from "./actions";

export const metadata: Metadata = { title: "Personal freigeben" };

/** Personal: selbst registrierte Personal-Konten freigeben oder ablehnen. */
export default function StaffAccountsPage() {
  return (
    <StaffOnly>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-display-mobile text-forest lg:text-display">Personal freigeben</h1>
        <ButtonLink href="/animals" variant="ghost">
          ← Zur Übersicht
        </ButtonLink>
      </header>
      <p className="mb-6 text-body-md text-ink-muted">
        Gib nur Personen frei, die du kennst: Danach dürfen sie alles, was du auch darfst. Die E-Mail-Adresse ist nicht geprüft.
      </p>
      <RequestsLoader />
    </StaffOnly>
  );
}

async function RequestsLoader() {
  return <StaffRequests requests={await listStaffRequests()} approve={approveStaffAction} reject={rejectStaffAction} />;
}
