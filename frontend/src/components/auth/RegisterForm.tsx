"use client";

import { useActionState } from "react";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { Switch } from "@/components/ui/Switch";
import type { FieldErrors } from "@/lib/api/client";

type RegisterValues = { first_name: string; last_name: string; email: string; is_staff: boolean };

export type RegisterFormState =
  | { status: "editing"; errors: FieldErrors; /** Zuletzt gesendet, bleibt nach einem Fehler stehen – ohne Passwort. */ values: RegisterValues }
  | { status: "awaiting_approval" };

type RegisterFormProps = {
  action: (state: RegisterFormState, formData: FormData) => Promise<RegisterFormState>;
};

const initialState: RegisterFormState = {
  status: "editing",
  errors: {},
  values: { first_name: "", last_name: "", email: "", is_staff: false },
};

const cardClasses = "flex flex-col gap-6 rounded-md bg-surface p-6 shadow-card lg:p-10";

/** Registrierung für Personal und Interessent:innen. Prüft nichts selbst – Fehler kommen aus Laravel (422). */
export function RegisterForm({ action }: RegisterFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  if (state.status === "awaiting_approval") {
    return (
      <div role="status" className={cardClasses}>
        <h2 className="font-serif text-headline-md text-forest">Danke, deine Anfrage ist da!</h2>
        <p className="text-body-md text-ink-muted">
          Jemand vom Personal muss dein Konto noch freigeben. Danach kannst du dich mit E-Mail und Passwort anmelden.
        </p>
        <ButtonLink href="/login">Zur Anmeldung</ButtonLink>
      </div>
    );
  }

  const { errors, values } = state;

  return (
    <form action={formAction} noValidate className={cardClasses}>
      <FormField label="Vorname" name="first_name" error={errors.first_name?.[0]} required>
        {(field) => <input {...field} type="text" autoComplete="given-name" defaultValue={values.first_name} className={inputClasses} />}
      </FormField>
      <FormField label="Name" name="last_name" error={errors.last_name?.[0]} required>
        {(field) => <input {...field} type="text" autoComplete="family-name" defaultValue={values.last_name} className={inputClasses} />}
      </FormField>
      <FormField label="E-Mail" name="email" error={errors.email?.[0]} required>
        {(field) => <input {...field} type="email" autoComplete="username" defaultValue={values.email} className={inputClasses} />}
      </FormField>
      <FormField label="Passwort (mindestens 10 Zeichen)" name="password" error={errors.password?.[0]} required>
        {(field) => <input {...field} type="password" autoComplete="new-password" className={inputClasses} />}
      </FormField>
      <FormField label="Passwort wiederholen" name="password_confirmation" required>
        {(field) => <input {...field} type="password" autoComplete="new-password" className={inputClasses} />}
      </FormField>
      <Switch
        name="is_staff"
        label="Ich gehöre zum Personal"
        hint="Nur jetzt wählbar. Personal-Konten gibt das Tierheim erst frei."
        defaultChecked={values.is_staff}
      />
      <button type="submit" disabled={pending} className={buttonClasses("primary")}>
        {pending ? "Wird registriert …" : "Registrieren"}
      </button>
    </form>
  );
}
