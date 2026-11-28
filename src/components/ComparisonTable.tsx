import { formatComparisonCell } from "@/lib/formatCells";
import type { ComparisonMetricRow, GlobalSettings, ScenarioColumn } from "@/types";

export function ComparisonTable({
  global,
  columns,
  rows,
}: {
  global: GlobalSettings;
  columns: ScenarioColumn[];
  rows: ComparisonMetricRow[];
}) {
  if (columns.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
        Add at least one scenario to compare.
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Comparison table</h2>
      <p className="mt-1 text-sm text-muted">Metrics as rows, scenarios as columns. Updates as you edit inputs.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="sticky left-0 z-10 bg-surface px-2 py-2 font-medium text-muted">Metric</th>
              {columns.map((col) => (
                <th key={col.scenario.id} className="px-2 py-2 text-right font-medium text-ink">
                  {col.scenario.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-border/60">
                <td className="sticky left-0 z-10 bg-surface px-2 py-2">
                  <div className="font-medium">{row.label}</div>
                  {row.hint ? <div className="text-xs text-muted">{row.hint}</div> : null}
                </td>
                {row.values.map((value, i) => {
                  const highlight = row.lowestIndex === i && columns.length > 1;
                  return (
                    <td
                      key={columns[i].scenario.id}
                      className={`px-2 py-2 text-right tabular-nums ${highlight ? "bg-[var(--color-best-bg)] font-medium" : ""}`}
                    >
                      {formatComparisonCell(row.key, value, global.currency, false)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}