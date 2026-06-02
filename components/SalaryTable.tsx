"use client";
import { formatTC, type SalaryRecord, type SortField, type SortOrder } from "@/lib/types";
import LevelBadge from "./LevelBadge";

interface Props {
  records: SalaryRecord[];
  loading: boolean;
  sortBy: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

const TIER_LABEL: Record<number, string> = { 1: "T1", 2: "T2", 3: "T3" };
const TIER_COLOR: Record<number, string> = {
  1: "text-amber-400",
  2: "text-slate-300",
  3: "text-text-muted",
};

function SortIcon({ field, active, order }: { field: string; active: boolean; order: SortOrder }) {
  if (!active) return <span className="text-text-muted opacity-30 ml-1">↕</span>;
  return <span className="text-accent-blue ml-1">{order === "desc" ? "↓" : "↑"}</span>;
}

function TCBar({ base, stock, bonus, total }: { base: number; stock: number; bonus: number; total: number }) {
  if (total === 0) return null;
  const baseW  = Math.round((base  / total) * 100);
  const stockW = Math.round((stock / total) * 100);
  const bonusW = 100 - baseW - stockW;
  return (
    <div className="flex h-1 rounded overflow-hidden w-full mt-1 gap-px">
      <div className="bg-accent-blue rounded-l"    style={{ width: `${baseW}%` }}  title={`Base ${baseW}%`} />
      <div className="bg-accent-sky"               style={{ width: `${stockW}%` }} title={`Stock ${stockW}%`} />
      <div className="bg-amber-500 rounded-r"      style={{ width: `${bonusW}%` }} title={`Bonus ${bonusW}%`} />
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border animate-pulse">
      {Array.from({ length: 10 }).map((_, i) => (
        <td key={i} className="table-td">
          <div className="h-3 bg-surface-2 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

export default function SalaryTable({ records, loading, sortBy, sortOrder, onSort }: Props) {
  const SortableTh = ({
    field, label, className = ""
  }: {
    field: SortField; label: string; className?: string;
  }) => (
    <th
      className={`table-th cursor-pointer hover:text-text-primary hover:bg-surface-2 transition-colors ${className}`}
      onClick={() => onSort(field)}
    >
      {label}
      <SortIcon field={field} active={sortBy === field} order={sortOrder} />
    </th>
  );

  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th className="table-th w-8 text-center">#</th>
            <th className="table-th min-w-[130px]">Company</th>
            <th className="table-th min-w-[120px]">Level</th>
            <th className="table-th">Role</th>
            <th className="table-th min-w-[150px]">Title</th>
            <th className="table-th min-w-[120px]">Location</th>
            <SortableTh field="baseSalary"        label="Base"    className="min-w-[90px] text-right" />
            <SortableTh field="annualStock"        label="Stock"   className="min-w-[90px] text-right" />
            <SortableTh field="totalCompensation"  label="TC ▸"    className="min-w-[110px] text-right text-accent-blue" />
            <SortableTh field="yearsOfExperience"  label="YoE"     className="text-right" />
          </tr>
        </thead>
        <tbody>
          {loading && Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)}

          {!loading && records.length === 0 && (
            <tr>
              <td colSpan={10} className="text-center py-16 text-text-muted text-sm">
                No records match the current filters.
              </td>
            </tr>
          )}

          {!loading && records.map((r, idx) => (
            <tr key={r.id} className="table-row-hover group">
              {/* Row number */}
              <td className="table-td text-center text-text-muted text-xs tabular-num">{idx + 1}</td>

              {/* Company */}
              <td className="table-td">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-mono font-semibold ${TIER_COLOR[r.company.tier] ?? "text-text-muted"}`}>
                    {TIER_LABEL[r.company.tier]}
                  </span>
                  <span className="text-text-primary text-sm font-medium truncate max-w-[100px]">
                    {r.company.name}
                  </span>
                </div>
              </td>

              {/* Level */}
              <td className="table-td">
                <LevelBadge
                  code={r.companyLevel.globalLevel.code}
                  nativeCode={r.companyLevel.nativeCode}
                  size="sm"
                />
              </td>

              {/* Role */}
              <td className="table-td">
                <span className="badge bg-surface-2 text-text-secondary border-border text-[10px]">
                  {r.roleFamily}
                </span>
              </td>

              {/* Title */}
              <td className="table-td text-text-secondary text-xs truncate max-w-[160px]" title={r.rawTitle}>
                {r.rawTitle}
              </td>

              {/* Location */}
              <td className="table-td text-text-muted text-xs whitespace-nowrap">
                {r.remote ? "🌐 Remote" : `${r.city}`}
                <span className="ml-1 opacity-50">{r.country}</span>
              </td>

              {/* Base */}
              <td className="table-td text-right tabular-num text-text-secondary text-sm">
                {formatTC(r.baseSalary, r.currency)}
              </td>

              {/* Stock */}
              <td className="table-td text-right tabular-num text-accent-sky text-sm">
                {r.annualStock > 0 ? formatTC(r.annualStock, r.currency) : (
                  <span className="text-text-muted">—</span>
                )}
              </td>

              {/* TC — highlighted column */}
              <td className="table-td text-right">
                <div>
                  <span className="tabular-num text-text-primary font-semibold text-sm">
                    {formatTC(r.totalCompensation, r.currency)}
                  </span>
                  <span className="ml-1 text-text-muted text-[10px]">{r.currency}</span>
                  <TCBar
                    base={r.baseSalary}
                    stock={r.annualStock}
                    bonus={r.bonus}
                    total={r.totalCompensation}
                  />
                </div>
              </td>

              {/* YoE */}
              <td className="table-td text-right tabular-num text-text-muted text-sm">
                {r.yearsOfExperience}y
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
