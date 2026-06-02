# Phase 1: Competitor Benchmarking & Feature Comparison Matrix
# Compensation Intelligence System (CIS)
> Research completed: 2026-06-02

---

## Section 1: Competitor Deep-Dive Analysis

---

### 🔵 1. Levels.fyi

#### What They Do
Levels.fyi was purpose-built to solve the cross-company level comparison problem — the founding insight being that "Senior Software Engineer" at Amazon (L5) is not the same as "Senior Software Engineer" at Meta (E5). It is the closest philosophical ancestor to CIS.

#### Data Structure
| Dimension            | Implementation                                               |
|----------------------|--------------------------------------------------------------|
| Primary key          | (Company, Role Family, Level) — e.g., (Google, SWE, L5)     |
| TC Model             | Base + Annual Stock Value (RSU/yr) + Bonus = TC              |
| Level notation       | Company-native (L3–L8 for Google, E3–E9 for Meta, etc.)     |
| Cross-company mapping| Proprietary internal tier map (e.g., Google L5 ≈ Meta E5 ≈ Amazon SDE II) |
| Verification         | Optional offer letter / W-2 upload                           |
| Data ingestion       | Web form (crowdsourced)                                      |
| Geographic dimension | Country + Metro area                                         |
| Role families        | SWE, PM, Design, Data, EM, and more                          |

#### Key Strengths
- **Level-first philosophy**: The killer feature. The entire schema revolves around levels, not just titles.
- **TC decomposition**: Explicitly separates Base, Annual Stock, and Bonus — critical for meaningful comparisons.
- **Horizontal comparability**: Published equivalency tables let users compare across companies.
- **Data density**: Millions of verified submissions concentrated in top-tier tech.
- **Data Explorer**: Trend analysis, YoY growth, percentile distributions.

#### Critical Weaknesses
- **FAANG-heavy bias**: Near-useless for mid-market, non-SWE roles, or India-specific companies.
- **No programmatic ingestion API**: Form-only submission; no bulk data pipeline.
- **Level naming opacity**: Each company's native level system is preserved, complicating automation.
- **No global normalization layer**: "L5 at Google" and "L5 at Apple" are stored separately with no common canonical level model.
- **No deduplication logic exposed**: Unknown how duplicate submissions are handled.
- **Stale data risk**: Older entries remain in aggregate calculations without time-decay weighting.

---

### 🟠 2. 6figr

#### What They Do
6figr positions itself as a "compensation trust layer" — a B2B-oriented platform that uses document-verified data and direct HRIS/payroll integrations to produce defensible pay benchmarks. It also serves job seekers via a public-facing tool.

#### Data Structure
| Dimension            | Implementation                                               |
|----------------------|--------------------------------------------------------------|
| Primary key          | (Company, Job Family, Level/Seniority Tier, Skills, YoE)    |
| TC Model             | Base + Variable Pay + Long-Term Incentives (LTI/RSU)        |
| Level notation       | Standardized "P-level" framework (P1–P7) overlaid on company native levels |
| Cross-company mapping| Proprietary job-leveling framework; 90+ job families        |
| Verification         | Document upload (offer letters, W-2s, paystubs) + HRIS/ATS integrations |
| Data ingestion       | Self-report + verified document upload + employer integrations |
| Geographic dimension | Country, city, metro                                         |
| Role families        | 90+ job families including non-engineering roles             |
| Percentiles          | P10, P25, P50, P75, P90                                      |

#### Key Strengths
- **Strongest verification model**: Direct payroll/HRIS integrations remove self-reporting bias.
- **Standardized P-level framework**: A universal seniority taxonomy that maps all companies to common tiers — the gold standard for horizontal comparability.
- **Broadest job family coverage**: 90+ families vs. Levels.fyi's ~8.
- **Percentile breakdowns**: P10–P90 gives full distribution rather than just a mean.
- **Employer tools**: Merit planning, compensation bands, budget simulation — B2B moat.
- **Vesting schedule tracking**: Captures equity structure, not just annual RSU value.

#### Critical Weaknesses
- **High barrier to data contribution**: Document verification deters casual submission.
- **Limited India-specific data**: Primarily US-market optimized.
- **Opaque level-mapping algorithm**: P-level assignment is proprietary; no transparent ruleset.
- **Skills-based querying adds complexity**: Querying requires knowing specific skills to filter correctly.
- **No public comparison workspace**: No side-by-side company vs. company tier grid.

---

### 🟢 3. AmbitionBox

#### What They Do
AmbitionBox is the dominant Indian market salary and company-culture review platform, owned by Info Edge (parent of Naukri). It aggregates crowd-sourced salary data primarily in CTC (Cost to Company) format for Indian companies.

#### Data Structure
| Dimension            | Implementation                                               |
|----------------------|--------------------------------------------------------------|
| Primary key          | (Company, Designation/Title, City)                           |
| TC Model             | Annual CTC (a single blended figure)                         |
| Level notation       | **Title-first** (no level mapping at all)                   |
| Cross-company mapping| **None** — strictly title-based comparison                  |
| Verification         | None — fully self-reported                                   |
| Data ingestion       | Web form; 40M+ self-reported records                         |
| Geographic dimension | Indian cities                                                |
| Breakdown            | Minimum, Average, Maximum CTC only                           |
| Reports count        | Exposed to indicate data reliability                         |

#### Key Strengths
- **Scale**: 40M+ records, massive India-specific coverage.
- **Accessibility**: No signup required; frictionless submission and retrieval.
- **Culture + Salary combined**: Reviews and compensation on one platform.
- **In-hand salary calculator**: Useful for Indian tax slab-based net pay estimation.
- **Non-tech breadth**: Covers BFSI, manufacturing, government, and other non-tech sectors.

#### Critical Weaknesses
- **Title-first, not level-first**: "Senior Software Engineer" is stored and compared by title alone, with no level structure. Comparing across companies is meaningless.
- **CTC blending**: Mixes fixed, variable, retiral benefits, and perks into a single CTC figure — TC components are invisible.
- **No TC decomposition**: Base, bonus, ESOPs, and LTI are not separately tracked.
- **Zero verification**: Data quality is entirely uncontrolled; known to systematically understate top-end comp.
- **No percentile modeling**: Only min/avg/max — no distribution visibility.
- **No horizontal comparability**: You cannot compare "L4 at Flipkart" vs. "L4 at Amazon India" in a structured way.
- **No public API**: Data is only available via scraping.

---

### 🔴 4. Glassdoor

#### What They Do
Glassdoor is a broad employment platform (reviews, jobs, salaries) acquired by Recruit Holdings. Its salary feature is a byproduct of the core job search and company review business — not its primary focus.

#### Data Structure
| Dimension            | Implementation                                               |
|----------------------|--------------------------------------------------------------|
| Primary key          | (Job Title, Company, Location)                               |
| TC Model             | Base salary + variable pay estimate (blended)                |
| Level notation       | Experience tiers (Entry, Mid, Senior, Lead, Manager)         |
| Cross-company mapping| **None** — title-and-experience matching only               |
| Verification         | None; "give-to-get" gating                                   |
| Data ingestion       | Web form; ML-augmented with government labor statistics       |
| Geographic dimension | Country, city, metro                                         |
| Confidence ratings   | High / Medium / Low (based on submission volume/recency)     |
| Percentiles          | P10, P50, P90                                                |

#### Key Strengths
- **Breadth**: Covers virtually all industries, countries, and role types.
- **Confidence ratings**: Transparency about data reliability is a UX win.
- **ML augmentation**: Fills gaps in low-submission areas using government labor data.
- **"Total Pay" disambiguation**: Separates base salary from variable pay (though imprecisely).
- **Integration with job listings**: Salary context shown directly in job cards — powerful UX.

#### Critical Weaknesses
- **Title-experience, not level-based**: No level system; "Senior" is a subjective self-label.
- **No horizontal comparability**: Cannot structurally compare same-level roles across companies.
- **No stock/equity decomposition**: RSUs and equity are buried inside "variable pay" without visibility.
- **Give-to-get gating reduces credibility**: Users are incentivized to submit regardless of accuracy.
- **Aggregate blending**: ML-blended estimates obscure actual distribution; medians can be misleading.
- **Not an intelligence platform**: Salary data is a feature, not the product.
- **Data staleness**: No clearly enforced time-decay on older records.

---

## Section 2: Feature Comparison Matrix

| Feature / Dimension                     | Levels.fyi     | 6figr          | AmbitionBox    | Glassdoor      | **CIS (Ours)**         |
|------------------------------------------|:--------------:|:--------------:|:--------------:|:--------------:|:----------------------:|
| **Data Model**                           |                |                |                |                |                        |
| Level-first schema (not title-first)     | ✅             | ✅             | ❌             | ❌             | ✅ (core primitive)    |
| Global horizontal level normalization    | Partial        | Partial (P-lvl)| ❌             | ❌             | ✅ (canonical tiers)   |
| Company-specific native level storage   | ✅             | ✅             | ❌             | ❌             | ✅                     |
| **TC Decomposition**                     |                |                |                |                |                        |
| Base salary                              | ✅             | ✅             | ❌ (CTC blob)  | Partial        | ✅                     |
| Annual stock / RSU value                 | ✅             | ✅             | ❌             | ❌             | ✅                     |
| Bonus                                    | ✅             | ✅             | ❌             | Partial        | ✅                     |
| Total Compensation (TC = B+S+Bo)         | ✅             | ✅             | ❌             | Partial        | ✅ (computed, enforced)|
| Vesting schedule detail                  | ❌             | ✅             | ❌             | ❌             | ❌ (Phase 2+ scope)    |
| **Data Quality**                         |                |                |                |                |                        |
| Document verification                    | Optional       | ✅ (strong)    | ❌             | ❌             | ❌ (out of MVP scope)  |
| Deduplication logic                      | Unknown        | Unknown        | ❌             | Unknown        | ✅ (explicit rule)     |
| Malformed payload rejection              | Unknown        | Unknown        | ❌             | Unknown        | ✅ (Zod + business rules)|
| Company name normalization               | Manual/partial | Unknown        | ❌             | Unknown        | ✅ (normalization engine)|
| **Comparability & Analysis**             |                |                |                |                |                        |
| Side-by-side company comparison grid     | ❌             | ❌             | ❌             | ❌             | ✅ (core feature)      |
| Percentile distribution (P10–P90)        | Partial        | ✅             | ❌             | ✅             | ✅ (aggregation layer) |
| Base vs. Stock vs. Bonus visualization   | ✅             | ✅             | ❌             | ❌             | ✅ (Recharts)          |
| Cross-company tier equivalency table     | Partial        | Partial        | ❌             | ❌             | ✅ (canonical model)   |
| **Ingestion & API**                      |                |                |                |                |                        |
| Programmatic ingestion API               | ❌             | Partial (B2B)  | ❌             | ❌             | ✅ (POST /api/v1/salaries/ingest)|
| Public retrieval API                     | ❌             | ❌             | ❌             | ❌             | ✅ (GET /api/v1/salaries)|
| Zod schema validation on ingestion       | ❌             | Unknown        | ❌             | ❌             | ✅                     |
| **UI & UX**                              |                |                |                |                |                        |
| Sortable, filterable data table          | ✅             | ✅             | Partial        | ✅             | ✅                     |
| Multi-column filtering (role/level/loc)  | ✅             | ✅             | Partial        | Partial        | ✅                     |
| Cursor-based pagination                  | Unknown        | Unknown        | Unknown        | Unknown        | ✅                     |
| Charts (Base vs. Equity)                 | ✅             | ✅             | ❌             | ❌             | ✅                     |
| **Reliability**                          |                |                |                |                |                        |
| Global React error boundaries            | Unknown        | Unknown        | Unknown        | Unknown        | ✅ (Phase 5)           |
| Graceful API failure modes               | Unknown        | Unknown        | Unknown        | Unknown        | ✅ (Phase 5)           |
| **Market Coverage**                      |                |                |                |                |                        |
| US tech companies                        | ✅ (dominant)  | ✅             | ❌             | ✅             | ✅ (seed data)         |
| India companies / Indian market          | Partial        | ❌             | ✅ (dominant)  | Partial        | ✅ (seed data)         |
| Non-engineering roles                    | Partial        | ✅             | ✅             | ✅             | ✅ (schema supports)   |

---

## Section 3: Strategic Differentiation — What CIS Does Differently

Based on the analysis above, CIS's four hard differentiators vs. all four competitors are:

### 1. 🏗️ Canonical Global Level Model
Neither Levels.fyi nor 6figr expose a clean, transparent, open canonical level taxonomy. CIS will maintain a `GlobalLevel` table (e.g., IC1–IC7 for individual contributors) that every company's native level maps to — enabling a true apples-to-apples horizontal comparison across *any* companies in the dataset.

### 2. ⚙️ Programmatic, Validated Ingestion API
No competitor exposes a public `POST` API for structured data ingestion. CIS's `/api/v1/salaries/ingest` endpoint with Zod validation, company normalization, TC auto-computation, and deduplication rejection makes CIS machine-writable — a fundamentally different data architecture.

### 3. 🔲 Side-by-Side Comparison Workspace
No competitor (including Levels.fyi) offers a dedicated UI for placing Company A vs. Company B vs. Company C in a structured grid, filtered by equivalent global level. This is the flagship UI feature of CIS.

### 4. 🧹 Normalization as a System Primitive
Company name normalization (Google LLC → Google), TC defaulting (null stock → 0), and payload deduplication are explicit, code-level business rules — not afterthoughts. In all four competitors, these are either absent or opaque. In CIS, they are a first-class module (`lib/normalize.ts`).

---

*End of Phase 1. Awaiting confirmation to proceed to Phase 2: Database Schema & Seeding.*
