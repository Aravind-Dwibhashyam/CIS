"use client";
import { GLOBAL_LEVELS, ROLE_FAMILIES, CURRENCIES } from "@/lib/types";
import type { Company, SortField, SortOrder } from "@/lib/types";

interface Filters {
  company: string;
  globalLevel: string;
  roleFamily: string;
  country: string;
  currency: string;
  minTC: string;
  maxTC: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}

interface Props {
  filters: Filters;
  companies: Company[];
  total: number;
  onChange: (key: keyof Filters, value: string) => void;
  onReset: () => void;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: "totalCompensation", label: "Total Comp" },
  { value: "baseSalary",        label: "Base Salary" },
  { value: "annualStock",       label: "Stock" },
  { value: "yearsOfExperience", label: "YoE" },
  { value: "submittedAt",       label: "Date" },
];

const COUNTRIES = [
  { code: "US", label: "🇺🇸 United States" },
  { code: "IN", label: "🇮🇳 India" },
  { code: "GB", label: "🇬🇧 United Kingdom" },
  { code: "SG", label: "🇸🇬 Singapore" },
  { code: "CA", label: "🇨🇦 Canada" },
];

export default function FilterBar({ filters, companies, total, onChange, onReset }: Props) {
  const hasActiveFilters =
    filters.company || filters.globalLevel || filters.roleFamily ||
    filters.country || filters.currency || filters.minTC || filters.maxTC;

  return (
    <div className="bg-surface-1 border-b border-border px-4 py-3">
      <div className="max-w-screen-2xl mx-auto">
        {/* Row 1: Primary filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Company */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Company</label>
            <select
              className="select-field min-w-[130px]"
              value={filters.company}
              onChange={(e) => onChange("company", e.target.value)}
            >
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Level */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Level</label>
            <select
              className="select-field"
              value={filters.globalLevel}
              onChange={(e) => onChange("globalLevel", e.target.value)}
            >
              <option value="">All Levels</option>
              {GLOBAL_LEVELS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code} — {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Role */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Role</label>
            <select
              className="select-field"
              value={filters.roleFamily}
              onChange={(e) => onChange("roleFamily", e.target.value)}
            >
              <option value="">All Roles</option>
              {ROLE_FAMILIES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Country */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Country</label>
            <select
              className="select-field"
              value={filters.country}
              onChange={(e) => onChange("country", e.target.value)}
            >
              <option value="">All Countries</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Currency */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Currency</label>
            <select
              className="select-field"
              value={filters.currency}
              onChange={(e) => onChange("currency", e.target.value)}
            >
              <option value="">All Currencies</option>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* TC Range */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Min TC</label>
            <input
              type="number"
              className="input-field w-28"
              placeholder="0"
              value={filters.minTC}
              onChange={(e) => onChange("minTC", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Max TC</label>
            <input
              type="number"
              className="input-field w-28"
              placeholder="∞"
              value={filters.maxTC}
              onChange={(e) => onChange("maxTC", e.target.value)}
            />
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-border mx-1 hidden sm:block" />

          {/* Sort */}
          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Sort By</label>
            <select
              className="select-field"
              value={filters.sortBy}
              onChange={(e) => onChange("sortBy", e.target.value)}
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-0.5">
            <label className="text-text-muted text-[10px] uppercase tracking-wider">Order</label>
            <select
              className="select-field"
              value={filters.sortOrder}
              onChange={(e) => onChange("sortOrder", e.target.value)}
            >
              <option value="desc">High → Low</option>
              <option value="asc">Low → High</option>
            </select>
          </div>

          {/* Reset */}
          {hasActiveFilters && (
            <div className="flex flex-col gap-0.5 mt-auto">
              <label className="text-[10px] text-transparent select-none">_</label>
              <button onClick={onReset} className="btn-ghost text-accent-rose">
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Row 2: Result count */}
        <div className="mt-2 text-text-muted text-xs">
          <span className="text-text-secondary font-medium tabular-num">{total.toLocaleString()}</span>
          {" "}records matching current filters
          {hasActiveFilters && (
            <span className="ml-2 text-accent-blue">• filters active</span>
          )}
        </div>
      </div>
    </div>
  );
}
