export type MakingModel = "percent" | "per_gram";
export type DiscountKind = "percent" | "fixed";
export type PurityLabel = "18K" | "22K" | "24K";

export interface GlobalSettings {
  weightGrams: number;
  gstPercent: number;
  currency: string;
  referenceGoldRatePerGram: number | null;
  makingModel: MakingModel;
  makingValue: number;
  discountKind: DiscountKind;
  discountValue: number;
}

export interface PricingScenario {
  id: string;
  name: string;
  description: string;
  /** Used when `useGlobalGoldRate` is false, or as fallback when common rate is unset. */
  goldRatePerGram: number;
  purity: PurityLabel;
  weightGramsOverride: number | null;
  /** When true, weight comes from calculator settings. */
  useGlobalWeight: boolean;
  /** When true, GST % comes from calculator settings. */
  useGlobalGst: boolean;
  /** GST % for this scenario when `useGlobalGst` is false. */
  gstPercent: number;
  /** When true, gold rate follows calculator “common gold rate”. */
  useGlobalGoldRate: boolean;
  /** When true, making charge model, rate, and discount follow calculator settings. */
  useGlobalMaking: boolean;
  makingModel: MakingModel;
  makingValue: number;
  discountKind: DiscountKind;
  discountValue: number;
}

export interface ScenarioBreakdown {
  weightGrams: number;
  goldRatePerGram: number;
  goldValue: number;
  originalMakingCharge: number;
  originalMakingPercent: number | null;
  discountKind: DiscountKind;
  discountAmount: number;
  netMakingCharge: number;
  netMakingPerGram: number | null;
  netMakingPer10g: number | null;
  effectiveMakingPercent: number | null;
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  finalPrice: number;
  finalPricePerGram: number | null;
  normalizedFinalPrice10g: number | null;
  normalizedNetMaking10g: number | null;
}

export interface ScenarioColumn {
  scenario: PricingScenario;
  breakdown: ScenarioBreakdown;
}

export type ComparisonMetricKey =
  | "goldRate"
  | "weight"
  | "goldValue"
  | "originalMaking"
  | "originalMakingPct"
  | "discountType"
  | "discountValue"
  | "netMaking"
  | "netMakingPerGram"
  | "netMakingPer10g"
  | "effectiveMakingPct"
  | "subtotal"
  | "gstPercent"
  | "gst"
  | "finalPrice"
  | "finalPricePerGram"
  | "normalizedFinal10g";

export interface ComparisonMetricRow {
  key: ComparisonMetricKey;
  label: string;
  hint?: string;
  values: (string | number | null)[];
  lowestIndex: number | null;
}

export interface ComparisonInsights {
  lowestFinalPrice: { scenarioId: string; name: string; value: number } | null;
  lowestNetMakingPerGram: { scenarioId: string; name: string; value: number } | null;
  lowestNetMakingPer10g: { scenarioId: string; name: string; value: number } | null;
  lowestEffectiveMakingPct: { scenarioId: string; name: string; value: number } | null;
  mostExpensiveFinal: { scenarioId: string; name: string; value: number } | null;
  priceSpread: number;
  savingsVsMostExpensive: { cheapestId: string; cheapestName: string; amount: number } | null;
  notes: string[];
}

export interface PersistedState {
  global: GlobalSettings;
  scenarios: PricingScenario[];
}