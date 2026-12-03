import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ButtonLink } from "./Button";

describe("ButtonLink", () => {
  it("renders a primary pill link", () => {
    render(<ButtonLink href="/animals/new">Tier anlegen</ButtonLink>);

    const link = screen.getByRole("link", { name: "Tier anlegen" });
    expect(link).toHaveAttribute("href", "/animals/new");
    expect(link.className).toContain("bg-forest");
  });
});
