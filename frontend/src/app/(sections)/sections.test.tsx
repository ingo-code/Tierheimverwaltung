import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AnimalsPage from "./animals/page";
import BoxesPage from "./boxes/page";
import HumansPage from "./humans/page";

describe.each([
  ["/animals", AnimalsPage, "Tier"],
  ["/boxes", BoxesPage, "Box"],
  ["/humans", HumansPage, "Mensch"],
])("%s", (_route, Page, title) => {
  it(`shows the "${title}" placeholder`, () => {
    render(<Page />);

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText("Kommt bald")).toBeInTheDocument();
  });
});
