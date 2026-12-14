import { type ReactNode, Suspense } from "react";
import type { ApiActor } from "@/lib/api/client";
import { requireRole } from "@/lib/auth/viewer";

type GateProps = {
  role: ApiActor;
  /** Wohin die andere Rolle stattdessen kommt. */
  otherwise: string;
  children: ReactNode;
};

/** Seiteninhalt nur für Personal. Der Schutz der Daten selbst liegt in Laravel (Token mit Ability „staff“). */
export function StaffOnly({ otherwise = "/login", children }: { otherwise?: string; children: ReactNode }) {
  return <RoleGate role="staff" otherwise={otherwise}>{children}</RoleGate>;
}

/** Seiteninhalt nur für Interessent:innen; Personal kommt zur Tier-Übersicht. */
export function AdopterOnly({ children }: { children: ReactNode }) {
  return <RoleGate role="adopter" otherwise="/animals">{children}</RoleGate>;
}

function RoleGate(props: GateProps) {
  return (
    // Das Cookie gibt es erst beim Aufruf → dynamischer Teil in Suspense
    <Suspense fallback={<p className="p-8 text-body-md text-ink-muted">Wird geladen …</p>}>
      <Gate {...props} />
    </Suspense>
  );
}

async function Gate({ role, otherwise, children }: GateProps) {
  await requireRole(role, otherwise);
  return children;
}
