import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RegisterForm, type RegisterFormState } from "./RegisterForm";

describe("RegisterForm", () => {
  it("asks for first name, name, email, password and staff (off by default)", () => {
    render(<RegisterForm action={vi.fn()} />);

    for (const label of [/^Vorname/, /^Name/, /^E-Mail/, /^Passwort \(/, /^Passwort wiederholen/]) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
    expect(screen.getByRole("switch", { name: "Ich gehöre zum Personal" })).not.toBeChecked();
  });

  it("shows Laravel's errors and keeps the input", async () => {
    const state: RegisterFormState = {
      status: "editing",
      errors: { email: ["Für diese E-Mail-Adresse gibt es schon ein Konto."] },
      values: { first_name: "Jana", last_name: "Sommer", email: "jana@example.test", is_staff: true },
    };
    render(<RegisterForm action={async () => state} />);

    fireEvent.click(screen.getByRole("button", { name: "Registrieren" }));

    expect(await screen.findByText("Für diese E-Mail-Adresse gibt es schon ein Konto.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Vorname/)).toHaveValue("Jana");
    expect(screen.getByRole("switch")).toBeChecked();
  });

  it("tells staff that the account has to be approved first", async () => {
    render(<RegisterForm action={async () => ({ status: "awaiting_approval" })} />);

    fireEvent.click(screen.getByRole("button", { name: "Registrieren" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/muss dein Konto noch freigeben/);
    expect(screen.queryByRole("button", { name: "Registrieren" })).not.toBeInTheDocument();
  });
});
