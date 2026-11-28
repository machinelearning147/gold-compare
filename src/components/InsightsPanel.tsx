import { formatMoney, formatPercent } from "@/lib/currency";
import type { ComparisonInsights, GlobalSettings } from "@/types";

export function InsightsPanel({
  global,
  insights,
}: {
  global: GlobalSettings;
  insights: ComparisonInsights;
}) {
  const c = global.currency;
  const items: Array<{ label: string; text: string }> = [];

  if (insights.lowestFinalPrice) {
    items.push({
      label: "Lowest final price",
      text: `${insights.lowestFinalPrice.name} — ${formatMoney(insights.lowestFinalPrice.value, c)}`,
    });
  }
  if (insights.lowestNetMakingPerGram) {
    items.push({
      label: "Lowest net making/g",
      text: `${insights.lowestNetMakingPerGram.name} — ${formatMoney(insights.lowestNetMakingPerGram.value, c)}/g`,
    });
  }
  if (insights.lowestNetMakingPer10g) {
    items.push({
      label: "Lowest net making/10g",
      text: `${insights.lowestNetMakingPer10g.name} — ${formatMoney(insights.lowestNetMakingPer10g.value, c)}`,
    });
  }
  if (insights.lowestEffectiveMakingPct) {
    items.push({
      label: "Lowest effective making %",
      text: `${insights.lowestEffectiveMakingPct.name} — ${formatPercent(insights.lowestEffectiveMakingPct.value)}`,
    });
  }
  if (insights.priceSpread > 0) {
    items.push({
      label: "Price spread (max − min final)",
      text: formatMoney(insights.priceSpread, c),
    });
  }
  if (insights.savingsVsMostExpensive) {
    items.push({
      label: "Potential savings vs highest final price",
      text: `Choosing ${insights.savingsVsMostExpensive.cheapestName} saves up to ${formatMoney(insights.savingsVsMostExpensive.amount, c)} versus the most expensive scenario.`,
    });
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Insights</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label} className="rounded-lg border border-border bg-surface-2 p-3 text-sm">
            <div className="font-medium text-ink">{item.label}</div>
            <div className="mt-1 text-muted">{item.text}</div>
          </li>
        ))}
      </ul>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-muted">
        {insights.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}