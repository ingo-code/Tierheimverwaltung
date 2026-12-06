import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MESSAGE_MAX_LENGTH, MessageForm, type MessageState } from "./MessageForm";

describe("MessageForm", () => {
  it("requires a text of at most 2000 characters", () => {
    render(<MessageForm action={vi.fn()} onClose={vi.fn()} />);

    const textarea = screen.getByLabelText("Deine Nachricht an das Tierheim");
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAttribute("maxLength", String(MESSAGE_MAX_LENGTH));
  });

  it("shows errors from Laravel", async () => {
    const action = vi.fn(async (): Promise<MessageState> => ({
      status: "idle",
      errors: { text: ["Der Text darf maximal 2000 Zeichen haben."] },
      text: "zu lang",
    }));
    render(<MessageForm action={action} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Deine Nachricht an das Tierheim"), { target: { value: "zu lang" } });
    fireEvent.click(screen.getByRole("button", { name: "Senden" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Der Text darf maximal 2000 Zeichen haben.");
    expect(screen.getByLabelText("Deine Nachricht an das Tierheim")).toHaveValue("zu lang");
  });

  it("confirms a sent message", async () => {
    const onClose = vi.fn();
    const action = vi.fn(async (): Promise<MessageState> => ({ status: "sent", errors: {}, text: "" }));
    render(<MessageForm action={action} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText("Deine Nachricht an das Tierheim"), { target: { value: "Hallo" } });
    fireEvent.click(screen.getByRole("button", { name: "Senden" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Deine Nachricht ist unterwegs.");
    fireEvent.click(screen.getByRole("button", { name: "Zurück" }));
    expect(onClose).toHaveBeenCalled();
  });
});
