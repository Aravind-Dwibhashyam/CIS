"use client";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import CompareGrid from "@/components/CompareGrid";
import type { Company } from "@/lib/types";

export default function ComparePage() {
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetch("/api/v1/companies")
      .then((r) => r.json())
      .then((d) => setCompanies(d.data ?? []));
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      {/* Page header */}
      <div className="max-w-screen-2xl mx-auto px-4 py-4 border-b border-border">
        <h1 className="text-text-primary text-lg font-semibold tracking-tight">
          Comparison Workspace
        </h1>
        <p className="text-text-muted text-xs mt-0.5">
          Side-by-side compensation at equivalent global levels · IC1–IC7 horizontal tier model
        </p>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        {companies.length === 0 ? (
          <div className="text-text-muted text-sm animate-pulse">Loading companies...</div>
        ) : (
          <CompareGrid allCompanies={companies} />
        )}
      </div>
    </div>
  );
}
