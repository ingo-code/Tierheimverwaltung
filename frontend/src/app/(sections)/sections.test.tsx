import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BoxesPage from "./boxes/page";
import HumansPage from "./humans/page";

// /animals zeigt seit Inkrement 03b die Bestandsliste (siehe components/animals).
describe.each([
  ["/boxes", BoxesPage, "Box"],
  ["/humans", HumansPage, "Mensch"],
])("%s", (_route, Page, title) => {
  it(`shows the "${title}" placeholder`, () => {
    render(<Page />);

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText("Kommt bald")).toBeInTheDocument();
  });
});
