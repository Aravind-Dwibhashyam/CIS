/**
 * lib/hash.ts
 * Deduplication hash utility for salary records.
 *
 * SHA-256 of the business-key tuple:
 *   (companyId, companyLevelId, roleFamily, city, baseSalary, annualStock, bonus, submittedAt)
 *
 * Two records are considered duplicates if their entire compensation profile
 * at the same company/level/location/date matches exactly.
 */

import crypto from "crypto";

export function computeDedupHash(params: {
  companyId: string;
  companyLevelId: string;
  roleFamily: string;
  city: string;
  baseSalary: number;
  annualStock: number;
  bonus: number;
  submittedAt: Date;
}): string {
  const key = [
    params.companyId,
    params.companyLevelId,
    params.roleFamily,
    params.city.toLowerCase().trim(),
    params.baseSalary.toFixed(2),
    params.annualStock.toFixed(2),
    params.bonus.toFixed(2),
    params.submittedAt.toISOString(),
  ].join("|");

  return crypto.createHash("sha256").update(key).digest("hex");
}
