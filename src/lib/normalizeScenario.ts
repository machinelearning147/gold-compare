import { pairedDiscountKind } from "@/lib/makingPairing";
import type { PricingScenario } from "@/types";

/** Back-fill link flags for scenarios saved before global linking existed. */
export function normalizeScenario(raw: PricingScenario): PricingScenario {
  const partial = raw as Partial<PricingScenario>;
  const override = raw.weightGramsOverride;
  return {
    ...raw,
    useGlobalWeight:
      typeof partial.useGlobalWeight === "boolean"
        ? partial.useGlobalWeight
        : override == null || !(override > 0),
    useGlobalGoldRate: partial.useGlobalGoldRate === true,
    useGlobalMaking: partial.useGlobalMaking === true,
    useGlobalGst: partial.useGlobalGst !== false,
    gstPercent:
      typeof partial.gstPercent === "number" && Number.isFinite(partial.gstPercent)
        ? partial.gstPercent
        : 3,
    discountKind: pairedDiscountKind(raw.makingModel),
  };
}

/** Ensure at least one scenario tracks global settings so the calculator feels interactive. */
export function normalizeScenarios(scenarios: PricingScenario[]): PricingScenario[] {
  const normalized = scenarios.map(normalizeScenario);
  if (normalized.length === 0) return normalized;
  const hasGoldLink = normalized.some((s) => s.useGlobalGoldRate);
  const hasWeightLink = normalized.some((s) => s.useGlobalWeight);
  const hasMakingLink = normalized.some((s) => s.useGlobalMaking);
  if (!hasGoldLink || !hasWeightLink || !hasMakingLink) {
    const target = normalized[0];
    normalized[0] = {
      ...target,
      useGlobalGoldRate: hasGoldLink ? target.useGlobalGoldRate : true,
      useGlobalWeight: hasWeightLink ? target.useGlobalWeight : true,
      useGlobalMaking: hasMakingLink ? target.useGlobalMaking : true,
    };
  }
  return normalized;
}