import { describe, expect, it } from "vitest";

import { calculateScenario } from "@/lib/calculations";
import { buildScenarioColumns, computeInsights } from "@/lib/comparison";
import { defaultGlobal, sampleScenarios } from "@/lib/sampleData";
import { roundMoney } from "@/lib/currency";
import type { GlobalSettings, PricingScenario } from "@/types";

function scenario(partial: Partial<PricingScenario>): PricingScenario {
  return {
    id: "t",
    name: partial.name ?? "Test",
    description: "",
    goldRatePerGram: 10000,
    purity: "22K",
    weightGramsOverride: null,
    useGlobalWeight: true,
    useGlobalGoldRate: false,
    useGlobalMaking: false,
    useGlobalGst: true,
    gstPercent: 3,
    makingModel: "percent",
    makingValue: 10,
    discountKind: "percent",
    discountValue: 0,
    ...partial,
  };
}

const global10: GlobalSettings = defaultGlobal();

describe("calculateScenario", () => {
  it("computes percent making with percent discount", () => {
    const s = scenario({
      makingModel: "percent",
      makingValue: 10,
      discountKind: "percent",
      discountValue: 20,
    });
    const b = calculateScenario(global10, s);
    expect(b.goldValue).toBe(100000);
    expect(b.originalMakingCharge).toBe(10000);
    expect(b.discountAmount).toBe(2000);
    expect(b.netMakingCharge).toBe(8000);
    expect(b.subtotal).toBe(108000);
    expect(roundMoney(b.gstAmount)).toBe(3240);
    expect(roundMoney(b.finalPrice)).toBe(111240);
  });

  it("computes per-gram making", () => {
    const s = scenario({ makingModel: "per_gram", makingValue: 500, discountValue: 0 });
    const b = calculateScenario(global10, s);
    expect(b.originalMakingCharge).toBe(5000);
    expect(b.netMakingCharge).toBe(5000);
  });

  it("caps fixed discount at original making", () => {
    const s = scenario({
      makingModel: "per_gram",
      makingValue: 100,
      discountKind: "fixed",
      discountValue: 5000,
    });
    const b = calculateScenario(global10, s);
    expect(b.originalMakingCharge).toBe(1000);
    expect(b.discountAmount).toBe(1000);
    expect(b.netMakingCharge).toBe(0);
  });

  it("handles zero weight safely", () => {
    const g = { ...global10, weightGrams: 0 };
    const b = calculateScenario(g, scenario({}));
    expect(b.goldValue).toBe(0);
    expect(b.finalPrice).toBe(0);
    expect(b.finalPricePerGram).toBeNull();
  });

  it("uses global making when scenario is linked", () => {
    const g: GlobalSettings = {
      ...global10,
      makingModel: "per_gram",
      makingValue: 200,
      discountKind: "fixed",
      discountValue: 500,
    };
    const s = scenario({ useGlobalMaking: true, makingModel: "percent", makingValue: 99 });
    const b = calculateScenario(g, s);
    expect(b.originalMakingCharge).toBe(2000);
    expect(b.discountAmount).toBe(500);
    expect(b.netMakingCharge).toBe(1500);
  });

  it("uses scenario gst when not linked to global", () => {
    const g = { ...global10, gstPercent: 3 };
    const s = scenario({ useGlobalGst: false, gstPercent: 0 });
    const b = calculateScenario(g, s);
    expect(b.gstPercent).toBe(0);
    expect(b.gstAmount).toBe(0);
  });

  it("uses common gold rate when scenario is linked", () => {
    const g = { ...global10, referenceGoldRatePerGram: 12000 };
    const s = scenario({ useGlobalGoldRate: true, goldRatePerGram: 10000 });
    expect(calculateScenario(g, s).goldRatePerGram).toBe(12000);
    expect(calculateScenario(g, s).goldValue).toBe(120000);
  });

  it("normalized 10g matches direct 10g calculation", () => {
    const g = { ...global10, weightGrams: 8 };
    const s = scenario({ makingModel: "percent", makingValue: 12, discountValue: 10 });
    const withNorm = calculateScenario(g, s);
    const at10 = calculateScenario(g, s, { weightGrams: 10, includeNormalization: false });
    expect(roundMoney(withNorm.normalizedFinalPrice10g!)).toBe(roundMoney(at10.finalPrice));
  });
});

describe("computeInsights", () => {
  it("reports savings vs most expensive", () => {
    const columns = buildScenarioColumns(global10, sampleScenarios());
    const insights = computeInsights(columns);
    expect(insights.lowestFinalPrice).not.toBeNull();
    expect(insights.mostExpensiveFinal).not.toBeNull();
    expect(insights.priceSpread).toBeGreaterThan(0);
  });
});