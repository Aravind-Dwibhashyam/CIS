/**
 * POST /api/v1/salaries/ingest
 *
 * Ingestion pipeline:
 *  1. Parse JSON body
 *  2. Zod validate (schema shape, types, ranges)
 *  3. Normalize company name → resolve to Company DB record
 *  4. Resolve CompanyLevel by (companyId, nativeCode)
 *  5. Compute TC = baseSalary + annualStock + bonus
 *  6. Compute dedupHash
 *  7. Reject duplicates (409 Conflict)
 *  8. Insert record → 201 Created
 *
 * Business rules enforced here:
 *  - annualStock and bonus default to 0 (handled by Zod schema)
 *  - TC is always computed server-side; no user-supplied TC is trusted
 *  - Unknown company → 422 Unprocessable Entity
 *  - Unknown nativeLevel for that company → 422
 *  - Duplicate record → 409 Conflict
 */

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeCompany } from "@/lib/normalize";
import { computeDedupHash } from "@/lib/hash";
import { IngestPayloadSchema } from "@/lib/validators";
import type { ApiResponse } from "@/lib/validators";

export async function POST(req: NextRequest): Promise<NextResponse> {
  // ── 1. Parse body ────────────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Invalid JSON body", code: "PARSE_ERROR" },
      { status: 400 }
    );
  }

  // ── 2. Zod validation ────────────────────────────────────────────────────
  let payload;
  try {
    payload = IngestPayloadSchema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json<ApiResponse<never>>(
        {
          success: false,
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: err.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    throw err;
  }

  // ── 3. Normalize company name ────────────────────────────────────────────
  const companyMatch = await normalizeCompany(payload.company);
  if (!companyMatch) {
    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: `Company "${payload.company}" could not be resolved to a known company. ` +
          `Check the company name or contact support to add it.`,
        code: "COMPANY_NOT_FOUND",
      },
      { status: 422 }
    );
  }

  // ── 4. Resolve CompanyLevel ──────────────────────────────────────────────
  const companyLevel = await prisma.companyLevel.findUnique({
    where: {
      companyId_nativeCode: {
        companyId: companyMatch.companyId,
        nativeCode: payload.nativeLevel,
      },
    },
    select: { id: true, nativeLabel: true, globalLevel: { select: { code: true } } },
  });

  if (!companyLevel) {
    // Fetch available levels for this company to surface in error message
    const available = await prisma.companyLevel.findMany({
      where: { companyId: companyMatch.companyId },
      select: { nativeCode: true },
    });
    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: `Level "${payload.nativeLevel}" is not defined for ${companyMatch.canonicalName}.`,
        code: "LEVEL_NOT_FOUND",
        details: {
          availableLevels: available.map((l) => l.nativeCode),
        },
      },
      { status: 422 }
    );
  }

  // ── 5. Compute TC ────────────────────────────────────────────────────────
  // RULE: TC = baseSalary + annualStock + bonus. Never trust user-supplied TC.
  const totalCompensation = payload.baseSalary + payload.annualStock + payload.bonus;

  // ── 6. Compute dedup hash ─────────────────────────────────────────────────
  const submittedAt = payload.submittedAt ?? new Date();
  const dedupHash = computeDedupHash({
    companyId: companyMatch.companyId,
    companyLevelId: companyLevel.id,
    roleFamily: payload.roleFamily,
    city: payload.city,
    baseSalary: payload.baseSalary,
    annualStock: payload.annualStock,
    bonus: payload.bonus,
    submittedAt,
  });

  // ── 7. Duplicate check ───────────────────────────────────────────────────
  const existing = await prisma.salaryRecord.findUnique({
    where: { dedupHash },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: "A record with identical compensation details already exists.",
        code: "DUPLICATE_RECORD",
        details: { existingId: existing.id },
      },
      { status: 409 }
    );
  }

  // ── 8. Insert record ─────────────────────────────────────────────────────
  const record = await prisma.salaryRecord.create({
    data: {
      companyId: companyMatch.companyId,
      companyLevelId: companyLevel.id,
      roleFamily: payload.roleFamily,
      rawTitle: payload.rawTitle,
      yearsOfExperience: payload.yearsOfExperience,
      city: payload.city,
      country: payload.country,
      remote: payload.remote,
      baseSalary: payload.baseSalary,
      annualStock: payload.annualStock,
      bonus: payload.bonus,
      totalCompensation,
      currency: payload.currency,
      submittedAt,
      dedupHash,
    },
    include: {
      company: { select: { name: true, slug: true } },
      companyLevel: {
        select: {
          nativeCode: true,
          nativeLabel: true,
          globalLevel: { select: { code: true, label: true } },
        },
      },
    },
  });

  return NextResponse.json<ApiResponse<typeof record>>(
    { success: true, data: record },
    { status: 201 }
  );
}

// Only POST is handled on this route
export async function GET(): Promise<NextResponse> {
  return NextResponse.json<ApiResponse<never>>(
    { success: false, error: "Method not allowed. Use POST to ingest data.", code: "METHOD_NOT_ALLOWED" },
    { status: 405 }
  );
}
