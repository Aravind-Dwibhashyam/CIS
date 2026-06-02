/**
 * lib/validators.ts
 * Zod schemas for all API boundaries.
 *
 * IngestPayloadSchema   — POST /api/v1/salaries/ingest request body
 * SalaryQuerySchema     — GET  /api/v1/salaries query params
 */

import { z } from "zod";

// ─── Shared enums (kept in sync with Prisma schema) ──────────────────────────

export const RoleFamilyEnum = z.enum([
  "SWE", "PM", "DS", "ML", "EM", "DESIGN",
  "INFRA", "SECURITY", "QA", "SALES", "FINANCE", "HR", "OTHER",
]);

export const CurrencyEnum = z.enum([
  "USD", "INR", "GBP", "EUR", "SGD", "AED", "CAD", "AUD",
]);

export const GlobalLevelCodeEnum = z.enum([
  "IC1", "IC2", "IC3", "IC4", "IC5", "IC6", "IC7",
]);

export const SortByEnum = z.enum([
  "totalCompensation", "baseSalary", "annualStock", "bonus", "submittedAt", "yearsOfExperience",
]);

export const SortOrderEnum = z.enum(["asc", "desc"]);

// ─── POST /api/v1/salaries/ingest ────────────────────────────────────────────

export const IngestPayloadSchema = z.object({
  // Company is a raw string — normalized by the engine, not validated here
  company: z
    .string({ required_error: "company is required" })
    .min(1, "company cannot be empty")
    .max(120, "company name too long"),

  // The native level code for the company (L4, E5, SDE-II, etc.)
  nativeLevel: z
    .string({ required_error: "nativeLevel is required" })
    .min(1, "nativeLevel cannot be empty")
    .max(40, "nativeLevel too long"),

  roleFamily: RoleFamilyEnum,

  // The job title as submitted — preserved verbatim, never normalized
  rawTitle: z
    .string({ required_error: "rawTitle is required" })
    .min(1)
    .max(200),

  yearsOfExperience: z
    .number({ required_error: "yearsOfExperience is required" })
    .min(0, "yearsOfExperience cannot be negative")
    .max(50, "yearsOfExperience too high")
    .multipleOf(0.5, "yearsOfExperience must be in 0.5 increments"),

  city: z
    .string({ required_error: "city is required" })
    .min(1)
    .max(100),

  country: z
    .string()
    .length(2, "country must be a 2-letter ISO 3166-1 alpha-2 code")
    .toUpperCase()
    .default("US"),

  remote: z.boolean().default(false),

  // Compensation fields — baseSalary is required; stock and bonus default to 0
  baseSalary: z
    .number({ required_error: "baseSalary is required" })
    .positive("baseSalary must be positive")
    .max(100_000_000, "baseSalary unrealistically high"),

  annualStock: z
    .number()
    .min(0, "annualStock cannot be negative")
    .max(100_000_000)
    .default(0),

  bonus: z
    .number()
    .min(0, "bonus cannot be negative")
    .max(50_000_000)
    .default(0),

  currency: CurrencyEnum.default("USD"),

  // Optional: client-supplied submission date (defaults to now() in the route)
  submittedAt: z.coerce.date().optional(),
});

export type IngestPayload = z.infer<typeof IngestPayloadSchema>;

// ─── GET /api/v1/salaries ────────────────────────────────────────────────────

export const SalaryQuerySchema = z.object({
  // Filters
  company: z.string().optional(),                   // slug or partial name
  globalLevel: GlobalLevelCodeEnum.optional(),       // IC1–IC7
  roleFamily: RoleFamilyEnum.optional(),
  country: z.string().length(2).toUpperCase().optional(),
  city: z.string().optional(),
  currency: CurrencyEnum.optional(),
  minTC: z.coerce.number().positive().optional(),
  maxTC: z.coerce.number().positive().optional(),

  // Sorting
  sortBy: SortByEnum.default("totalCompensation"),
  sortOrder: SortOrderEnum.default("desc"),

  // Cursor pagination
  cursor: z.string().optional(),                     // last record id
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type SalaryQuery = z.infer<typeof SalaryQuerySchema>;

// ─── Shared API response helpers ─────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  success: false;
  error: string;
  code: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
