import { describe, expect, test } from "bun:test";
import { resolveTrustedCheckoutOrigin } from "../src/lib/checkout-origin.server";

describe("payment return origin validation", () => {
  test("accepts the published and preview storefront origins", () => {
    expect(
      resolveTrustedCheckoutOrigin("https://mayandco-boutique.lovable.app/checkout", false),
    ).toBe("https://mayandco-boutique.lovable.app");
    expect(
      resolveTrustedCheckoutOrigin(
        "https://id-preview--2fc5a22-c8de-4423-9bf4-67def2ee412b.lovable.app/checkout",
        false,
      ),
    ).toBe("https://id-preview--2fc5a22-c8de-4423-9bf4-67def2ee412b.lovable.app");
  });

  test("rejects caller-controlled and lookalike origins", () => {
    expect(() => resolveTrustedCheckoutOrigin("https://attacker.example", false)).toThrow();
    expect(() =>
      resolveTrustedCheckoutOrigin("https://mayandco-boutique.lovable.app.attacker.example", false),
    ).toThrow();
    expect(() => resolveTrustedCheckoutOrigin("http://mayandco-boutique.lovable.app", false)).toThrow();
  });

  test("allows only the local development server when development is enabled", () => {
    expect(resolveTrustedCheckoutOrigin("http://localhost:8080/checkout", true)).toBe(
      "http://localhost:8080",
    );
    expect(() => resolveTrustedCheckoutOrigin("http://localhost:8080/checkout", false)).toThrow();
    expect(() => resolveTrustedCheckoutOrigin("http://localhost:3000/checkout", true)).toThrow();
  });

  test("rejects invalid URLs", () => {
    expect(() => resolveTrustedCheckoutOrigin("not a url", false)).toThrow();
  });
});