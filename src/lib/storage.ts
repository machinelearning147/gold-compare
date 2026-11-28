import { normalizeScenarios } from "@/lib/normalizeScenario";
import { hydrateGlobal } from "@/lib/sampleData";
import type { PersistedState, PricingScenario } from "@/types";

export const STORAGE_KEY = "gold-compare.v1";

function hydrate(state: PersistedState): PersistedState {
  return {
    global: hydrateGlobal(state.global),
    scenarios: normalizeScenarios(state.scenarios as PricingScenario[]),
  };
}

export function loadState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return hydrate(JSON.parse(raw) as PersistedState);
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}