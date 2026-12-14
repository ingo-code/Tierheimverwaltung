import Link from "next/link";
import { logOutAction } from "@/lib/auth/actions";
import { getAccountRole } from "@/lib/auth/viewer";

const linkClasses =
  "focus-ring inline-flex min-h-12 items-center rounded-full px-4 text-label-md text-ink transition-colors hover:bg-forest/8";

/** Rechts in der TopNav: Anmelden bzw. Abmelden (Personal und Interessent:innen mit Konto). */
export async function AccountMenu() {
  // Ist die API nicht erreichbar, meldet das die Seite selbst – die Navigation soll trotzdem stehen bleiben
  const role = await getAccountRole().catch(() => "unknown" as const);
  if (role === "unknown") return null;

  return role !== null ? (
    <form action={logOutAction}>
      <button type="submit" className={linkClasses}>
        Abmelden
      </button>
    </form>
  ) : (
    <Link href="/login" className={linkClasses}>
      Anmelden
    </Link>
  );
}
