import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroBackground } from "./HeroBackground";

describe("HeroBackground", () => {
  it("shows the image with its alt text", () => {
    render(<HeroBackground src="/images/hero-dog.jpg" alt="Golden Retriever im Wald" />);

    expect(
      screen.getByRole("img", { name: "Golden Retriever im Wald" }),
    ).toBeInTheDocument();
  });

  it("loads eagerly with high priority because it is the largest element", () => {
    render(<HeroBackground src="/images/hero-dog.jpg" alt="Hund" />);
    const image = screen.getByRole("img", { name: "Hund" });

    expect(image).toHaveAttribute("loading", "eager");
    expect(image).toHaveAttribute("fetchpriority", "high");
  });

  it("covers the whole area of its parent", () => {
    render(<HeroBackground src="/images/hero-dog.jpg" alt="Hund" />);

    expect(screen.getByRole("img", { name: "Hund" })).toHaveClass("object-cover");
  });
});
