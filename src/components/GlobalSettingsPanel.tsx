import { WEIGHT_PRESETS } from "@/components/constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatMoney, formatPercent } from "@/lib/currency";
import { discountLabel, makingFieldDefaults } from "@/lib/makingPairing";
import type { GlobalSettings, MakingModel, PricingScenario } from "@/types";

export function GlobalSettingsPanel({
  global,
  scenarios,
  onChange,
}: {
  global: GlobalSettings;
  scenarios: PricingScenario[];
  onChange: (patch: Partial<GlobalSettings>) => void;
}) {
  const goldLinked = scenarios.filter((s) => s.useGlobalGoldRate);
  const weightLinked = scenarios.filter((s) => s.useGlobalWeight);
  const makingLinked = scenarios.filter((s) => s.useGlobalMaking);
  const gstLinked = scenarios.filter((s) => s.useGlobalGst);

  const makingLabel =
    global.makingModel === "percent"
      ? `${formatPercent(global.makingValue)} of gold value`
      : `${formatMoney(global.makingValue, global.currency)}/g`;

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Calculator settings</h2>
      <p className="mt-1 text-sm text-muted">
        GST can be set globally or per scenario. Other fields apply live when a scenario is linked.
      </p>
      <h3 className="mt-3 text-xs font-medium uppercase tracking-wide text-muted">
        Linked scenarios
      </h3>
      <ul className="mt-1 space-y-1 text-sm text-muted">
        <li>
          Global weight ({formatGramsShort(global.weightGrams)}):{" "}
          {weightLinked.length ? listNames(weightLinked) : "none linked"}
        </li>
        <li>
          Common gold rate:{" "}
          {global.referenceGoldRatePerGram != null
            ? formatMoney(global.referenceGoldRatePerGram, global.currency)
            : "not set"}
          {goldLinked.length ? ` → ${listNames(goldLinked)}` : " → none linked"}
        </li>
        <li>
          Making charges ({makingLabel}, discount{" "}
          {global.makingModel === "percent"
            ? formatPercent(global.discountValue)
            : formatMoney(global.discountValue, global.currency)}{" "}
          off making): {makingLinked.length ? listNames(makingLinked) : "none linked"}
        </li>
        <li>
          GST {formatPercent(global.gstPercent)}:{" "}
          {gstLinked.length ? listNames(gstLinked) : "none linked — use per-scenario GST in editor"}
        </li>
      </ul>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Jewellery weight (g)</span>
          <Input
            type="number"
            min={0}
            step="0.001"
            value={global.weightGrams}
            onChange={(e) => onChange({ weightGrams: Number(e.target.value) })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">GST %</span>
          <Input
            type="number"
            min={0}
            step="0.01"
            value={global.gstPercent}
            onChange={(e) => onChange({ gstPercent: Number(e.target.value) })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Currency</span>
          <Input
            value={global.currency}
            onChange={(e) => onChange({ currency: e.target.value.toUpperCase() })}
            placeholder="INR"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Common gold rate/g</span>
          <Input
            type="number"
            min={0}
            step="0.01"
            value={global.referenceGoldRatePerGram ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              onChange({
                referenceGoldRatePerGram: v === "" ? null : Number(v),
              });
            }}
            placeholder="Linked scenarios use this rate"
          />
        </label>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Making charge model</span>
          <select
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            value={global.makingModel}
            onChange={(e) => {
              const makingModel = e.target.value as MakingModel;
              const defaults = makingFieldDefaults(makingModel);
              onChange({
                makingModel,
                discountKind: defaults.discountKind,
                makingValue: defaults.makingValue,
                discountValue: defaults.discountValue,
              });
            }}
          >
            <option value="percent">% of gold value</option>
            <option value="per_gram">Fixed per gram</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">
            {global.makingModel === "percent" ? "Making %" : "Making per gram"}
          </span>
          <Input
            type="number"
            min={0}
            step="0.01"
            value={global.makingValue}
            onChange={(e) => onChange({ makingValue: Number(e.target.value) })}
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="font-medium">
            {global.makingModel === "percent" ? "Discount % on making" : "Fixed discount on making"}
          </span>
          <Input
            type="number"
            min={0}
            step="0.01"
            value={global.discountValue}
            onChange={(e) => onChange({ discountValue: Number(e.target.value) })}
          />
          <span className="text-xs text-muted">{discountLabel(global.makingModel)}</span>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-xs text-muted self-center">Weight presets:</span>
        {WEIGHT_PRESETS.map((g) => (
          <Button
            key={g}
            variant={global.weightGrams === g ? "default" : "outline"}
            className="px-2 py-1 text-xs"
            onClick={() => onChange({ weightGrams: g })}
          >
            {g}g
          </Button>
        ))}
      </div>
    </section>
  );
}

function listNames(items: PricingScenario[]) {
  return items.map((s) => s.name).join(", ");
}

function formatGramsShort(g: number) {
  return `${g}g`;
}