import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ComingSoon } from "./ComingSoon";

describe("ComingSoon", () => {
  it("names the section as main heading", () => {
    render(<ComingSoon title="Tier" />);

    expect(screen.getByRole("heading", { level: 1, name: "Tier" })).toBeInTheDocument();
  });

  it("says that the section is coming soon", () => {
    render(<ComingSoon title="Box" />);

    expect(screen.getByText("Kommt bald")).toBeInTheDocument();
  });
});
