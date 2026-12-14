import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { ButtonLink } from "@/components/ui/Button";
import { registerAction } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Registrieren" };

export default function RegisterPage() {
  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="mb-8 font-serif text-display-mobile text-forest lg:text-display">Registrieren</h1>
      <RegisterForm action={registerAction} />
      <p className="mt-6 flex flex-wrap items-center justify-center gap-3 text-body-md text-ink-muted">
        Schon registriert?
        <ButtonLink href="/login" variant="ghost">
          Anmelden
        </ButtonLink>
      </p>
    </div>
  );
}
