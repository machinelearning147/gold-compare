import type { DiscountKind, MakingModel } from "@/types";

/** Percent-based making uses percent discount; per-gram making uses fixed discount. */
export function pairedDiscountKind(makingModel: MakingModel): DiscountKind {
  return makingModel === "percent" ? "percent" : "fixed";
}

export function discountLabel(makingModel: MakingModel): string {
  return makingModel === "percent" ? "Percentage of making charge" : "Fixed amount off making";
}

/** Suggested making + discount when the user switches making model. */
export function makingFieldDefaults(model: MakingModel): {
  makingValue: number;
  discountValue: number;
  discountKind: DiscountKind;
} {
  if (model === "per_gram") {
    return { makingValue: 100, discountValue: 0, discountKind: "fixed" };
  }
  return { makingValue: 12, discountValue: 25, discountKind: "percent" };
}