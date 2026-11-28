import { useCallback, useEffect, useMemo, useState } from "react";

import {
  buildMetricRows,
  buildScenarioColumns,
  chartDataFromColumns,
  computeInsights,
} from "@/lib/comparison";
import { makingFieldDefaults, pairedDiscountKind } from "@/lib/makingPairing";
import { normalizeScenarios } from "@/lib/normalizeScenario";
import { createId, defaultGlobal, hydrateGlobal, sampleScenarios } from "@/lib/sampleData";
import { clearState, loadState, saveState } from "@/lib/storage";
import type { GlobalSettings, PricingScenario } from "@/types";

export function useCompareApp() {
  const [global, setGlobal] = useState<GlobalSettings>(() => {
    const saved = loadState();
    return hydrateGlobal(saved?.global);
  });
  const [scenarios, setScenarios] = useState<PricingScenario[]>(() => {
    const saved = loadState();
    return normalizeScenarios(saved?.scenarios ?? sampleScenarios());
  });

  useEffect(() => {
    saveState({ global, scenarios });
  }, [global, scenarios]);

  const columns = useMemo(
    () => buildScenarioColumns(global, scenarios),
    [global, scenarios],
  );
  const metricRows = useMemo(() => buildMetricRows(columns), [columns]);
  const insights = useMemo(() => computeInsights(columns), [columns]);
  const chartData = useMemo(() => chartDataFromColumns(columns), [columns]);

  const updateGlobal = useCallback((patch: Partial<GlobalSettings>) => {
    setGlobal((prev) => {
      const next = { ...prev, ...patch };
      if (patch.makingModel != null && patch.makingValue === undefined) {
        const defaults = makingFieldDefaults(patch.makingModel);
        next.discountKind = defaults.discountKind;
        next.makingValue = defaults.makingValue;
        next.discountValue = defaults.discountValue;
      } else if (patch.makingModel != null) {
        next.discountKind = pairedDiscountKind(patch.makingModel);
      }
      return next;
    });
  }, []);

  const addScenario = useCallback(
    (draft?: Partial<PricingScenario>) => {
      const ref = global.referenceGoldRatePerGram ?? 11500;
      const scenario: PricingScenario = {
        id: createId(),
        name: draft?.name ?? `Scenario ${scenarios.length + 1}`,
        description: draft?.description ?? "",
        goldRatePerGram: draft?.goldRatePerGram ?? ref,
        purity: draft?.purity ?? "22K",
        weightGramsOverride: draft?.weightGramsOverride ?? null,
        useGlobalWeight: draft?.useGlobalWeight ?? true,
        useGlobalGoldRate: draft?.useGlobalGoldRate ?? false,
        useGlobalMaking: draft?.useGlobalMaking ?? false,
        useGlobalGst: draft?.useGlobalGst ?? true,
        gstPercent: draft?.gstPercent ?? global.gstPercent,
        makingModel: draft?.makingModel ?? global.makingModel,
        makingValue: draft?.makingValue ?? global.makingValue,
        discountKind: draft?.discountKind ?? global.discountKind,
        discountValue: draft?.discountValue ?? global.discountValue,
      };
      setScenarios((prev) => [...prev, scenario]);
      return scenario;
    },
    [global, scenarios.length],
  );

  const updateScenario = useCallback((updated: PricingScenario) => {
    const synced = {
      ...updated,
      discountKind: pairedDiscountKind(updated.makingModel),
    };
    setScenarios((prev) => prev.map((s) => (s.id === synced.id ? synced : s)));
  }, []);

  const deleteScenario = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const duplicateScenario = useCallback((source: PricingScenario) => {
    const copy: PricingScenario = {
      ...structuredClone(source),
      id: createId(),
      name: `${source.name} copy`,
    };
    setScenarios((prev) => [...prev, copy]);
  }, []);

  const resetToSamples = useCallback(() => {
    setGlobal(defaultGlobal());
    setScenarios(normalizeScenarios(sampleScenarios()));
  }, []);

  const clearSaved = useCallback(() => {
    clearState();
    resetToSamples();
  }, [resetToSamples]);

  return {
    global,
    scenarios,
    columns,
    metricRows,
    insights,
    chartData,
    updateGlobal,
    addScenario,
    updateScenario,
    deleteScenario,
    duplicateScenario,
    resetToSamples,
    clearSaved,
    setScenarios,
  };
}