import { resolveMaking } from "@/lib/resolveCharges";
import type {
  DiscountKind,
  GlobalSettings,
  PricingScenario,
  ScenarioBreakdown,
} from "@/types";

export function finitePositive(value: number | null | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return value;
}

export function finiteNonNegative(value: number | null | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export function resolveWeight(global: GlobalSettings, scenario: PricingScenario): number {
  if (scenario.useGlobalWeight) {
    return finitePositive(global.weightGrams);
  }
  const override = scenario.weightGramsOverride;
  if (override != null && Number.isFinite(override) && override > 0) {
    return override;
  }
  return finitePositive(global.weightGrams);
}

export function resolveGstPercent(global: GlobalSettings, scenario: PricingScenario): number {
  if (scenario.useGlobalGst) {
    return finiteNonNegative(global.gstPercent);
  }
  return finiteNonNegative(scenario.gstPercent);
}

export function resolveGoldRate(global: GlobalSettings, scenario: PricingScenario): number {
  if (scenario.useGlobalGoldRate) {
    const ref = global.referenceGoldRatePerGram;
    if (ref != null && Number.isFinite(ref) && ref > 0) {
      return ref;
    }
  }
  return finitePositive(scenario.goldRatePerGram);
}

function originalMakingCharge(
  goldValue: number,
  weightGrams: number,
  model: PricingScenario["makingModel"],
  makingValue: number,
): number {
  const value = finiteNonNegative(makingValue);
  if (model === "percent") {
    return (finiteNonNegative(goldValue) * value) / 100;
  }
  return finiteNonNegative(weightGrams) * value;
}

function discountAmount(
  originalMaking: number,
  kind: DiscountKind,
  discountValue: number,
): number {
  const original = finiteNonNegative(originalMaking);
  if (original <= 0) return 0;
  const raw = finiteNonNegative(discountValue);
  if (kind === "percent") {
    return Math.min(original, (original * raw) / 100);
  }
  return Math.min(original, raw);
}

export interface CalculateOptions {
  /** Override resolved weight (used for 10g normalization). */
  weightGrams?: number;
  includeNormalization?: boolean;
}

export function calculateScenario(
  global: GlobalSettings,
  scenario: PricingScenario,
  options: CalculateOptions = {},
): ScenarioBreakdown {
  const weightGrams = options.weightGrams ?? resolveWeight(global, scenario);
  const goldRate = resolveGoldRate(global, scenario);
  const gstPercent = resolveGstPercent(global, scenario);

  const making = resolveMaking(global, scenario);

  if (weightGrams <= 0 || goldRate <= 0) {
    return emptyBreakdown(weightGrams, goldRate, gstPercent, making.discountKind);
  }

  const goldValue = weightGrams * goldRate;
  const originalMakingChargeValue = originalMakingCharge(
    goldValue,
    weightGrams,
    making.model,
    making.value,
  );
  const originalMakingPercent =
    goldValue > 0 ? (originalMakingChargeValue / goldValue) * 100 : null;

  const discountAmountValue = discountAmount(
    originalMakingChargeValue,
    making.discountKind,
    making.discountValue,
  );
  const netMakingCharge = Math.max(0, originalMakingChargeValue - discountAmountValue);
  const netMakingPerGram = weightGrams > 0 ? netMakingCharge / weightGrams : null;
  const netMakingPer10g = netMakingPerGram == null ? null : netMakingPerGram * 10;
  const effectiveMakingPercent = goldValue > 0 ? (netMakingCharge / goldValue) * 100 : null;

  const subtotal = goldValue + netMakingCharge;
  const gstAmount = (subtotal * gstPercent) / 100;
  const finalPrice = subtotal + gstAmount;
  const finalPricePerGram = weightGrams > 0 ? finalPrice / weightGrams : null;

  let normalizedFinalPrice10g: number | null = null;
  let normalizedNetMaking10g: number | null = null;

  if (options.includeNormalization !== false && weightGrams !== 10) {
    const normalized = calculateScenario(global, scenario, {
      weightGrams: 10,
      includeNormalization: false,
    });
    normalizedFinalPrice10g = normalized.finalPrice;
    normalizedNetMaking10g = normalized.netMakingPer10g;
  } else if (weightGrams === 10) {
    normalizedFinalPrice10g = finalPrice;
    normalizedNetMaking10g = netMakingPer10g;
  }

  return {
    weightGrams,
    goldRatePerGram: goldRate,
    goldValue,
    originalMakingCharge: originalMakingChargeValue,
    originalMakingPercent,
    discountKind: making.discountKind,
    discountAmount: discountAmountValue,
    netMakingCharge,
    netMakingPerGram,
    netMakingPer10g,
    effectiveMakingPercent,
    subtotal,
    gstPercent,
    gstAmount,
    finalPrice,
    finalPricePerGram,
    normalizedFinalPrice10g,
    normalizedNetMaking10g,
  };
}

function emptyBreakdown(
  weightGrams: number,
  goldRate: number,
  gstPercent: number,
  discountKind: DiscountKind,
): ScenarioBreakdown {
  return {
    weightGrams,
    goldRatePerGram: goldRate,
    goldValue: 0,
    originalMakingCharge: 0,
    originalMakingPercent: null,
    discountKind,
    discountAmount: 0,
    netMakingCharge: 0,
    netMakingPerGram: null,
    netMakingPer10g: null,
    effectiveMakingPercent: null,
    subtotal: 0,
    gstPercent,
    gstAmount: 0,
    finalPrice: 0,
    finalPricePerGram: null,
    normalizedFinalPrice10g: null,
    normalizedNetMaking10g: null,
  };
}