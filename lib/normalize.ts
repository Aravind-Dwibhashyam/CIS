/**
 * lib/normalize.ts
 * Company Name Normalization Engine
 *
 * Resolves all common variants of a company name to a single canonical form.
 * This runs at ingestion time — the DB only ever stores canonical names.
 *
 * Pipeline:
 *   raw input → trim → strip legal suffixes → lowercase → alias lookup → canonical
 *
 * If no alias match, falls back to a DB lookup by slug or name.
 */

import { prisma } from "./prisma";

// ─── Legal suffix patterns to strip ──────────────────────────────────────────
// Handles: "Google LLC", "Amazon.com Inc.", "Wipro Ltd.", "TCS Limited", etc.
const LEGAL_SUFFIX_REGEX =
  /[\s,\.]+(?:llc|inc|incorporated|corp|corporation|co|company|ltd|limited|gmbh|s\.?a\.?|plc|pte|pvt|private|technologies|technology|solutions|services|systems|group|holdings|ventures|global|india|usa|us|international|online|internet)\.?$/gi;

// ─── Static alias map ─────────────────────────────────────────────────────────
// Key: normalized variant (lowercase, no legal suffix, no punctuation)
// Value: canonical slug used in the DB
const ALIAS_MAP: Record<string, string> = {
  // Google
  "google":             "google",
  "alphabet":           "google",
  "google llc":         "google",
  "google inc":         "google",
  "google com":         "google",
  "googleinc":          "google",

  // Meta
  "meta":               "meta",
  "facebook":           "meta",
  "fb":                 "meta",
  "meta platforms":     "meta",
  "facebook inc":       "meta",

  // Amazon
  "amazon":             "amazon",
  "amazon com":         "amazon",
  "amazoncom":          "amazon",
  "amazon web services":"amazon",
  "aws":                "amazon",

  // Microsoft
  "microsoft":          "microsoft",
  "msft":               "microsoft",
  "microsoft corp":     "microsoft",

  // Apple
  "apple":              "apple",
  "apple inc":          "apple",
  "apple computer":     "apple",

  // Netflix
  "netflix":            "netflix",

  // Uber
  "uber":               "uber",
  "uber technologies":  "uber",

  // Airbnb
  "airbnb":             "airbnb",

  // Stripe
  "stripe":             "stripe",
  "stripe payments":    "stripe",

  // Salesforce
  "salesforce":         "salesforce",
  "salesforce com":     "salesforce",
  "sfdc":               "salesforce",
  "crm":                "salesforce",

  // LinkedIn
  "linkedin":           "linkedin",

  // Databricks
  "databricks":         "databricks",

  // Flipkart
  "flipkart":           "flipkart",
  "flipkart internet":  "flipkart",
  "walmart india":      "flipkart",

  // Swiggy
  "swiggy":             "swiggy",
  "bundl technologies": "swiggy",

  // Zepto
  "zepto":              "zepto",
  "kiranakart":         "zepto",

  // Infosys
  "infosys":            "infosys",
  "infosys bpo":        "infosys",

  // TCS
  "tcs":                "tcs",
  "tata consultancy services": "tcs",
  "tata consultancy":   "tcs",

  // Wipro
  "wipro":              "wipro",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Strips legal entity suffixes and normalizes whitespace.
 * "Google LLC" → "Google"
 * "Amazon.com, Inc." → "Amazon.com"
 */
function stripLegalSuffixes(name: string): string {
  let result = name.trim();
  // Iteratively strip suffixes (handles "Google Inc. LLC")
  let prev = "";
  while (prev !== result) {
    prev = result;
    result = result.replace(LEGAL_SUFFIX_REGEX, "").trim();
  }
  return result;
}

/**
 * Produces a URL-safe slug from a company name.
 * "Meta Platforms" → "meta-platforms"
 */
export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ─── Main export ──────────────────────────────────────────────────────────────

export interface NormalizeResult {
  companyId: string;
  canonicalName: string;
  slug: string;
}

/**
 * normalizeCompany(rawName)
 *
 * Resolves any raw company name string to a Company record in the DB.
 * Returns null if the company cannot be matched — the caller should reject
 * the ingestion payload with a 404/422.
 *
 * Steps:
 *  1. Strip legal suffixes
 *  2. Lowercase → alias map lookup → canonical slug
 *  3. DB lookup by slug
 *  4. Fallback: DB lookup by normalized name (partial match)
 */
export async function normalizeCompany(
  rawName: string
): Promise<NormalizeResult | null> {
  if (!rawName || typeof rawName !== "string") return null;

  const stripped = stripLegalSuffixes(rawName);
  const lower = stripped.toLowerCase().replace(/\s+/g, " ").trim();

  // Step 1: Static alias map lookup (fastest path)
  const slugFromAlias = ALIAS_MAP[lower];
  if (slugFromAlias) {
    const company = await prisma.company.findUnique({
      where: { slug: slugFromAlias },
      select: { id: true, name: true, slug: true },
    });
    if (company) {
      return { companyId: company.id, canonicalName: company.name, slug: company.slug };
    }
  }

  // Step 2: DB lookup by slug derived from the stripped name
  const derivedSlug = toSlug(stripped);
  const bySlug = await prisma.company.findUnique({
    where: { slug: derivedSlug },
    select: { id: true, name: true, slug: true },
  });
  if (bySlug) {
    return { companyId: bySlug.id, canonicalName: bySlug.name, slug: bySlug.slug };
  }

  // Step 3: DB lookup by canonical name (case-insensitive)
  const byName = await prisma.company.findFirst({
    where: { name: { equals: stripped, mode: "insensitive" } },
    select: { id: true, name: true, slug: true },
  });
  if (byName) {
    return { companyId: byName.id, canonicalName: byName.name, slug: byName.slug };
  }

  // No match found
  return null;
}
