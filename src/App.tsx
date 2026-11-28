import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";

import { ComparisonCharts } from "@/components/ComparisonCharts";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ExportBar } from "@/components/ExportBar";
import { GlobalSettingsPanel } from "@/components/GlobalSettingsPanel";
import { InsightsPanel } from "@/components/InsightsPanel";
import { ScenarioEditor } from "@/components/ScenarioEditor";
import { ScenarioManager } from "@/components/ScenarioManager";
import { Button } from "@/components/ui/button";
import { useCompareApp } from "@/hooks/useCompareApp";
import { pairedDiscountKind } from "@/lib/makingPairing";
import { createId } from "@/lib/sampleData";
import type { PricingScenario } from "@/types";

function newScenarioDraft(
  scenarios: PricingScenario[],
  referenceGoldRate: number | null,
): PricingScenario {
  return {
    id: createId(),
    name: `Scenario ${scenarios.length + 1}`,
    description: "",
    goldRatePerGram: referenceGoldRate ?? 11500,
    purity: "22K",
    weightGramsOverride: null,
    useGlobalWeight: true,
    useGlobalGoldRate: false,
    useGlobalMaking: false,
    useGlobalGst: true,
    gstPercent: 3,
    makingModel: "percent",
    makingValue: 10,
    discountKind: "percent",
    discountValue: 0,
  };
}

export default function App() {
  const app = useCompareApp();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<PricingScenario | null>(null);

  function openNew() {
    setEditing(newScenarioDraft(app.scenarios, app.global.referenceGoldRatePerGram));
    setEditorOpen(true);
  }

  function openEdit(scenario: PricingScenario) {
    setEditing(structuredClone(scenario));
    setEditorOpen(true);
  }

  function saveScenario(updated: PricingScenario) {
    const synced = {
      ...updated,
      discountKind: pairedDiscountKind(updated.makingModel),
    };
    const exists = app.scenarios.some((s) => s.id === synced.id);
    if (exists) {
      app.updateScenario(synced);
    } else {
      app.setScenarios([...app.scenarios, synced]);
    }
  }

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="text-xl font-semibold text-gold">Gold Compare</h1>
          <p className="hidden text-sm text-muted sm:block">
            Generic gold jewellery price calculator & comparison
          </p>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={() => app.resetToSamples()}>
              <RotateCcw size={16} />
              Reset samples
            </Button>
            <Button variant="outline" onClick={() => app.clearSaved()}>
              <Trash2 size={16} />
              Clear saved
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6">
        <p className="rounded-lg border border-gold/30 bg-gold-muted px-3 py-2 text-sm text-ink">
          Sample scenarios are illustrative only. Configure your own vendor names, rates, and
          charges — nothing here is hardcoded to a real jeweller.
        </p>
        <GlobalSettingsPanel
          global={app.global}
          scenarios={app.scenarios}
          onChange={app.updateGlobal}
        />
        <ScenarioManager
          global={app.global}
          columns={app.columns}
          onAdd={openNew}
          onEdit={openEdit}
          onDuplicate={app.duplicateScenario}
          onDelete={app.deleteScenario}
        />
        <ComparisonTable global={app.global} columns={app.columns} rows={app.metricRows} />
        <ComparisonCharts global={app.global} data={app.chartData} />
        <InsightsPanel global={app.global} insights={app.insights} />
        <ExportBar global={app.global} scenarios={app.scenarios} />
      </main>
      <ScenarioEditor
        open={editorOpen}
        scenario={editing}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        onSave={saveScenario}
      />
    </div>
  );
}