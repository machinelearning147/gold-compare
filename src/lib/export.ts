import { buildMetricRows, buildScenarioColumns } from "@/lib/comparison";
import { formatGrams, formatMoney, formatPercent } from "@/lib/currency";
import { formatComparisonCell } from "@/lib/formatCells";
import type { GlobalSettings, PricingScenario } from "@/types";

function cell(value: string | number | null): string {
  if (value == null) return "";
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function comparisonCsv(global: GlobalSettings, scenarios: PricingScenario[]): string {
  const columns = buildScenarioColumns(global, scenarios);
  const rows = buildMetricRows(columns);
  const header = ["Metric", ...columns.map((c) => c.scenario.name)];
  const body = rows.map((row) => {
    const formatted = row.values.map((v, i) => {
      if (typeof v === "string") return v;
      if (v == null) return "—";
      const key = row.key;
      if (key === "weight") return formatGrams(v);
      if (
        key.endsWith("Pct") ||
        key === "effectiveMakingPct" ||
        key === "originalMakingPct" ||
        key === "gstPercent"
      ) {
        return formatPercent(v);
      }
      if (key === "discountType") return columns[i].scenario.discountKind;
      return formatMoney(v, global.currency);
    });
    return [row.label, ...formatted];
  });
  return [header, ...body].map((line) => line.map(cell).join(",")).join("\n");
}

export function comparisonSummaryText(
  global: GlobalSettings,
  scenarios: PricingScenario[],
): string {
  const columns = buildScenarioColumns(global, scenarios);
  const lines = [
    "Gold jewellery price comparison",
    `Global weight: ${formatGrams(global.weightGrams)}`,
    `GST: ${formatPercent(global.gstPercent)}`,
    `Currency: ${global.currency}`,
    "",
  ];
  for (const col of columns) {
    const b = col.breakdown;
    lines.push(`--- ${col.scenario.name} ---`);
    if (col.scenario.description.trim()) {
      lines.push(col.scenario.description.trim());
    }
    lines.push(
      `Gold: ${formatMoney(b.goldRatePerGram, global.currency)}/g × ${formatGrams(b.weightGrams)} = ${formatMoney(b.goldValue, global.currency)}`,
    );
    lines.push(
      `Making: ${formatMoney(b.originalMakingCharge, global.currency)} → net ${formatMoney(b.netMakingCharge, global.currency)} (discount ${formatMoney(b.discountAmount, global.currency)})`,
    );
    lines.push(`Subtotal + GST (${formatPercent(b.gstPercent)}): ${formatMoney(b.finalPrice, global.currency)}`);
    if (b.normalizedFinalPrice10g != null && b.weightGrams !== 10) {
      lines.push(
        `Normalized @ 10g (estimate): ${formatMoney(b.normalizedFinalPrice10g, global.currency)}`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}

export function downloadText(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function roundedMetricValue(
  value: number | null,
  currency: string,
): string {
  if (value == null) return "—";
  return formatComparisonCell("finalPrice", value, currency, false);
}