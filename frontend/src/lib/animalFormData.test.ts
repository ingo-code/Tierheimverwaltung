import { describe, expect, it } from "vitest";
import { animalPayload, formValues } from "./animalFormData";

function formData(entries: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const photo = new File(["bild"], "luna.jpg", { type: "image/jpeg" });
const noFile = new File([], "", { type: "application/octet-stream" }); // leeres Dateifeld des Browsers

describe("animalPayload", () => {
  it("forwards the text fields, the estimate as 1/0 and a chosen photo", () => {
    const payload = animalPayload(
      formData({ species: "cat", name: "Luna", breed: "EKH", sex: "female", color: "", birth_date: "", weight_kg: "4.2", birth_date_estimated: "on", photo, other: "x" }),
    );

    const { photo: sent, ...fields } = Object.fromEntries(payload.entries());
    expect(fields).toEqual({
      species: "cat",
      name: "Luna",
      breed: "EKH",
      sex: "female",
      color: "",
      birth_date: "",
      weight_kg: "4.2",
      birth_date_estimated: "1",
    });
    expect((sent as File).name).toBe("luna.jpg");
  });

  it("sends an unchecked estimate as 0 and leaves out an empty file input", () => {
    const payload = animalPayload(formData({ name: "Luna", photo: noFile }));

    expect(payload.get("birth_date_estimated")).toBe("0");
    expect(payload.has("photo")).toBe(false);
  });
});

describe("formValues", () => {
  it("keeps only text values so the form can be refilled after an error", () => {
    expect(formValues(formData({ name: "Luna", photo }))).toEqual({ name: "Luna" });
  });
});
