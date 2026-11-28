import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discountLabel, makingFieldDefaults } from "@/lib/makingPairing";
import type { MakingModel, PurityLabel, PricingScenario } from "@/types";

export function ScenarioEditor({
  open,
  scenario,
  onClose,
  onSave,
}: {
  open: boolean;
  scenario: PricingScenario | null;
  onClose: () => void;
  onSave: (s: PricingScenario) => void;
}) {
  const [draft, setDraft] = useState<PricingScenario | null>(scenario);

  useEffect(() => {
    if (open && scenario) setDraft(structuredClone(scenario));
  }, [open, scenario]);

  if (!open || !draft) return null;

  function patch<K extends keyof PricingScenario>(key: K, value: PricingScenario[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold">Edit scenario</h2>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(draft);
            onClose();
          }}
        >
          <Field label="Name">
            <Input value={draft.name} onChange={(e) => patch("name", e.target.value)} required />
          </Field>
          <Field label="Description / notes">
            <textarea
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              rows={2}
              value={draft.description}
              onChange={(e) => patch("description", e.target.value)}
            />
          </Field>
          <div className="rounded-lg border border-border bg-surface-2 p-3 text-sm">
            <p className="font-medium text-ink">Link to calculator settings</p>
            <label className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.useGlobalWeight}
                onChange={(e) => patch("useGlobalWeight", e.target.checked)}
              />
              Use global jewellery weight
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.useGlobalGoldRate}
                onChange={(e) => patch("useGlobalGoldRate", e.target.checked)}
              />
              Use common gold rate from settings
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.useGlobalMaking}
                onChange={(e) => patch("useGlobalMaking", e.target.checked)}
              />
              Use global making charges & discount from settings
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.useGlobalGst}
                onChange={(e) => patch("useGlobalGst", e.target.checked)}
              />
              Use global GST % from settings
            </label>
          </div>
          <Field label="GST % (this scenario)">
            <Input
              type="number"
              min={0}
              step="0.01"
              disabled={draft.useGlobalGst}
              value={draft.gstPercent}
              onChange={(e) => patch("gstPercent", Number(e.target.value))}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Gold rate per gram">
              <Input
                type="number"
                min={0}
                step="0.01"
                disabled={draft.useGlobalGoldRate}
                value={draft.goldRatePerGram}
                onChange={(e) => patch("goldRatePerGram", Number(e.target.value))}
              />
            </Field>
            <Field label="Purity (label)">
              <select
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                value={draft.purity}
                onChange={(e) => patch("purity", e.target.value as PurityLabel)}
              >
                <option value="18K">18K</option>
                <option value="22K">22K</option>
                <option value="24K">24K</option>
              </select>
            </Field>
          </div>
          <Field label="Weight override (g, when not using global)">
            <Input
              type="number"
              min={0}
              step="0.001"
              disabled={draft.useGlobalWeight}
              value={draft.weightGramsOverride ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                patch("weightGramsOverride", v === "" ? null : Number(v));
              }}
              placeholder="Only when global weight is off"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Making charge model">
              <select
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                disabled={draft.useGlobalMaking}
                value={draft.makingModel}
                onChange={(e) => {
                  const makingModel = e.target.value as MakingModel;
                  const defaults = makingFieldDefaults(makingModel);
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          makingModel,
                          discountKind: defaults.discountKind,
                          makingValue: defaults.makingValue,
                          discountValue: defaults.discountValue,
                        }
                      : prev,
                  );
                }}
              >
                <option value="percent">% of gold value</option>
                <option value="per_gram">Fixed per gram</option>
              </select>
            </Field>
            <Field label={draft.makingModel === "percent" ? "Making %" : "Making ₹/g"}>
              <Input
                type="number"
                min={0}
                step="0.01"
                disabled={draft.useGlobalMaking}
                value={draft.makingValue}
                onChange={(e) => patch("makingValue", Number(e.target.value))}
              />
            </Field>
          </div>
          <Field
            label={
              draft.makingModel === "percent"
                ? "Discount % on making"
                : "Fixed discount on making"
            }
          >
            <Input
              type="number"
              min={0}
              step="0.01"
              disabled={draft.useGlobalMaking}
              value={draft.discountValue}
              onChange={(e) => patch("discountValue", Number(e.target.value))}
            />
            <span className="text-xs text-muted">
              {draft.useGlobalMaking ? "Follows calculator settings" : discountLabel(draft.makingModel)}
            </span>
          </Field>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}