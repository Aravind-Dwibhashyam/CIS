"use client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { formatTC } from "@/lib/types";
import type { SalaryRecord } from "@/lib/types";

interface Props {
  records: SalaryRecord[];
  currency?: string;
}

interface ChartDatum {
  name: string;
  Base: number;
  Stock: number;
  Bonus: number;
}

function CustomTooltip({ active, payload, label, currency }: {
  active?: boolean; payload?: { name: string; value: number }[]; label?: string; currency: string;
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + p.value, 0);
  return (
    <div className="bg-surface-1 border border-border rounded p-3 text-xs shadow-xl">
      <p className="text-text-primary font-semibold mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-6 text-text-secondary">
          <span>{p.name}</span>
          <span className="tabular-num font-medium">{formatTC(p.value, currency)}</span>
        </div>
      ))}
      <div className="mt-2 pt-2 border-t border-border flex justify-between gap-6 text-text-primary font-semibold">
        <span>TC</span>
        <span className="tabular-num">{formatTC(total, currency)}</span>
      </div>
    </div>
  );
}

export default function CompensationChart({ records, currency = "USD" }: Props) {
  if (records.length === 0) return null;

  // Group by company, average the components
  const grouped: Record<string, { base: number[]; stock: number[]; bonus: number[] }> = {};
  for (const r of records) {
    if (r.currency !== currency) continue;
    if (!grouped[r.company.name]) grouped[r.company.name] = { base: [], stock: [], bonus: [] };
    grouped[r.company.name].base.push(r.baseSalary);
    grouped[r.company.name].stock.push(r.annualStock);
    grouped[r.company.name].bonus.push(r.bonus);
  }

  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

  const data: ChartDatum[] = Object.entries(grouped)
    .map(([name, v]) => ({ name, Base: avg(v.base), Stock: avg(v.stock), Bonus: avg(v.bonus) }))
    .sort((a, b) => (b.Base + b.Stock + b.Bonus) - (a.Base + a.Stock + a.Bonus))
    .slice(0, 8);

  if (data.length === 0) return null;

  return (
    <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-text-primary text-sm font-semibold">Avg Compensation Breakdown by Company</h3>
          <p className="text-text-muted text-xs mt-0.5">
            Base <span className="text-accent-blue">■</span> · Stock <span className="text-accent-sky">■</span> · Bonus <span className="text-accent-amber">■</span>
            {" "}· Top 8 by TC · {currency}
          </p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 8, left: 8, bottom: 0 }} barSize={20}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#475569", fontSize: 11 }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatTC(v, currency)}
            tick={{ fill: "#64748b", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={70}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} cursor={{ fill: "#f1f5f9" }} />
          <Legend
            wrapperStyle={{ color: "#475569", fontSize: 11, paddingTop: 8 }}
            iconType="square"
            iconSize={8}
          />
          <Bar dataKey="Base"  stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Stock" stackId="a" fill="#0284c7" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Bonus" stackId="a" fill="#d97706" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
