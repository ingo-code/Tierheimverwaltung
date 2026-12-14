"use client";

import { useActionState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/ui/FormField";
import type { FieldErrors } from "@/lib/api/client";

export type LoginFormState = { errors: FieldErrors; /** Zuletzt gesendete E-Mail, bleibt nach einem Fehler stehen. */ email: string };

type LoginFormProps = {
  action: (state: LoginFormState, formData: FormData) => Promise<LoginFormState>;
};

const initialState: LoginFormState = { errors: {}, email: "" };

/** Anmeldung für Personal und Interessent:innen. Prüft nichts selbst – Fehler kommen aus Laravel (422). */
export function LoginForm({ action }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6 rounded-md bg-surface p-6 shadow-card lg:p-10">
      <FormField label="E-Mail" name="email" error={state.errors.email?.[0]} required>
        {(field) => <input {...field} type="email" autoComplete="username" defaultValue={state.email} className={inputClasses} />}
      </FormField>
      <FormField label="Passwort" name="password" error={state.errors.password?.[0]} required>
        {(field) => <input {...field} type="password" autoComplete="current-password" className={inputClasses} />}
      </FormField>
      <button type="submit" disabled={pending} className={buttonClasses("primary")}>
        {pending ? "Wird angemeldet …" : "Anmelden"}
      </button>
    </form>
  );
}
