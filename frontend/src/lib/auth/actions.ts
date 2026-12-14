"use server";

import { redirect } from "next/navigation";
import type { LoginFormState } from "@/components/auth/LoginForm";
import type { RegisterFormState } from "@/components/auth/RegisterForm";
import { logIn, logOutAdopter, register, type Session } from "@/lib/api/account";
import { ApiError, type FieldErrors } from "@/lib/api/client";
import { logOutStaff } from "@/lib/api/staffAuth";
import { clearToken, storeToken } from "./sessionToken";
import { getAccountRole } from "./viewer";

const tooManyAttempts: FieldErrors = { email: ["Zu viele Versuche. Bitte eine Minute warten."] };

/** Anmelden, für Personal und Interessent:innen. Geprüft wird in Laravel; das Passwort geht nie zurück ins Formular. */
export async function logInAction(_previous: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const email = text(formData, "email");
  const result = await unlessLimited(logIn(email, text(formData, "password")));
  if (!result.ok) return { errors: result.errors, email };

  return openSession(result.data);
}

/** Registrieren. Interessent:innen sind sofort angemeldet, Personal wartet auf Freigabe. */
export async function registerAction(_previous: RegisterFormState, formData: FormData): Promise<RegisterFormState> {
  const values = {
    first_name: text(formData, "first_name"),
    last_name: text(formData, "last_name"),
    email: text(formData, "email"),
    is_staff: formData.has("is_staff"), // Schalter aus = Feld fehlt
  };
  const result = await unlessLimited(
    register({
      ...values,
      password: text(formData, "password"),
      password_confirmation: text(formData, "password_confirmation"),
    }),
  );
  if (!result.ok) return { status: "editing", errors: result.errors, values };

  const { role, token } = result.data;
  if (token === null) return { status: "awaiting_approval" };
  return openSession({ role, token });
}

/** Abmelden klappt immer: Das Cookie verschwindet auch, wenn Laravel das Token nicht (mehr) kennt. */
export async function logOutAction(): Promise<void> {
  const role = (await getAccountRole().catch(() => null)) ?? "staff";
  try {
    await (role === "staff" ? logOutStaff() : logOutAdopter());
  } catch (error) {
    console.error(error);
  }
  await clearToken(role);
  redirect("/");
}

async function openSession({ role, token }: Session): Promise<never> {
  await storeToken(role, token);
  // Ein altes Personal-Cookie hätte sonst Vorrang vor der neuen Anmeldung
  if (role === "adopter") await clearToken("staff");
  redirect(role === "staff" ? "/animals" : "/matching");
}

async function unlessLimited<T>(request: Promise<T>): Promise<T | { ok: false; errors: FieldErrors }> {
  try {
    return await request;
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 429)) throw error;
    return { ok: false, errors: tooManyAttempts };
  }
}

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "");
}
