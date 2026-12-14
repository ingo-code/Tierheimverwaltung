import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getAccountRole } from "@/lib/auth/viewer";
import { AccountMenu } from "./AccountMenu";

vi.mock("@/lib/auth/viewer", () => ({ getAccountRole: vi.fn() }));
vi.mock("@/lib/auth/actions", () => ({ logOutAction: vi.fn() }));
const roleMock = vi.mocked(getAccountRole);

describe("AccountMenu", () => {
  it("offers the login to visitors", async () => {
    roleMock.mockResolvedValue(null);
    render(await AccountMenu());

    expect(screen.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/login");
  });

  it.each(["staff", "adopter"] as const)("offers the logout to %s", async (role) => {
    roleMock.mockResolvedValue(role);
    render(await AccountMenu());

    expect(screen.getByRole("button", { name: "Abmelden" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("keeps the navigation alive when the API is down", async () => {
    roleMock.mockRejectedValue(new Error("down"));

    await expect(AccountMenu()).resolves.toBeNull();
  });
});
