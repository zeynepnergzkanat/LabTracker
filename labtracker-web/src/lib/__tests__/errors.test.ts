import { describe, expect, it } from "vitest";
import { AxiosError } from "axios";
import { getErrorMessage, getFieldErrors } from "../errors";

function badRequest(data: unknown) {
  return new AxiosError("x", "400", undefined, undefined, {
    status: 400,
    data,
    statusText: "",
    headers: {},
    config: {} as never,
  });
}

describe("getFieldErrors", () => {
  it("PascalCase anahtarları camelCase yapar", () => {
    const err = badRequest({ errors: { ApplicantName: ["Ad zorunludur."] } });
    expect(getFieldErrors(err)).toEqual({ applicantName: "Ad zorunludur." });
  });

  it("alana bağlı olmayan hatayı _form'a yazar", () => {
    const err = badRequest({ errors: { "": ["Genel hata"] } });
    expect(getFieldErrors(err)._form).toBe("Genel hata");
  });
});

describe("getErrorMessage", () => {
  it("sunucunun message alanını döndürür", () => {
    expect(getErrorMessage(badRequest({ message: "Hatalı" }))).toBe("Hatalı");
  });
});
