import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoney } from "@/lib/currency";
import type { GlobalSettings } from "@/types";

type ChartRow = {
  name: string;
  finalPrice: number;
  netMakingPerGram: number;
  netMakingPer10g: number;
  effectiveMakingPct: number;
  savingsVsMax: number;
};

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <article className="min-w-0 rounded-lg border border-border bg-surface-2 p-3">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="mb-2 text-xs text-muted">{description}</p>
      <div className="h-64 w-full">{children}</div>
    </article>
  );
}

function compact(value: number): string {
  if (value >= 100000) return `${Math.round(value / 1000)}k`;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

export function ComparisonCharts({
  global,
  data,
}: {
  global: GlobalSettings;
  data: ChartRow[];
}) {
  if (data.length === 0) return null;

  const currency = global.currency;
  const money = (v: number) => formatMoney(v, currency);

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Price charts</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Final price comparison" description="Total payable including GST.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={56} />
              <YAxis tickFormatter={compact} width={48} />
              <Tooltip formatter={(v) => money(Number(v ?? 0))} />
              <Bar dataKey="finalPrice" name="Final" fill="#b8860b" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Net making charge per gram" description="After discount, divided by weight.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={56} />
              <YAxis tickFormatter={compact} width={48} />
              <Tooltip formatter={(v) => money(Number(v ?? 0))} />
              <Bar dataKey="netMakingPerGram" name="Net making/g" fill="#64748b" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Net making charge per 10g" description="Scaled net making at 10 grams.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={56} />
              <YAxis tickFormatter={compact} width={48} />
              <Tooltip formatter={(v) => money(Number(v ?? 0))} />
              <Bar dataKey="netMakingPer10g" name="Net making/10g" fill="#78716c" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Effective making %" description="Net making as % of gold value.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={56} />
              <YAxis tickFormatter={(v) => `${v}%`} width={40} />
              <Tooltip formatter={(v) => `${Number(v ?? 0).toFixed(2)}%`} />
              <Bar dataKey="effectiveMakingPct" name="Effective %" fill="#a16207" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard
          title="Savings vs most expensive"
          description="Difference from the highest final price among scenarios."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={56} />
              <YAxis tickFormatter={compact} width={48} />
              <Tooltip formatter={(v) => money(Number(v ?? 0))} />
              <Legend />
              <Bar dataKey="savingsVsMax" name="Savings" fill="#166534" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}