import { describe, expect, it } from "vitest";

import { makingFieldDefaults, pairedDiscountKind } from "@/lib/makingPairing";

describe("pairedDiscountKind", () => {
  it("maps percent making to percent discount", () => {
    expect(pairedDiscountKind("percent")).toBe("percent");
  });

  it("maps per-gram making to fixed discount", () => {
    expect(pairedDiscountKind("per_gram")).toBe("fixed");
  });
});

describe("makingFieldDefaults", () => {
  it("uses 100 per gram and 0 fixed discount", () => {
    expect(makingFieldDefaults("per_gram")).toEqual({
      makingValue: 100,
      discountValue: 0,
      discountKind: "fixed",
    });
  });
});