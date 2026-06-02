/**
 * CIS Seed Script — 500+ compensation records
 * Run: npm run db:seed
 *
 * Strategy:
 *  1. Upsert GlobalLevels (IC1–IC7)
 *  2. Upsert Companies (US + India tiers)
 *  3. Upsert CompanyLevels (native codes → GlobalLevel)
 *  4. Generate 500+ SalaryRecords with realistic compensation distributions
 */

import { PrismaClient, RoleFamily, Currency } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rand(min: number, max: number, decimals = 0): number {
  const v = Math.random() * (max - min) + min;
  return decimals > 0 ? parseFloat(v.toFixed(decimals)) : Math.round(v);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function dedupHash(...parts: (string | number)[]): string {
  return crypto.createHash("sha256").update(parts.join("|")).digest("hex");
}

function randomDate(daysBack: number): Date {
  return new Date(Date.now() - rand(0, daysBack) * 86_400_000);
}

// ─── Reference Data ───────────────────────────────────────────────────────────

const GLOBAL_LEVELS = [
  { code: "IC1", label: "Intern / Entry",      order: 1, description: "Internship or new-grad; high supervision, limited scope." },
  { code: "IC2", label: "Junior",               order: 2, description: "1–3 YoE; executes well-defined tasks with mentorship." },
  { code: "IC3", label: "Mid-Level",            order: 3, description: "3–6 YoE; owns features end-to-end with moderate oversight." },
  { code: "IC4", label: "Senior",               order: 4, description: "6–9 YoE; leads projects, mentors juniors, cross-team impact." },
  { code: "IC5", label: "Staff / Principal",    order: 5, description: "9–13 YoE; org-wide technical leadership and strategy." },
  { code: "IC6", label: "Sr. Staff / Dist.",    order: 6, description: "13+ YoE; sets multi-year technical direction." },
  { code: "IC7", label: "Fellow / VP-Eng",      order: 7, description: "Rare; company-defining technical authority." },
];

const COMPANIES = [
  // US Tier 1
  { name: "Google",     slug: "google",     domain: "google.com",     hqCountry: "US", tier: 1 },
  { name: "Meta",       slug: "meta",       domain: "meta.com",       hqCountry: "US", tier: 1 },
  { name: "Amazon",     slug: "amazon",     domain: "amazon.com",     hqCountry: "US", tier: 1 },
  { name: "Microsoft",  slug: "microsoft",  domain: "microsoft.com",  hqCountry: "US", tier: 1 },
  { name: "Apple",      slug: "apple",      domain: "apple.com",      hqCountry: "US", tier: 1 },
  { name: "Netflix",    slug: "netflix",    domain: "netflix.com",    hqCountry: "US", tier: 1 },
  // US Tier 2
  { name: "Uber",       slug: "uber",       domain: "uber.com",       hqCountry: "US", tier: 2 },
  { name: "Airbnb",     slug: "airbnb",     domain: "airbnb.com",     hqCountry: "US", tier: 2 },
  { name: "Stripe",     slug: "stripe",     domain: "stripe.com",     hqCountry: "US", tier: 2 },
  { name: "Salesforce", slug: "salesforce", domain: "salesforce.com", hqCountry: "US", tier: 2 },
  { name: "LinkedIn",   slug: "linkedin",   domain: "linkedin.com",   hqCountry: "US", tier: 2 },
  { name: "Databricks", slug: "databricks", domain: "databricks.com", hqCountry: "US", tier: 2 },
  // India Tier 1
  { name: "Flipkart",   slug: "flipkart",   domain: "flipkart.com",   hqCountry: "IN", tier: 1 },
  { name: "Swiggy",     slug: "swiggy",     domain: "swiggy.com",     hqCountry: "IN", tier: 1 },
  { name: "Zepto",      slug: "zepto",      domain: "zepto.com",      hqCountry: "IN", tier: 2 },
  // India Tier 2
  { name: "Infosys",    slug: "infosys",    domain: "infosys.com",    hqCountry: "IN", tier: 3 },
  { name: "TCS",        slug: "tcs",        domain: "tcs.com",        hqCountry: "IN", tier: 3 },
  { name: "Wipro",      slug: "wipro",      domain: "wipro.com",      hqCountry: "IN", tier: 3 },
];

// CompanyLevel definitions: [companySlug, nativeCode, nativeLabel, globalLevelCode]
const COMPANY_LEVELS: [string, string, string, string][] = [
  // Google (L3–L8)
  ["google", "L3",  "Software Engineer",          "IC2"],
  ["google", "L4",  "Software Engineer II",        "IC3"],
  ["google", "L5",  "Senior Software Engineer",    "IC4"],
  ["google", "L6",  "Staff Software Engineer",     "IC5"],
  ["google", "L7",  "Senior Staff Engineer",       "IC6"],
  ["google", "L8",  "Principal Engineer",          "IC7"],
  // Meta (E3–E8)
  ["meta", "E3",  "Software Engineer",            "IC2"],
  ["meta", "E4",  "Software Engineer",            "IC3"],
  ["meta", "E5",  "Senior Software Engineer",     "IC4"],
  ["meta", "E6",  "Staff Software Engineer",      "IC5"],
  ["meta", "E7",  "Senior Staff Engineer",        "IC6"],
  ["meta", "E8",  "Distinguished Engineer",       "IC7"],
  // Amazon (SDE I–Distinguished)
  ["amazon", "SDE-I",   "Software Development Engineer I",   "IC2"],
  ["amazon", "SDE-II",  "Software Development Engineer II",  "IC3"],
  ["amazon", "SDE-III", "Senior SDE",                        "IC4"],
  ["amazon", "P5",      "Principal SDE",                     "IC5"],
  ["amazon", "P6",      "Senior Principal SDE",              "IC6"],
  ["amazon", "P7",      "Distinguished Engineer",            "IC7"],
  // Microsoft (SDE–Partner)
  ["microsoft", "SDE",          "Software Engineer",           "IC2"],
  ["microsoft", "SDE-II",       "Software Engineer II",        "IC3"],
  ["microsoft", "Senior-SDE",   "Senior Software Engineer",    "IC4"],
  ["microsoft", "Principal",    "Principal Engineer",          "IC5"],
  ["microsoft", "Partner",      "Partner Engineer",            "IC6"],
  ["microsoft", "Distinguished","Distinguished Engineer",      "IC7"],
  // Apple (ICT2–ICT6)
  ["apple", "ICT2", "Software Engineer",           "IC2"],
  ["apple", "ICT3", "Software Engineer",           "IC3"],
  ["apple", "ICT4", "Senior Software Engineer",    "IC4"],
  ["apple", "ICT5", "Staff Software Engineer",     "IC5"],
  ["apple", "ICT6", "Principal Engineer",          "IC6"],
  // Netflix (no fixed levels — use seniority bands)
  ["netflix", "L4", "Software Engineer",           "IC3"],
  ["netflix", "L5", "Senior Software Engineer",    "IC4"],
  ["netflix", "L6", "Staff Engineer",              "IC5"],
  ["netflix", "L7", "Senior Staff Engineer",       "IC6"],
  // Uber (L3–L7)
  ["uber", "L3", "Software Engineer",              "IC2"],
  ["uber", "L4", "Software Engineer II",           "IC3"],
  ["uber", "L5", "Senior Software Engineer",       "IC4"],
  ["uber", "L6", "Staff Engineer",                 "IC5"],
  ["uber", "L7", "Senior Staff Engineer",          "IC6"],
  // Airbnb (L3–L6)
  ["airbnb", "L3", "Software Engineer",            "IC2"],
  ["airbnb", "L4", "Software Engineer II",         "IC3"],
  ["airbnb", "L5", "Senior Software Engineer",     "IC4"],
  ["airbnb", "L6", "Staff Engineer",               "IC5"],
  // Stripe (IC3–IC7 internal)
  ["stripe", "IC3", "Software Engineer",           "IC2"],
  ["stripe", "IC4", "Software Engineer II",        "IC3"],
  ["stripe", "IC5", "Senior Engineer",             "IC4"],
  ["stripe", "IC6", "Staff Engineer",              "IC5"],
  ["stripe", "IC7", "Principal Engineer",          "IC6"],
  // Salesforce (MTS–Principal)
  ["salesforce", "MTS",           "Member of Technical Staff",  "IC2"],
  ["salesforce", "SMTS",          "Senior MTS",                 "IC3"],
  ["salesforce", "Lead-MTS",      "Lead MTS",                   "IC4"],
  ["salesforce", "PMTS",          "Principal MTS",              "IC5"],
  // LinkedIn (SWE I–Staff)
  ["linkedin", "SWE-I",    "Software Engineer",          "IC2"],
  ["linkedin", "SWE-II",   "Software Engineer II",       "IC3"],
  ["linkedin", "Senior",   "Senior Software Engineer",   "IC4"],
  ["linkedin", "Staff",    "Staff Software Engineer",    "IC5"],
  // Databricks (L2–L6)
  ["databricks", "L2", "Software Engineer",             "IC2"],
  ["databricks", "L3", "Software Engineer II",          "IC3"],
  ["databricks", "L4", "Senior Software Engineer",      "IC4"],
  ["databricks", "L5", "Staff Engineer",                "IC5"],
  ["databricks", "L6", "Principal Engineer",            "IC6"],
  // Flipkart (SDE1–Principal)
  ["flipkart", "SDE1",      "Software Engineer",        "IC2"],
  ["flipkart", "SDE2",      "Software Engineer II",     "IC3"],
  ["flipkart", "SDE3",      "Senior SDE",               "IC4"],
  ["flipkart", "Principal", "Principal Engineer",       "IC5"],
  // Swiggy (SDE1–Staff)
  ["swiggy", "SDE1",  "Software Engineer",             "IC2"],
  ["swiggy", "SDE2",  "Software Engineer II",          "IC3"],
  ["swiggy", "SDE3",  "Senior SDE",                    "IC4"],
  ["swiggy", "Staff", "Staff Engineer",                "IC5"],
  // Zepto (L1–L4)
  ["zepto", "L1", "Software Engineer",                 "IC2"],
  ["zepto", "L2", "Software Engineer II",              "IC3"],
  ["zepto", "L3", "Senior Software Engineer",          "IC4"],
  ["zepto", "L4", "Staff Engineer",                    "IC5"],
  // Infosys (SE–Principal)
  ["infosys", "SE",         "Systems Engineer",         "IC2"],
  ["infosys", "SSE",        "Senior Systems Engineer",  "IC3"],
  ["infosys", "TL",         "Technology Lead",          "IC4"],
  ["infosys", "PM-INFOSYS", "Project Manager",          "IC5"],
  // TCS (ASE–Lead)
  ["tcs", "ASE",  "Assistant Systems Engineer",         "IC1"],
  ["tcs", "SE",   "Systems Engineer",                   "IC2"],
  ["tcs", "SSE",  "Senior Systems Engineer",            "IC3"],
  ["tcs", "TL",   "Team Lead",                          "IC4"],
  // Wipro (ET–PM)
  ["wipro", "ET",  "Engineer Trainee",                  "IC1"],
  ["wipro", "SE",  "Software Engineer",                 "IC2"],
  ["wipro", "SSE", "Senior Software Engineer",          "IC3"],
  ["wipro", "TL",  "Tech Lead",                         "IC4"],
];

// ─── Salary ranges per GlobalLevel code ───────────────────────────────────────
// [base_min, base_max, stock_min, stock_max, bonus_min, bonus_max]  (USD)
const US_COMP_RANGES: Record<string, [number, number, number, number, number, number]> = {
  IC1: [80_000,  110_000,  0,       20_000,  0,      8_000],
  IC2: [110_000, 155_000,  20_000,  80_000,  5_000,  20_000],
  IC3: [150_000, 220_000,  60_000,  180_000, 15_000, 40_000],
  IC4: [200_000, 310_000,  120_000, 300_000, 25_000, 70_000],
  IC5: [290_000, 420_000,  200_000, 500_000, 40_000, 120_000],
  IC6: [380_000, 550_000,  350_000, 800_000, 60_000, 180_000],
  IC7: [480_000, 700_000,  500_000, 1_200_000, 100_000, 300_000],
};

// INR ranges (annual, in INR)
const IN_COMP_RANGES: Record<string, [number, number, number, number, number, number]> = {
  IC1: [300_000,   600_000,  0,         0,         0,       50_000],
  IC2: [700_000,   1_500_000, 0,        300_000,   50_000,  150_000],
  IC3: [1_500_000, 3_000_000, 200_000,  800_000,   100_000, 400_000],
  IC4: [3_000_000, 6_000_000, 500_000,  2_000_000, 300_000, 800_000],
  IC5: [6_000_000, 12_000_000,1_500_000,5_000_000, 600_000, 1_500_000],
  IC6: [11_000_000,20_000_000,3_000_000,8_000_000, 1_000_000,3_000_000],
  IC7: [18_000_000,35_000_000,5_000_000,15_000_000,2_000_000,5_000_000],
};

const US_CITIES = ["San Francisco, CA", "Seattle, WA", "New York, NY", "Austin, TX", "Menlo Park, CA", "Cupertino, CA", "Redmond, WA", "Los Angeles, CA", "Chicago, IL", "Remote"];
const IN_CITIES = ["Bangalore", "Hyderabad", "Mumbai", "Pune", "Chennai", "Gurgaon", "Noida", "Remote"];

const ROLE_FAMILIES: RoleFamily[] = ["SWE", "PM", "DS", "ML", "EM", "DESIGN", "INFRA", "SECURITY", "QA"];

const SWE_TITLES: Record<string, string[]> = {
  IC1: ["Software Engineering Intern", "New Grad SWE"],
  IC2: ["Software Engineer", "Junior Software Engineer", "Associate SWE"],
  IC3: ["Software Engineer II", "Software Engineer", "Mid-Level SWE"],
  IC4: ["Senior Software Engineer", "Senior SWE"],
  IC5: ["Staff Software Engineer", "Principal Engineer", "Staff SWE"],
  IC6: ["Senior Staff Engineer", "Distinguished Engineer"],
  IC7: ["Fellow", "VP Engineering", "Distinguished Engineer"],
};

const OTHER_TITLES: Record<RoleFamily, string[]> = {
  SWE:      [],
  PM:       ["Product Manager", "Senior PM", "Staff PM", "Principal PM", "Group PM"],
  DS:       ["Data Scientist", "Senior Data Scientist", "Staff Data Scientist"],
  ML:       ["ML Engineer", "Senior ML Engineer", "Staff ML Engineer", "Research Scientist"],
  EM:       ["Engineering Manager", "Senior EM", "Director of Engineering"],
  DESIGN:   ["UX Designer", "Product Designer", "Senior Designer", "Design Lead"],
  INFRA:    ["SRE", "DevOps Engineer", "Platform Engineer", "Staff SRE"],
  SECURITY: ["Security Engineer", "Senior Security Engineer", "Staff Security Engineer"],
  QA:       ["QA Engineer", "SDET", "Senior SDET", "QA Lead"],
  SALES:    ["Account Executive", "Senior AE", "Enterprise AE"],
  FINANCE:  ["Financial Analyst", "Senior FA", "Finance Manager"],
  HR:       ["HR Business Partner", "Senior HRBP", "People Ops Lead"],
  OTHER:    ["Specialist", "Senior Specialist", "Lead"],
};

function getRawTitle(roleFamily: RoleFamily, globalLevelCode: string): string {
  if (roleFamily === "SWE") {
    return pick(SWE_TITLES[globalLevelCode] ?? SWE_TITLES["IC3"]);
  }
  const titles = OTHER_TITLES[roleFamily];
  return titles.length > 0 ? pick(titles) : pick(SWE_TITLES[globalLevelCode] ?? SWE_TITLES["IC3"]);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Seeding CIS database...\n");

  // 1. Upsert GlobalLevels
  console.log("  → Seeding GlobalLevels...");
  const globalLevelMap: Record<string, string> = {};
  for (const gl of GLOBAL_LEVELS) {
    const record = await prisma.globalLevel.upsert({
      where: { code: gl.code },
      create: gl,
      update: { label: gl.label, description: gl.description, order: gl.order },
    });
    globalLevelMap[gl.code] = record.id;
  }
  console.log(`     ✓ ${GLOBAL_LEVELS.length} GlobalLevels`);

  // 2. Upsert Companies
  console.log("  → Seeding Companies...");
  const companyMap: Record<string, string> = {};
  for (const co of COMPANIES) {
    const record = await prisma.company.upsert({
      where: { slug: co.slug },
      create: co,
      update: { name: co.name, domain: co.domain ?? null, tier: co.tier },
    });
    companyMap[co.slug] = record.id;
  }
  console.log(`     ✓ ${COMPANIES.length} Companies`);

  // 3. Upsert CompanyLevels
  console.log("  → Seeding CompanyLevels...");
  const companyLevelMap: Record<string, { id: string; globalLevelCode: string; companyHq: string }> = {};
  for (const [companySlug, nativeCode, nativeLabel, globalLevelCode] of COMPANY_LEVELS) {
    const companyId = companyMap[companySlug];
    const globalLevelId = globalLevelMap[globalLevelCode];
    if (!companyId || !globalLevelId) continue;

    const record = await prisma.companyLevel.upsert({
      where: { companyId_nativeCode: { companyId, nativeCode } },
      create: { companyId, globalLevelId, nativeCode, nativeLabel },
      update: { globalLevelId, nativeLabel },
    });

    const key = `${companySlug}::${nativeCode}`;
    const co = COMPANIES.find((c) => c.slug === companySlug)!;
    companyLevelMap[key] = { id: record.id, globalLevelCode, companyHq: co.hqCountry };
  }
  console.log(`     ✓ ${COMPANY_LEVELS.length} CompanyLevels`);

  // 4. Generate SalaryRecords
  console.log("  → Generating SalaryRecords (target: 540+)...");

  const clKeys = Object.keys(companyLevelMap);
  let inserted = 0;
  let skipped = 0;
  const TARGET = 540;

  // Weighted distribution: more records at IC3/IC4 (realistic data pyramid)
  const weightedKeys: string[] = [];
  for (const key of clKeys) {
    const { globalLevelCode } = companyLevelMap[key];
    const weight = { IC1: 1, IC2: 3, IC3: 5, IC4: 5, IC5: 3, IC6: 2, IC7: 1 }[globalLevelCode] ?? 3;
    for (let w = 0; w < weight; w++) weightedKeys.push(key);
  }

  while (inserted < TARGET) {
    const clKey = pick(weightedKeys);
    const cl = companyLevelMap[clKey];
    const [companySlug] = clKey.split("::");
    const companyId = companyMap[companySlug];
    const isUS = cl.companyHq === "US";
    const ranges = isUS ? US_COMP_RANGES[cl.globalLevelCode] : IN_COMP_RANGES[cl.globalLevelCode];
    if (!ranges) continue;

    const [bMin, bMax, sMin, sMax, boMin, boMax] = ranges;
    const baseSalary   = rand(bMin, bMax);
    const annualStock  = rand(sMin, sMax);
    const bonus        = rand(boMin, boMax);
    const totalCompensation = baseSalary + annualStock + bonus;

    const roleFamily   = pick(ROLE_FAMILIES);
    const city         = isUS ? pick(US_CITIES) : pick(IN_CITIES);
    const country      = isUS ? "US" : "IN";
    const currency     = isUS ? Currency.USD : Currency.INR;
    const rawTitle     = getRawTitle(roleFamily, cl.globalLevelCode);
    const yoeRange: Record<string, [number, number]> = {
      IC1: [0, 1], IC2: [1, 3], IC3: [3, 6], IC4: [6, 9], IC5: [9, 13], IC6: [13, 18], IC7: [16, 25],
    };
    const [yMin, yMax] = yoeRange[cl.globalLevelCode] ?? [1, 5];
    const yearsOfExperience = rand(yMin, yMax, 1);
    const submittedAt  = randomDate(730);

    const hash = dedupHash(companyId, cl.id, roleFamily, city, baseSalary, annualStock, bonus, submittedAt.toISOString());

    try {
      await prisma.salaryRecord.create({
        data: {
          companyId,
          companyLevelId: cl.id,
          roleFamily,
          rawTitle,
          yearsOfExperience,
          city,
          country,
          remote: city === "Remote",
          baseSalary,
          annualStock,
          bonus,
          totalCompensation,
          currency,
          submittedAt,
          dedupHash: hash,
        },
      });
      inserted++;
      if (inserted % 100 === 0) process.stdout.write(`     … ${inserted} records\n`);
    } catch {
      skipped++;
    }
  }

  console.log(`\n✅ Seed complete.`);
  console.log(`   Inserted : ${inserted} salary records`);
  console.log(`   Skipped  : ${skipped} (hash collisions)`);
  console.log(`   Companies: ${COMPANIES.length}`);
  console.log(`   Levels   : ${COMPANY_LEVELS.length} company-levels across ${GLOBAL_LEVELS.length} global tiers`);
}

main()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(async () => prisma.$disconnect());
