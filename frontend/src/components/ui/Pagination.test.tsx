import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("links to the previous and next page", () => {
    render(<Pagination currentPage={2} lastPage={3} basePath="/animals" />);

    expect(screen.getByRole("link", { name: "Vorherige Seite" })).toHaveAttribute("href", "/animals?page=1");
    expect(screen.getByRole("link", { name: "Nächste Seite" })).toHaveAttribute("href", "/animals?page=3");
    expect(screen.getByText("Seite 2 von 3")).toBeInTheDocument();
  });

  it("disables links at the edges", () => {
    render(<Pagination currentPage={1} lastPage={2} basePath="/animals" />);

    expect(screen.queryByRole("link", { name: "Vorherige Seite" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nächste Seite" })).toBeInTheDocument();
  });

  it("hides itself when there is only one page", () => {
    const { container } = render(<Pagination currentPage={1} lastPage={1} basePath="/animals" />);

    expect(container).toBeEmptyDOMElement();
  });
});
