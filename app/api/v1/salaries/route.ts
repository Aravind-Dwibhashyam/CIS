/**
 * GET /api/v1/salaries
 *
 * High-performance retrieval endpoint with:
 *  - Multi-field filtering (company, globalLevel, roleFamily, country, city, currency, TC range)
 *  - Multi-column sorting (totalCompensation, baseSalary, annualStock, bonus, submittedAt, YoE)
 *  - Cursor-based pagination (no OFFSET — scales to millions of rows)
 *
 * Cursor strategy:
 *  Cursor encodes the last record's (sortFieldValue, id) as a base64 JSON blob.
 *  This supports stable pagination even when sort field values are non-unique.
 *
 * Response shape:
 *  {
 *    success: true,
 *    data: SalaryRecord[],
 *    meta: { total, count, nextCursor, hasMore }
 *  }
 */

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SalaryQuerySchema } from "@/lib/validators";
import type { ApiResponse } from "@/lib/validators";

// ─── Cursor helpers ───────────────────────────────────────────────────────────

interface CursorPayload {
  id: string;
  sortValue: string | number;
}

function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeCursor(cursor: string): CursorPayload | null {
  try {
    return JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")) as CursorPayload;
  } catch {
    return null;
  }
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(req: NextRequest): Promise<NextResponse> {
  // ── 1. Parse and validate query params ───────────────────────────────────
  const searchParams = Object.fromEntries(req.nextUrl.searchParams.entries());

  let query;
  try {
    query = SalaryQuerySchema.parse(searchParams);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json<ApiResponse<never>>(
        {
          success: false,
          error: "Invalid query parameters",
          code: "VALIDATION_ERROR",
          details: err.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    throw err;
  }

  // ── 2. Build Prisma WHERE clause ─────────────────────────────────────────
  const where: Prisma.SalaryRecordWhereInput = {};

  if (query.company) {
    where.company = {
      OR: [
        { slug: { contains: query.company.toLowerCase(), mode: "insensitive" } },
        { name: { contains: query.company, mode: "insensitive" } },
      ],
    };
  }

  if (query.globalLevel) {
    where.companyLevel = {
      globalLevel: { code: query.globalLevel },
    };
  }

  if (query.roleFamily) {
    where.roleFamily = query.roleFamily;
  }

  if (query.country) {
    where.country = query.country;
  }

  if (query.city) {
    where.city = { contains: query.city, mode: "insensitive" };
  }

  if (query.currency) {
    where.currency = query.currency;
  }

  if (query.minTC !== undefined || query.maxTC !== undefined) {
    where.totalCompensation = {
      ...(query.minTC !== undefined ? { gte: query.minTC } : {}),
      ...(query.maxTC !== undefined ? { lte: query.maxTC } : {}),
    };
  }

  // ── 3. Build cursor condition ─────────────────────────────────────────────
  // Cursor encodes the last seen (sortValue, id).
  // We fetch `limit + 1` records to determine hasMore without a COUNT query.
  let cursorCondition: Prisma.SalaryRecordWhereInput | undefined;

  if (query.cursor) {
    const decoded = decodeCursor(query.cursor);
    if (!decoded) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "Invalid pagination cursor", code: "INVALID_CURSOR" },
        { status: 400 }
      );
    }

    const { id, sortValue } = decoded;
    const isDesc = query.sortOrder === "desc";
    const sortField = query.sortBy as keyof Prisma.SalaryRecordWhereInput;

    // Records AFTER the cursor: either (sortValue STRICTLY beyond) or
    // (sortValue EQUAL AND id > cursor id for tie-breaking)
    const beyond = isDesc
      ? { lt: sortValue as number }
      : { gt: sortValue as number };

    cursorCondition = {
      OR: [
        { [sortField]: beyond },
        { [sortField]: { equals: sortValue }, id: { gt: id } },
      ],
    };
  }

  const finalWhere: Prisma.SalaryRecordWhereInput = cursorCondition
    ? { AND: [where, cursorCondition] }
    : where;

  // ── 4. Execute query ──────────────────────────────────────────────────────
  const fetchLimit = query.limit + 1; // +1 to detect hasMore

  const [records, total] = await Promise.all([
    prisma.salaryRecord.findMany({
      where: finalWhere,
      orderBy: [
        { [query.sortBy]: query.sortOrder },
        { id: "asc" }, // tie-breaker for stable pagination
      ],
      take: fetchLimit,
      include: {
        company: {
          select: { id: true, name: true, slug: true, tier: true, hqCountry: true },
        },
        companyLevel: {
          select: {
            id: true,
            nativeCode: true,
            nativeLabel: true,
            globalLevel: {
              select: { code: true, label: true, order: true },
            },
          },
        },
      },
    }),
    // Total count uses the filter WITHOUT cursor (gives total matching records)
    prisma.salaryRecord.count({ where }),
  ]);

  // ── 5. Compute pagination metadata ───────────────────────────────────────
  const hasMore = records.length === fetchLimit;
  const data = hasMore ? records.slice(0, -1) : records;

  let nextCursor: string | null = null;
  if (hasMore && data.length > 0) {
    const lastRecord = data[data.length - 1];
    const sortField = query.sortBy as keyof typeof lastRecord;
    nextCursor = encodeCursor({
      id: lastRecord.id,
      sortValue: lastRecord[sortField] as string | number,
    });
  }

  return NextResponse.json<ApiResponse<typeof data>>({
    success: true,
    data,
    meta: {
      total,
      count: data.length,
      nextCursor,
      hasMore,
      filters: {
        company: query.company ?? null,
        globalLevel: query.globalLevel ?? null,
        roleFamily: query.roleFamily ?? null,
        country: query.country ?? null,
        city: query.city ?? null,
        currency: query.currency ?? null,
        minTC: query.minTC ?? null,
        maxTC: query.maxTC ?? null,
      },
      sort: { by: query.sortBy, order: query.sortOrder },
    },
  });
}

// ─── POST on this route is not allowed (use /ingest) ─────────────────────────
export async function POST(): Promise<NextResponse> {
  return NextResponse.json<ApiResponse<never>>(
    {
      success: false,
      error: "To submit data, use POST /api/v1/salaries/ingest",
      code: "METHOD_NOT_ALLOWED",
    },
    { status: 405 }
  );
}
