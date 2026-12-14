import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  it("shows Laravel's error and keeps the email", async () => {
    const action = vi.fn(async (_state: unknown, data: FormData) => ({
      errors: { email: ["Diese Zugangsdaten sind ungültig."] },
      email: String(data.get("email")),
    }));
    render(<LoginForm action={action} />);

    fireEvent.change(screen.getByLabelText(/^E-Mail/), { target: { value: "mara@tierheim.test" } });
    fireEvent.change(screen.getByLabelText(/^Passwort/), { target: { value: "falsch" } });
    fireEvent.click(screen.getByRole("button", { name: "Anmelden" }));

    expect(await screen.findByText("Diese Zugangsdaten sind ungültig.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^E-Mail/)).toHaveValue("mara@tierheim.test");
    expect(screen.getByLabelText(/^Passwort/)).toHaveAttribute("type", "password");
  });
});
