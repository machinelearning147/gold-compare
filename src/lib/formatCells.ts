import { formatGrams, formatMoney, formatPercent, roundMoney } from "@/lib/currency";
import type { ComparisonMetricRow } from "@/types";

/** jsPDF standard fonts do not render ₹; use Rs. in exports. */
export function formatMoneyExport(value: number, currency: string): string {
  const n = roundMoney(value);
  if (currency === "INR") {
    return `Rs. ${new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n)}`;
  }
  return formatMoney(n, currency);
}

export function formatComparisonCell(
  key: ComparisonMetricRow["key"],
  value: string | number | null,
  currency: string,
  forPdf: boolean,
): string {
  if (typeof value === "string") return value;
  if (value == null) return "—";
  if (key === "weight") return formatGrams(value);
  if (
    key === "originalMakingPct" ||
    key === "effectiveMakingPct" ||
    key === "gstPercent"
  ) {
    return formatPercent(value);
  }
  if (forPdf) return formatMoneyExport(value, currency);
  return formatMoney(roundMoney(value), currency);
}