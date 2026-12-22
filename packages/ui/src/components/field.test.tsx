import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { Field, FieldDescription, FieldError, FieldLabel } from "#/components/field.tsx";
import { Input } from "#/components/input.tsx";

afterEach(cleanup);

/** The text that a screen reader adds to the name of a control. */
function descriptionOf(control: HTMLElement) {
  const ids = control.getAttribute("aria-describedby")?.split(" ") ?? [];
  return ids.map((id) => document.getElementById(id)?.textContent);
}

function EmailField({ error }: { error?: string }) {
  return (
    <Field name="email" invalid={Boolean(error)}>
      <FieldLabel>Email</FieldLabel>
      <Input type="email" />
      <FieldDescription>Your work address.</FieldDescription>
      <FieldError>{error}</FieldError>
    </Field>
  );
}

test("connects a control to its label and description", () => {
  render(<EmailField />);

  const input = screen.getByLabelText("Email");
  expect(input.getAttribute("name")).toBe("email");
  expect(input.getAttribute("aria-invalid")).not.toBe("true");
  expect(descriptionOf(input)).toEqual(["Your work address."]);
});

test("connects a control to its error", () => {
  render(<EmailField error="Unknown address." />);

  const input = screen.getByLabelText("Email");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(descriptionOf(input)).toEqual(["Your work address.", "Unknown address."]);
});
