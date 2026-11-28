import type { DiscountKind, GlobalSettings, MakingModel, PricingScenario } from "@/types";

export interface ResolvedMaking {
  model: MakingModel;
  value: number;
  discountKind: DiscountKind;
  discountValue: number;
}

export function resolveMaking(global: GlobalSettings, scenario: PricingScenario): ResolvedMaking {
  if (scenario.useGlobalMaking) {
    return {
      model: global.makingModel,
      value: global.makingValue,
      discountKind: global.discountKind,
      discountValue: global.discountValue,
    };
  }
  return {
    model: scenario.makingModel,
    value: scenario.makingValue,
    discountKind: scenario.discountKind,
    discountValue: scenario.discountValue,
  };
}