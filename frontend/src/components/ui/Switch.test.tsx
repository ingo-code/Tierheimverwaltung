import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Switch } from "./Switch";

it("is off by default and only part of the form data when on", () => {
  render(
    <form data-testid="form">
      <Switch name="is_staff" label="Personal" hint="Nur jetzt" />
    </form>,
  );
  const toggle = screen.getByRole("switch", { name: "Personal" });
  const form = screen.getByTestId<HTMLFormElement>("form");

  expect(toggle).toHaveAccessibleDescription("Nur jetzt");
  expect(new FormData(form).has("is_staff")).toBe(false);

  fireEvent.click(toggle);
  expect(toggle).toBeChecked();
  expect(new FormData(form).has("is_staff")).toBe(true);
});
