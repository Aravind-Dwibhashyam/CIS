import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ApiResponse } from "@/lib/validators";

export async function GET() {
  const companies = await prisma.company.findMany({
    select: { id: true, name: true, slug: true, tier: true, hqCountry: true },
    orderBy: [{ tier: "asc" }, { name: "asc" }],
  });
  return NextResponse.json<ApiResponse<typeof companies>>({
    success: true,
    data: companies,
  });
}
