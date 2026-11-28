import { Copy, Download, FileText } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { comparisonCsv, comparisonSummaryText, downloadText } from "@/lib/export";
import { downloadComparisonPdf } from "@/lib/exportComparisonPdf";
import type { GlobalSettings, PricingScenario } from "@/types";

export function ExportBar({
  global,
  scenarios,
}: {
  global: GlobalSettings;
  scenarios: PricingScenario[];
}) {
  const [busy, setBusy] = useState(false);

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(comparisonSummaryText(global, scenarios));
    } catch {
      alert("Could not copy to clipboard.");
    }
  }

  async function savePdf() {
    setBusy(true);
    try {
      await downloadComparisonPdf(global, scenarios);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Export</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => void copySummary()}>
          <Copy size={16} />
          Copy summary
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => void savePdf()}>
          <FileText size={16} />
          Download PDF
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            downloadText(
              "gold-compare.csv",
              comparisonCsv(global, scenarios),
              "text/csv;charset=utf-8",
            )
          }
        >
          <Download size={16} />
          Download CSV
        </Button>
      </div>
    </section>
  );
}