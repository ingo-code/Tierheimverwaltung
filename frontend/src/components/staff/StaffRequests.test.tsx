import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StaffRequests } from "./StaffRequests";

const requests = [{ id: 7, name: "Jana Sommer", email: "jana@example.test" }];
const approve = vi.fn(async () => true);
const reject = vi.fn(async () => {});

describe("StaffRequests", () => {
  beforeEach(() => vi.clearAllMocks());

  it("says when nobody is waiting", () => {
    render(<StaffRequests requests={[]} approve={approve} reject={reject} />);

    expect(screen.getByText("Gerade wartet niemand auf eine Freigabe.")).toBeInTheDocument();
  });

  it("approves a request", async () => {
    render(<StaffRequests requests={requests} approve={approve} reject={reject} />);

    fireEvent.click(screen.getByRole("button", { name: "Jana Sommer freigeben" }));

    await waitFor(() => expect(approve).toHaveBeenCalledWith(7));
  });

  it("does not pretend success when the request is gone", async () => {
    approve.mockResolvedValueOnce(false);
    const { rerender } = render(<StaffRequests requests={requests} approve={approve} reject={reject} />);

    fireEvent.click(screen.getByRole("button", { name: "Jana Sommer freigeben" }));
    rerender(<StaffRequests requests={[]} approve={approve} reject={reject} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Jana Sommer wurde nicht freigegeben");
  });

  it("rejects only after a confirmation", async () => {
    render(<StaffRequests requests={requests} approve={approve} reject={reject} />);

    fireEvent.click(screen.getByRole("button", { name: "Jana Sommer ablehnen" }));
    expect(reject).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Anfrage löschen" }));
    await waitFor(() => expect(reject).toHaveBeenCalledWith(7));
  });
});
