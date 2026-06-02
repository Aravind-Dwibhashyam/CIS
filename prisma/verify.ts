/**
 * CIS Data Verification Script
 * Checks record counts, TC integrity, dedup uniqueness, and level mapping coverage.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function verify() {
  console.log("\n🔍 CIS Database Verification\n" + "─".repeat(45));

  // 1. Record counts
  const [companies, globalLevels, companyLevels, salaryRecords] = await Promise.all([
    prisma.company.count(),
    prisma.globalLevel.count(),
    prisma.companyLevel.count(),
    prisma.salaryRecord.count(),
  ]);

  console.log("\n📊 Record Counts:");
  console.log(`   Companies     : ${companies}   (expected 18)`);
  console.log(`   GlobalLevels  : ${globalLevels}    (expected 7)`);
  console.log(`   CompanyLevels : ${companyLevels}   (expected 84)`);
  console.log(`   SalaryRecords : ${salaryRecords} (expected 540)`);

  const countOk = companies === 18 && globalLevels === 7 && companyLevels === 84 && salaryRecords === 540;
  console.log(`   Status        : ${countOk ? "✅ All counts match" : "⚠️  Mismatch detected"}`);

  // 2. TC integrity — check that TC = base + stock + bonus for every record
  const badTC = await prisma.salaryRecord.findMany({
    where: {
      NOT: {
        totalCompensation: { gte: 0 }, // placeholder — real check below
      },
    },
    select: { id: true, baseSalary: true, annualStock: true, bonus: true, totalCompensation: true },
    take: 5,
  });

  // Manual check via raw query
  const tcCheck = await prisma.$queryRaw<{ bad_count: bigint }[]>`
    SELECT COUNT(*) as bad_count
    FROM salary_records
    WHERE ABS("totalCompensation" - ("baseSalary" + "annualStock" + bonus)) > 0.01
  `;
  const badTCCount = Number(tcCheck[0]?.bad_count ?? 0);
  console.log(`\n🧮 TC Integrity (TC = Base + Stock + Bonus):`);
  console.log(`   Records with bad TC : ${badTCCount} ${badTCCount === 0 ? "✅" : "❌"}`);

  // 3. Dedup uniqueness — all hashes should be distinct
  const totalHashes = await prisma.salaryRecord.count();
  const distinctHashes = await prisma.salaryRecord.groupBy({
    by: ["dedupHash"],
    _count: true,
  });
  const dupOk = distinctHashes.length === totalHashes;
  console.log(`\n🔑 Deduplication Hashes:`);
  console.log(`   Total records   : ${totalHashes}`);
  console.log(`   Distinct hashes : ${distinctHashes.length} ${dupOk ? "✅ All unique" : "❌ Duplicates found"}`);

  // 4. GlobalLevel coverage — every CompanyLevel maps to a GlobalLevel
  const unmappedLevels = await prisma.companyLevel.count({
    where: { globalLevelId: "" },
  });
  console.log(`\n🗺️  Level Mapping:`);
  console.log(`   CompanyLevels without GlobalLevel : ${unmappedLevels} ${unmappedLevels === 0 ? "✅" : "❌"}`);

  // 5. Sample data — spot check one record per currency
  console.log(`\n🧾 Sample Records:`);
  const samples = await prisma.salaryRecord.findMany({
    take: 4,
    orderBy: { totalCompensation: "desc" },
    include: {
      company: { select: { name: true } },
      companyLevel: {
        include: { globalLevel: { select: { code: true, label: true } } },
      },
    },
  });

  for (const r of samples) {
    const currency = r.currency;
    const fmt = currency === "USD"
      ? (n: number) => `$${(n / 1000).toFixed(0)}k`
      : (n: number) => `₹${(n / 100_000).toFixed(1)}L`;
    console.log(
      `   ${r.company.name.padEnd(12)} ${r.companyLevel.nativeCode.padEnd(8)} ` +
      `[${r.companyLevel.globalLevel.code}] ${r.roleFamily.padEnd(8)} ` +
      `Base:${fmt(r.baseSalary)} Stock:${fmt(r.annualStock)} TC:${fmt(r.totalCompensation)}`
    );
  }

  // 6. Breakdown by GlobalLevel
  console.log(`\n📈 Records by Global Level (data pyramid check):`);
  const byLevel = await prisma.$queryRaw<{ code: string; label: string; count: bigint }[]>`
    SELECT gl.code, gl.label, COUNT(sr.id) as count
    FROM global_levels gl
    LEFT JOIN company_levels cl ON cl."globalLevelId" = gl.id
    LEFT JOIN salary_records sr ON sr."companyLevelId" = cl.id
    GROUP BY gl.code, gl.label, gl.order
    ORDER BY gl.order
  `;
  for (const row of byLevel) {
    const bar = "█".repeat(Math.round(Number(row.count) / 12));
    console.log(`   ${row.code} (${row.label.padEnd(20)}): ${String(row.count).padStart(3)} ${bar}`);
  }

  console.log("\n" + "─".repeat(45));
  console.log("✅ Verification complete.\n");
}

verify()
  .catch((e) => { console.error("❌ Verification failed:", e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
