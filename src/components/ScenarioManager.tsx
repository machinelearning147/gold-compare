import { Copy, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/currency";
import type { GlobalSettings, PricingScenario, ScenarioColumn } from "@/types";

export function ScenarioManager({
  global,
  columns,
  onAdd,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  global: GlobalSettings;
  columns: ScenarioColumn[];
  onAdd: () => void;
  onEdit: (s: PricingScenario) => void;
  onDuplicate: (s: PricingScenario) => void;
  onDelete: (id: string) => void;
}) {
  const lowestId = columns.reduce<{ id: string; price: number } | null>((best, col) => {
    const p = col.breakdown.finalPrice;
    if (p <= 0) return best;
    if (!best || p < best.price) return { id: col.scenario.id, price: p };
    return best;
  }, null)?.id;

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-ink">Pricing scenarios</h2>
          <p className="text-sm text-muted">Add, edit, or duplicate vendor scenarios. Names are yours to set.</p>
        </div>
        <Button onClick={onAdd}>
          <Plus size={16} />
          Add scenario
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => {
          const isLowest = col.scenario.id === lowestId && columns.length > 1;
          return (
            <article
              key={col.scenario.id}
              className={`rounded-lg border p-3 ${isLowest ? "border-best bg-[var(--color-best-bg)]" : "border-border bg-surface-2"}`}
            >
              <h3 className="font-medium text-ink">{col.scenario.name}</h3>
              {col.scenario.description ? (
                <p className="mt-1 line-clamp-2 text-xs text-muted">{col.scenario.description}</p>
              ) : null}
              <p className="mt-2 text-2xl font-semibold tabular-nums text-gold">
                {formatMoney(col.breakdown.finalPrice, global.currency)}
              </p>
              <p className="text-xs text-muted">Final price · {col.scenario.purity}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {col.scenario.useGlobalWeight ? (
                  <span className="rounded bg-gold-muted px-1.5 py-0.5 text-[10px] font-medium">Global weight</span>
                ) : null}
                {col.scenario.useGlobalGoldRate ? (
                  <span className="rounded bg-gold-muted px-1.5 py-0.5 text-[10px] font-medium">Common gold rate</span>
                ) : null}
                {col.scenario.useGlobalMaking ? (
                  <span className="rounded bg-gold-muted px-1.5 py-0.5 text-[10px] font-medium">Global making</span>
                ) : null}
                {col.scenario.useGlobalGst ? (
                  <span className="rounded bg-gold-muted px-1.5 py-0.5 text-[10px] font-medium">Global GST</span>
                ) : (
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
                    GST {col.breakdown.gstPercent}%
                  </span>
                )}
              </div>
              {isLowest ? (
                <span className="mt-2 inline-block text-xs font-medium text-best">Lowest final price</span>
              ) : null}
              <div className="mt-3 flex gap-1">
                <Button variant="outline" className="px-2 py-1" aria-label="Edit" onClick={() => onEdit(col.scenario)}>
                  <Pencil size={14} />
                </Button>
                <Button
                  variant="outline"
                  className="px-2 py-1"
                  aria-label="Duplicate"
                  onClick={() => onDuplicate(col.scenario)}
                >
                  <Copy size={14} />
                </Button>
                <Button
                  variant="outline"
                  className="px-2 py-1"
                  aria-label="Delete"
                  onClick={() => onDelete(col.scenario.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}