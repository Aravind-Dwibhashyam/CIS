"use client";
import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { GLOBAL_LEVELS, CURRENCIES, formatTC } from "@/lib/types";
import type { Company, SalaryRecord } from "@/lib/types";
import LevelBadge from "./LevelBadge";

interface CompanyStats {
  company: Company;
  count: number;
  avgBase: number;
  avgStock: number;
  avgBonus: number;
  avgTC: number;
  medianTC: number;
  minTC: number;
  maxTC: number;
}

function median(arr: number[]): number {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function avg(arr: number[]): number {
  return arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
}

export default function CompareGrid({ allCompanies }: { allCompanies: Company[] }) {
  const [selected, setSelected] = useState<[string, string, string]>(["google", "meta", "amazon"]);
  const [level, setLevel]         = useState("IC4");
  const [currency, setCurrency]   = useState("USD");
  const [stats, setStats]         = useState<CompanyStats[]>([]);
  const [loading, setLoading]     = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const companySlugs = selected.filter(Boolean);
      const results = await Promise.all(
        companySlugs.map((slug) =>
          fetch(`/api/v1/salaries?company=${slug}&globalLevel=${level}&currency=${currency}&limit=100&sortBy=totalCompensation`)
            .then((r) => r.json())
        )
      );

      const computed: CompanyStats[] = results.map((res, i) => {
        const records: SalaryRecord[] = res.data ?? [];
        const company = allCompanies.find((c) => c.slug === companySlugs[i]);
        if (!company || !records.length) return null;

        const bases  = records.map((r) => r.baseSalary);
        const stocks = records.map((r) => r.annualStock);
        const bonuses = records.map((r) => r.bonus);
        const tcs    = records.map((r) => r.totalCompensation);

        return {
          company,
          count:    records.length,
          avgBase:  avg(bases),
          avgStock: avg(stocks),
          avgBonus: avg(bonuses),
          avgTC:    avg(tcs),
          medianTC: Math.round(median(tcs)),
          minTC:    Math.min(...tcs),
          maxTC:    Math.max(...tcs),
        };
      }).filter(Boolean) as CompanyStats[];

      setStats(computed);
    } finally {
      setLoading(false);
    }
  }, [selected, level, currency, allCompanies]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const chartData = stats.map((s) => ({
    name: s.company.name,
    Base:  s.avgBase,
    Stock: s.avgStock,
    Bonus: s.avgBonus,
  }));

  const fields: { key: keyof CompanyStats; label: string; color: string }[] = [
    { key: "avgTC",    label: "Avg TC",       color: "text-text-primary" },
    { key: "medianTC", label: "Median TC",    color: "text-text-secondary" },
    { key: "avgBase",  label: "Avg Base",     color: "text-accent-blue" },
    { key: "avgStock", label: "Avg Stock",    color: "text-accent-sky" },
    { key: "avgBonus", label: "Avg Bonus",    color: "text-amber-400" },
    { key: "minTC",    label: "Min TC",       color: "text-text-muted" },
    { key: "maxTC",    label: "Max TC",       color: "text-text-muted" },
    { key: "count",    label: "Data Points",  color: "text-emerald-400" },
  ];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
        <h3 className="text-text-primary text-sm font-semibold mb-3">Configure Comparison</h3>
        <div className="flex flex-wrap gap-3">
          {/* Company selectors */}
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <label className="text-text-muted text-[10px] uppercase tracking-wider">
                Company {i + 1}{i === 2 && " (optional)"}
              </label>
              <select
                className="select-field min-w-[150px]"
                value={selected[i]}
                onChange={(e) => {
                  const next = [...selected] as [string, string, string];
                  next[i] = e.target.value;
                  setSelected(next);
                }}
              >
                {i === 2 && <option value="">— None —</option>}
                {allCompanies.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          ))}

          {/* Level */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Global Level</label>
            <select className="select-field" value={level} onChange={(e) => setLevel(e.target.value)}>
              {GLOBAL_LEVELS.map((l) => (
                <option key={l.code} value={l.code}>{l.code} — {l.label}</option>
              ))}
            </select>
          </div>

          {/* Currency */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Currency</label>
            <select className="select-field" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Level badge display */}
        <div className="mt-3 flex items-center gap-2">
          <span className="text-text-muted text-xs">Comparing at:</span>
          <LevelBadge code={level} />
          <span className="text-text-muted text-xs">· {currency}</span>
        </div>
      </div>

      {/* Comparison grid */}
      {loading ? (
        <div className="bg-white border border-border rounded-lg p-8 text-center text-text-muted text-sm animate-pulse shadow-sm">
          Loading comparison data...
        </div>
      ) : stats.length === 0 ? (
        <div className="bg-white border border-border rounded-lg p-8 text-center text-text-muted text-sm shadow-sm">
          No data for the selected companies/level/currency combination.
        </div>
      ) : (
        <>
          {/* Stats grid table */}
          <div className="bg-white border border-border rounded-lg overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="text-text-primary text-sm font-semibold">Side-by-Side Comparison</h3>
              <p className="text-text-muted text-xs mt-0.5">
                Horizontal tier: <strong className="text-text-secondary">{level}</strong> across selected companies
              </p>
            </div>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th className="table-th w-36">Metric</th>
                    {stats.map((s) => (
                      <th key={s.company.slug} className="table-th text-right min-w-[140px]">
                        <div>{s.company.name}</div>
                        <div className="text-[10px] text-text-muted font-normal normal-case tracking-normal mt-0.5">
                          n={s.count} records
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fields.map((f) => (
                    <tr key={f.key} className="table-row-hover">
                      <td className="table-td text-text-muted text-xs font-medium">{f.label}</td>
                      {stats.map((s) => {
                        const val = s[f.key] as number;
                        const isCount = f.key === "count";
                        return (
                          <td key={s.company.slug} className={`table-td text-right tabular-num text-sm ${f.color}`}>
                            {isCount ? val.toLocaleString() : formatTC(val, currency)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
              <h3 className="text-text-primary text-sm font-semibold mb-1">
                Avg Compensation Breakdown — {level}
              </h3>
              <p className="text-text-muted text-xs mb-4">
                Base <span className="text-accent-blue">■</span> · Stock <span className="text-accent-sky">■</span> · Bonus <span className="text-accent-amber">■</span>
              </p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} barGap={4} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
                  <YAxis tickFormatter={(v) => formatTC(v, currency)} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 12 }}
                    labelStyle={{ color: "#0f172a", fontWeight: 600, marginBottom: 4 }}
                    formatter={(v: number) => [formatTC(v, currency)]}
                  />
                  <Legend wrapperStyle={{ color: "#475569", fontSize: 11, paddingTop: 8 }} iconType="square" iconSize={8} />
                  <Bar dataKey="Base"  stackId="a" fill="#2563eb" />
                  <Bar dataKey="Stock" stackId="a" fill="#0284c7" />
                  <Bar dataKey="Bonus" stackId="a" fill="#d97706" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
