import { calculateScenario } from "@/lib/calculations";
import type {
  ComparisonInsights,
  ComparisonMetricKey,
  ComparisonMetricRow,
  GlobalSettings,
  PricingScenario,
  ScenarioBreakdown,
  ScenarioColumn,
} from "@/types";

export function buildScenarioColumns(
  global: GlobalSettings,
  scenarios: PricingScenario[],
): ScenarioColumn[] {
  return scenarios.map((scenario) => ({
    scenario,
    breakdown: calculateScenario(global, scenario),
  }));
}

const METRIC_DEFS: Array<{
  key: ComparisonMetricKey;
  label: string;
  hint?: string;
  pick: (b: ScenarioBreakdown) => number | null;
  lowerIsBetter: boolean;
}> = [
  { key: "goldRate", label: "Gold rate/g", pick: (b) => b.goldRatePerGram, lowerIsBetter: true },
  { key: "weight", label: "Weight", pick: (b) => b.weightGrams, lowerIsBetter: false },
  { key: "goldValue", label: "Gold value", pick: (b) => b.goldValue, lowerIsBetter: true },
  {
    key: "originalMaking",
    label: "Original making charge",
    pick: (b) => b.originalMakingCharge,
    lowerIsBetter: true,
  },
  {
    key: "originalMakingPct",
    label: "Original making %",
    pick: (b) => b.originalMakingPercent,
    lowerIsBetter: true,
  },
  {
    key: "discountType",
    label: "Discount type",
    pick: () => null,
    lowerIsBetter: false,
  },
  {
    key: "discountValue",
    label: "Discount value",
    pick: (b) => b.discountAmount,
    lowerIsBetter: true,
  },
  { key: "netMaking", label: "Net making charge", pick: (b) => b.netMakingCharge, lowerIsBetter: true },
  {
    key: "netMakingPerGram",
    label: "Net making/g",
    pick: (b) => b.netMakingPerGram,
    lowerIsBetter: true,
  },
  {
    key: "netMakingPer10g",
    label: "Net making/10g",
    pick: (b) => b.netMakingPer10g,
    lowerIsBetter: true,
  },
  {
    key: "effectiveMakingPct",
    label: "Effective making %",
    pick: (b) => b.effectiveMakingPercent,
    lowerIsBetter: true,
  },
  { key: "subtotal", label: "Subtotal", pick: (b) => b.subtotal, lowerIsBetter: true },
  {
    key: "gstPercent",
    label: "GST %",
    pick: (b) => b.gstPercent,
    lowerIsBetter: true,
  },
  {
    key: "gst",
    label: "GST",
    pick: (b) => b.gstAmount,
    lowerIsBetter: true,
  },
  { key: "finalPrice", label: "Final price", pick: (b) => b.finalPrice, lowerIsBetter: true },
  {
    key: "finalPricePerGram",
    label: "Final price/gram",
    pick: (b) => b.finalPricePerGram,
    lowerIsBetter: true,
  },
  {
    key: "normalizedFinal10g",
    label: "Final price @ 10g (normalized)",
    hint: "Estimated using this scenario's gold rate and charge structure at 10g weight.",
    pick: (b) => b.normalizedFinalPrice10g,
    lowerIsBetter: true,
  },
];

function lowestIndex(
  nums: (number | null)[],
  lowerIsBetter: boolean,
): number | null {
  if (!lowerIsBetter) return null;
  let best: number | null = null;
  let bestIdx: number | null = null;
  for (let i = 0; i < nums.length; i++) {
    const v = nums[i];
    if (v == null || !Number.isFinite(v)) continue;
    if (best == null || v < best) {
      best = v;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function buildMetricRows(columns: ScenarioColumn[]): ComparisonMetricRow[] {
  return METRIC_DEFS.map((def) => {
    const nums = columns.map((col) => def.pick(col.breakdown));
    return {
      key: def.key,
      label: def.label,
      hint: def.hint,
      values: nums.map((n, i) => {
        if (def.key === "discountType") {
          const kind = columns[i].breakdown.discountKind;
          return kind === "percent" ? "Percentage" : "Fixed";
        }
        return n;
      }),
      lowestIndex: lowestIndex(nums, def.lowerIsBetter),
    };
  });
}

function pickLowest(
  columns: ScenarioColumn[],
  pick: (b: ScenarioBreakdown) => number | null,
): { scenarioId: string; name: string; value: number } | null {
  let best: { scenarioId: string; name: string; value: number } | null = null;
  for (const col of columns) {
    const v = pick(col.breakdown);
    if (v == null || !Number.isFinite(v)) continue;
    if (best == null || v < best.value) {
      best = { scenarioId: col.scenario.id, name: col.scenario.name, value: v };
    } else if (best != null && v === best.value && col.scenario.name.localeCompare(best.name) < 0) {
      best = { scenarioId: col.scenario.id, name: col.scenario.name, value: v };
    }
  }
  return best;
}

function pickHighestFinal(columns: ScenarioColumn[]): {
  scenarioId: string;
  name: string;
  value: number;
} | null {
  let best: { scenarioId: string; name: string; value: number } | null = null;
  for (const col of columns) {
    const v = col.breakdown.finalPrice;
    if (!Number.isFinite(v) || v <= 0) continue;
    if (best == null || v > best.value) {
      best = { scenarioId: col.scenario.id, name: col.scenario.name, value: v };
    }
  }
  return best;
}

export function computeInsights(columns: ScenarioColumn[]): ComparisonInsights {
  const notes: string[] = [
    "Lowest values are highlighted per metric. Total payable (final price) and making charges can favour different scenarios.",
    "Normalized 10g figures are estimates for comparing structures across weights, not jeweller quotations.",
  ];

  const lowestFinalPrice = pickLowest(columns, (b) => b.finalPrice);
  const mostExpensiveFinal = pickHighestFinal(columns);
  const priceSpread =
    lowestFinalPrice && mostExpensiveFinal
      ? mostExpensiveFinal.value - lowestFinalPrice.value
      : 0;

  return {
    lowestFinalPrice,
    lowestNetMakingPerGram: pickLowest(columns, (b) => b.netMakingPerGram),
    lowestNetMakingPer10g: pickLowest(columns, (b) => b.netMakingPer10g),
    lowestEffectiveMakingPct: pickLowest(columns, (b) => b.effectiveMakingPercent),
    mostExpensiveFinal,
    priceSpread: Math.max(0, priceSpread),
    savingsVsMostExpensive:
      lowestFinalPrice && mostExpensiveFinal && priceSpread > 0
        ? {
            cheapestId: lowestFinalPrice.scenarioId,
            cheapestName: lowestFinalPrice.name,
            amount: priceSpread,
          }
        : null,
    notes,
  };
}

export function chartDataFromColumns(columns: ScenarioColumn[]) {
  const maxFinal = Math.max(...columns.map((c) => c.breakdown.finalPrice), 0);
  return columns.map((col) => ({
    name: col.scenario.name,
    id: col.scenario.id,
    finalPrice: col.breakdown.finalPrice,
    netMakingPerGram: col.breakdown.netMakingPerGram ?? 0,
    netMakingPer10g: col.breakdown.netMakingPer10g ?? 0,
    effectiveMakingPct: col.breakdown.effectiveMakingPercent ?? 0,
    savingsVsMax: maxFinal > 0 ? maxFinal - col.breakdown.finalPrice : 0,
  }));
}