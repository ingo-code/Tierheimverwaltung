import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField, inputClasses } from "./FormField";

describe("FormField", () => {
  it("connects label and input", () => {
    render(
      <FormField label="Name" name="name">
        {(field) => <input {...field} className={inputClasses} />}
      </FormField>,
    );

    const input = screen.getByLabelText("Name");
    expect(input).toHaveAttribute("name", "name");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("shows the error message and marks the input invalid", () => {
    render(
      <FormField label="Name" name="name" error="The name field is required.">
        {(field) => <input {...field} />}
      </FormField>,
    );

    const input = screen.getByLabelText("Name");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("The name field is required.");
  });

  it("marks required fields in the label", () => {
    render(
      <FormField label="Name" name="name" required>
        {(field) => <input {...field} />}
      </FormField>,
    );

    expect(screen.getByLabelText(/Name/)).toBeRequired();
    expect(screen.getByText("*")).toBeInTheDocument();
  });
});
