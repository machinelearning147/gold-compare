import { pairedDiscountKind } from "@/lib/makingPairing";
import type { GlobalSettings, PricingScenario } from "@/types";

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function defaultGlobal(): GlobalSettings {
  return {
    weightGrams: 10,
    gstPercent: 3,
    currency: "INR",
    referenceGoldRatePerGram: 11500,
    makingModel: "percent",
    makingValue: 12,
    discountKind: "percent",
    discountValue: 25,
  };
}

export function hydrateGlobal(partial?: Partial<GlobalSettings>): GlobalSettings {
  const base = { ...defaultGlobal(), ...partial };
  base.discountKind = pairedDiscountKind(base.makingModel);
  return base;
}

function baseScenario(partial: Partial<PricingScenario> & Pick<PricingScenario, "name">): PricingScenario {
  return {
    id: createId(),
    description: "",
    goldRatePerGram: 11500,
    purity: "22K",
    weightGramsOverride: null,
    useGlobalWeight: true,
    useGlobalGoldRate: false,
    useGlobalMaking: false,
    useGlobalGst: true,
    gstPercent: 3,
    makingModel: "percent",
    makingValue: 8,
    discountKind: "percent",
    discountValue: 0,
    ...partial,
    name: partial.name,
  };
}

/** Illustrative samples — not real jeweller quotations. */
export function sampleScenarios(): PricingScenario[] {
  return [
    baseScenario({
      name: "Sample scenario A",
      description:
        "Linked to calculator settings: weight, gold rate, and making charges follow the panel above. Change any setting to see this update live.",
      useGlobalWeight: true,
      useGlobalGoldRate: true,
      useGlobalMaking: true,
      useGlobalGst: true,
      gstPercent: 3,
      makingModel: "percent",
      makingValue: 12,
      discountKind: "percent",
      discountValue: 25,
    }),
    baseScenario({
      name: "Sample scenario B",
      description: "Different discount; independent GST at 0% (not linked to global 3%).",
      makingModel: "percent",
      makingValue: 10,
      discountKind: "percent",
      discountValue: 10,
      goldRatePerGram: 11650,
      useGlobalGst: false,
      gstPercent: 0,
    }),
    baseScenario({
      name: "Sample scenario C",
      description: "Fixed making charge per gram (no discount).",
      makingModel: "per_gram",
      makingValue: 100,
      discountKind: "fixed",
      discountValue: 0,
      goldRatePerGram: 11400,
    }),
    baseScenario({
      name: "Sample scenario D",
      description: "Percentage making charge without a discount.",
      makingModel: "percent",
      makingValue: 8,
      discountKind: "percent",
      discountValue: 0,
      goldRatePerGram: 11700,
    }),
  ];
}