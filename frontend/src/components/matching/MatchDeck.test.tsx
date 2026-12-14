import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicAnimalCard } from "@/lib/api/matching";
import type { SaveContact } from "./ContactDialog";
import { MatchDeck, type SwipeResult } from "./MatchDeck";

vi.mock("@/lib/hooks/usePrefersReducedMotion", () => ({ usePrefersReducedMotion: () => true }));

function card(id: number, name: string): PublicAnimalCard {
  return { id, name, breed: "Beagle", species: "dog", photo_url: null, health: { status: "healthy", label: "Gesund" }, water_need: { label: "1 l" } };
}

/** Wie Laravel: Likes gehen erst, wenn Kontaktdaten da sind. */
function renderAsGuest(save?: SaveContact) {
  let known = false;
  const swipe = vi.fn(async (_id: number, decision: string): Promise<SwipeResult> =>
    known || decision === "pass" ? { ok: true } : { ok: false, needsContact: true },
  );
  const saveContact = vi.fn<SaveContact>(
    save ??
      (async () => {
        known = true;
        return { errors: {}, values: {} };
      }),
  );
  render(<MatchDeck initialCards={[card(1, "Balu"), card(2, "Luna")]} initialCursor={null} loadMore={vi.fn()} swipe={swipe} saveContact={saveContact} />);
  return { swipe, saveContact };
}

const like = () => fireEvent.click(screen.getByRole("button", { name: "Interessiert" }));

describe("MatchDeck", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lets guests pass without asking anything", async () => {
    const { swipe } = renderAsGuest();

    fireEvent.click(screen.getByRole("button", { name: "Passt nicht" }));

    await waitFor(() => expect(swipe).toHaveBeenCalledWith(1, "pass"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("asks once at the first like, then saves that like and all further ones", async () => {
    const { swipe, saveContact } = renderAsGuest();

    like();
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Name/), { target: { value: "Mia" } });
    fireEvent.change(within(dialog).getByLabelText(/^E-Mail/), { target: { value: "mia@example.test" } });
    expect(within(dialog).getByLabelText(/^Foto/)).not.toBeRequired();
    fireEvent.click(within(dialog).getByRole("button", { name: "Interesse senden" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(saveContact.mock.calls[0][1].get("email")).toBe("mia@example.test");
    await waitFor(() => expect(swipe).toHaveBeenCalledTimes(2));
    expect(swipe).toHaveBeenLastCalledWith(1, "like");

    like();
    await waitFor(() => expect(swipe).toHaveBeenLastCalledWith(2, "like"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("puts the card back without an error when the guest cancels", async () => {
    renderAsGuest();

    like();
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Abbrechen" }));

    expect(await screen.findByRole("article", { name: "Balu" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the dialog open with Laravel's message and the entered name", async () => {
    renderAsGuest(async (_state, data) => ({ errors: { email: ["Bitte E-Mail angeben."] }, values: { name: String(data.get("name")) } }));

    like();
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Name/), { target: { value: "Mia" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Interesse senden" }));

    expect(await within(dialog).findByText("Bitte E-Mail angeben.")).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/^Name/)).toHaveValue("Mia");
  });
});
