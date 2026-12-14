import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { ButtonLink } from "@/components/ui/Button";
import { logInAction } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Anmelden" };

/** Ein Login für Personal und Interessent:innen. Zum Matchen braucht es kein Konto (docs/Global/rollen-in-der-oberflaeche.md). */
export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="mb-8 font-serif text-display-mobile text-forest lg:text-display">Anmelden</h1>
      <LoginForm action={logInAction} />
      <p className="mt-6 flex flex-wrap items-center justify-center gap-3 text-body-md text-ink-muted">
        Noch kein Konto?
        <ButtonLink href="/register" variant="ghost">
          Registrieren
        </ButtonLink>
      </p>
    </div>
  );
}
