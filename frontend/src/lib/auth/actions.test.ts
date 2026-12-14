import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RegisterFormState } from "@/components/auth/RegisterForm";
import { logIn, logOutAdopter, register } from "@/lib/api/account";
import { ApiError } from "@/lib/api/client";
import { logOutStaff } from "@/lib/api/staffAuth";
import { logInAction, logOutAction, registerAction } from "./actions";
import { clearToken, storeToken } from "./sessionToken";
import { getAccountRole } from "./viewer";

vi.mock("@/lib/api/account", () => ({ logIn: vi.fn(), register: vi.fn(), logOutAdopter: vi.fn() }));
vi.mock("@/lib/api/staffAuth", () => ({ logOutStaff: vi.fn() }));
vi.mock("./viewer", () => ({ getAccountRole: vi.fn() }));
vi.mock("./sessionToken", () => ({ storeToken: vi.fn(), clearToken: vi.fn(), readToken: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

/** Zur Laufzeit erzeugt: kein Passwort steht im Repository. */
const testPassword = crypto.randomUUID();

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

beforeEach(() => vi.resetAllMocks());

describe("logInAction", () => {
  const initial = { errors: {}, email: "" };
  const credentials = () => form({ email: "mara@tierheim.test", password: testPassword });

  it.each([
    ["staff", "/animals"],
    ["adopter", "/matching"],
  ] as const)("stores the token and opens the area for %s", async (role, area) => {
    vi.mocked(logIn).mockResolvedValue({ ok: true, data: { role, token: "1|neu" } });

    await expect(logInAction(initial, credentials())).rejects.toThrow(`REDIRECT ${area}`);
    expect(logIn).toHaveBeenCalledWith("mara@tierheim.test", testPassword);
    expect(storeToken).toHaveBeenCalledWith(role, "1|neu");
  });

  it("returns Laravel's error and the email, but never the password", async () => {
    const errors = { email: ["Diese Zugangsdaten sind ungültig."] };
    vi.mocked(logIn).mockResolvedValue({ ok: false, errors });

    await expect(logInAction(initial, credentials())).resolves.toEqual({ errors, email: "mara@tierheim.test" });
    expect(storeToken).not.toHaveBeenCalled();
  });

  it("explains the login limit", async () => {
    vi.mocked(logIn).mockRejectedValue(new ApiError(429, "zu viele"));

    const state = await logInAction(initial, credentials());

    expect(state.errors.email?.[0]).toMatch(/Zu viele Versuche/);
  });
});

describe("registerAction", () => {
  const initial: RegisterFormState = { status: "awaiting_approval" };
  const person = { first_name: "Jana", last_name: "Sommer", email: "jana@example.test" };
  const passwords = { password: testPassword, password_confirmation: testPassword };

  it("logs interested people in right away", async () => {
    vi.mocked(register).mockResolvedValue({ ok: true, data: { role: "adopter", token: "2|neu" } });

    await expect(registerAction(initial, form({ ...person, ...passwords }))).rejects.toThrow("REDIRECT /matching");
    expect(register).toHaveBeenCalledWith({ ...person, ...passwords, is_staff: false });
    expect(storeToken).toHaveBeenCalledWith("adopter", "2|neu");
  });

  it("lets staff wait for the approval without a session", async () => {
    vi.mocked(register).mockResolvedValue({ ok: true, data: { role: "staff", token: null } });

    await expect(registerAction(initial, form({ ...person, ...passwords, is_staff: "on" }))).resolves.toEqual({ status: "awaiting_approval" });
    expect(register).toHaveBeenCalledWith(expect.objectContaining({ is_staff: true }));
    expect(storeToken).not.toHaveBeenCalled();
  });

  it("returns errors and input, but never the passwords", async () => {
    const errors = { password: ["zu kurz"] };
    vi.mocked(register).mockResolvedValue({ ok: false, errors });

    await expect(registerAction(initial, form({ ...person, ...passwords }))).resolves.toEqual({
      status: "editing",
      errors,
      values: { ...person, is_staff: false },
    });
  });
});

describe("logOutAction", () => {
  it.each([
    ["staff", logOutStaff],
    ["adopter", logOutAdopter],
  ] as const)("ends the session of %s, even when Laravel refuses the token", async (role, logOut) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getAccountRole).mockResolvedValue(role);
    vi.mocked(logOut).mockRejectedValue(new ApiError(401, "unbekannt"));

    await expect(logOutAction()).rejects.toThrow("REDIRECT /");
    expect(clearToken).toHaveBeenCalledWith(role);
  });
});
