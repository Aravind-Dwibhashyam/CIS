import { SalaryRecord as PrismaSalaryRecord } from "@prisma/client";

export interface Company {
  id: string;
  name: string;
  slug: string;
  tier: number;
  hqCountry: string;
}

export interface GlobalLevel {
  code: string;
  label: string;
  order: number;
}

export interface CompanyLevel {
  id: string;
  nativeCode: string;
  nativeLabel: string;
  globalLevel: GlobalLevel;
}

export interface SalaryRecord {
  id: string;
  companyId: string;
  companyLevelId: string;
  roleFamily: string;
  rawTitle: string;
  yearsOfExperience: number;
  city: string;
  country: string;
  remote: boolean;
  baseSalary: number;
  annualStock: number;
  bonus: number;
  totalCompensation: number;
  currency: string;
  submittedAt: string;
  createdAt: string;
  company: Company;
  companyLevel: CompanyLevel;
}

export interface PaginatedResponse {
  success: boolean;
  data: SalaryRecord[];
  meta: {
    total: number;
    count: number;
    nextCursor: string | null;
    hasMore: boolean;
    filters: Record<string, string | null>;
    sort: { by: string; order: string };
  };
}

export interface CompareDataPoint {
  company: string;
  slug: string;
  avgBase: number;
  avgStock: number;
  avgBonus: number;
  avgTC: number;
  count: number;
  currency: string;
}

export type SortField =
  | "totalCompensation"
  | "baseSalary"
  | "annualStock"
  | "bonus"
  | "yearsOfExperience"
  | "submittedAt";

export type SortOrder = "asc" | "desc";

export const GLOBAL_LEVELS = [
  { code: "IC1", label: "Intern / Entry",   order: 1 },
  { code: "IC2", label: "Junior",            order: 2 },
  { code: "IC3", label: "Mid-Level",         order: 3 },
  { code: "IC4", label: "Senior",            order: 4 },
  { code: "IC5", label: "Staff / Principal", order: 5 },
  { code: "IC6", label: "Sr. Staff",         order: 6 },
  { code: "IC7", label: "Fellow / VP-Eng",   order: 7 },
] as const;

export const ROLE_FAMILIES = [
  "SWE", "PM", "DS", "ML", "EM", "DESIGN",
  "INFRA", "SECURITY", "QA", "SALES", "FINANCE", "HR", "OTHER",
] as const;

export const CURRENCIES = ["USD", "INR", "GBP", "EUR", "SGD", "AED", "CAD", "AUD"] as const;

export function formatTC(amount: number, currency: string): string {
  if (currency === "INR") {
    if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(1)}Cr`;
    if (amount >= 100_000)    return `₹${(amount / 100_000).toFixed(1)}L`;
    return `₹${amount.toLocaleString()}`;
  }
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000)     return `$${(amount / 1_000).toFixed(0)}k`;
  return `$${amount}`;
}

export const LEVEL_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  IC1: { bg: "bg-slate-100",   text: "text-slate-600",   border: "border-slate-300" },
  IC2: { bg: "bg-blue-50",     text: "text-blue-700",    border: "border-blue-200" },
  IC3: { bg: "bg-sky-50",      text: "text-sky-700",     border: "border-sky-200" },
  IC4: { bg: "bg-emerald-50",  text: "text-emerald-700", border: "border-emerald-200" },
  IC5: { bg: "bg-amber-50",    text: "text-amber-700",   border: "border-amber-200" },
  IC6: { bg: "bg-orange-50",   text: "text-orange-700",  border: "border-orange-200" },
  IC7: { bg: "bg-red-50",      text: "text-red-700",     border: "border-red-200" },
};
