"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import SalaryTable from "@/components/SalaryTable";
import CompensationChart from "@/components/CompensationChart";
import type { Company, SalaryRecord, SortField, SortOrder, PaginatedResponse } from "@/lib/types";
import { formatTC } from "@/lib/types";

const DEFAULT_FILTERS = {
  company: "", globalLevel: "", roleFamily: "", country: "",
  currency: "", minTC: "", maxTC: "",
  sortBy: "totalCompensation" as SortField,
  sortOrder: "desc" as SortOrder,
};

export default function HomePage() {
  const [filters, setFilters]     = useState(DEFAULT_FILTERS);
  const [records, setRecords]     = useState<SalaryRecord[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading]     = useState(true);
  const [total, setTotal]         = useState(0);
  const [cursors, setCursors]     = useState<string[]>([]); // cursor stack for back-nav
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore]     = useState(false);
  const [showChart, setShowChart] = useState(true);
  const debounceRef               = useRef<ReturnType<typeof setTimeout>>();

  // Fetch companies once
  useEffect(() => {
    fetch("/api/v1/companies")
      .then((r) => r.json())
      .then((d) => setCompanies(d.data ?? []));
  }, []);

  const fetchPage = useCallback(async (cursor?: string, replace = true) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "25", sortBy: filters.sortBy, sortOrder: filters.sortOrder });
      if (filters.company)     params.set("company",     filters.company);
      if (filters.globalLevel) params.set("globalLevel", filters.globalLevel);
      if (filters.roleFamily)  params.set("roleFamily",  filters.roleFamily);
      if (filters.country)     params.set("country",     filters.country);
      if (filters.currency)    params.set("currency",    filters.currency);
      if (filters.minTC)       params.set("minTC",       filters.minTC);
      if (filters.maxTC)       params.set("maxTC",       filters.maxTC);
      if (cursor)              params.set("cursor",      cursor);

      const res = await fetch(`/api/v1/salaries?${params}`);
      const json: PaginatedResponse = await res.json();

      if (json.success) {
        setRecords(json.data);
        setTotal(json.meta.total);
        setNextCursor(json.meta.nextCursor);
        setHasMore(json.meta.hasMore);
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Reset and fetch page 1 whenever filters change (debounced for text inputs)
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setCursors([]);
      fetchPage(undefined, true);
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [filters]);

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSort = (field: SortField) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === "desc" ? "asc" : "desc",
    }));
  };

  const handleNext = () => {
    if (!nextCursor) return;
    setCursors((prev) => [...prev, nextCursor]);
    fetchPage(nextCursor);
  };

  const handlePrev = () => {
    const stack = [...cursors];
    stack.pop();
    const prevCursor = stack[stack.length - 1];
    setCursors(stack);
    fetchPage(prevCursor);
  };

  // Avg TC for stats bar (current page)
  const avgTC = records.length
    ? Math.round(records.reduce((s, r) => s + r.totalCompensation, 0) / records.length)
    : 0;
  const primaryCurrency = records[0]?.currency ?? "USD";
  const currentPage = cursors.length + 1;
  const totalPages  = Math.ceil(total / 25);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      {/* Page header */}
      <div className="max-w-screen-2xl mx-auto px-4 py-4 border-b border-border">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-text-primary text-lg font-semibold tracking-tight">
              Salary Intelligence
            </h1>
            <p className="text-text-muted text-xs mt-0.5">
              Level-first compensation data · {total.toLocaleString()} records across 18 companies
            </p>
          </div>

          {/* Stat cards */}
          <div className="hidden md:flex items-center gap-3">
            <div className="stat-card text-right">
              <div className="text-text-muted text-[10px] uppercase tracking-wider">Total Records</div>
              <div className="text-text-primary font-semibold tabular-num mt-0.5">
                {total.toLocaleString()}
              </div>
            </div>
            {records.length > 0 && (
              <div className="stat-card text-right">
                <div className="text-text-muted text-[10px] uppercase tracking-wider">Avg TC (page)</div>
                <div className="text-accent-blue font-semibold tabular-num mt-0.5">
                  {formatTC(avgTC, primaryCurrency)}
                </div>
              </div>
            )}
            <button
              className="btn-ghost text-xs"
              onClick={() => setShowChart((v) => !v)}
            >
              {showChart ? "Hide Chart" : "Show Chart"}
            </button>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <FilterBar
        filters={filters}
        companies={companies}
        total={total}
        onChange={handleFilterChange}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <div className="max-w-screen-2xl mx-auto px-4 py-4 space-y-4">
        {/* Chart */}
        {showChart && records.length > 0 && (
          <CompensationChart records={records} currency={primaryCurrency} />
        )}

        {/* Table card */}
        <div className="bg-surface-1 border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border px-4 py-2.5 flex items-center justify-between">
            <span className="text-text-secondary text-xs">
              Showing <span className="text-text-primary font-medium tabular-num">{records.length}</span> of{" "}
              <span className="text-text-primary font-medium tabular-num">{total.toLocaleString()}</span> records
            </span>
            {/* TC legend */}
            <div className="flex items-center gap-3 text-[10px] text-text-muted">
              <span><span className="text-accent-blue">■</span> Base</span>
              <span><span className="text-accent-sky">■</span> Stock</span>
              <span><span className="text-amber-400">■</span> Bonus</span>
            </div>
          </div>

          <SalaryTable
            records={records}
            loading={loading}
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            onSort={handleSort}
          />

          {/* Pagination */}
          <div className="border-t border-border px-4 py-3 flex items-center justify-between">
            <span className="text-text-muted text-xs tabular-num">
              Page <span className="text-text-secondary">{currentPage}</span> of{" "}
              <span className="text-text-secondary">{totalPages || 1}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                className="btn-ghost"
                onClick={handlePrev}
                disabled={cursors.length === 0 || loading}
              >
                ← Prev
              </button>
              <button
                className="btn-ghost"
                onClick={handleNext}
                disabled={!hasMore || loading}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
