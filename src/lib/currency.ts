export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
}

export function formatMoney(value: number, currency = "INR"): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundMoney(value);
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rounded);
  }
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rounded);
  } catch {
    return `${currency} ${rounded.toFixed(2)}`;
  }
}

export function formatSignedMoney(value: number, currency = "INR"): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundMoney(value);
  const abs = formatMoney(Math.abs(rounded), currency);
  if (rounded > 0) return `+${abs}`;
  if (rounded < 0) return `−${abs}`;
  return formatMoney(0, currency);
}

export function formatGrams(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(value)} g`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value)}%`;
}