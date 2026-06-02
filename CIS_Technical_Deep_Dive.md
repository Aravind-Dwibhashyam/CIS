# Compensation Intelligence System (CIS) — Technical Deep Dive

This document serves as a comprehensive, inch-by-inch explanation of the Compensation Intelligence System (CIS). It covers the core architectural decisions, data flows, and code implementations that power the platform.

---

## 1. Core Concept & Philosophy

The fundamental problem CIS solves is **Data Fragmentation in Tech Compensation**. 
If an engineer submits their salary as a "Software Engineer II" at "Google" and another submits "L4 SDE" at "Alphabet Inc.", standard systems treat these as distinct roles. CIS solves this via a **Strict Normalization Pipeline**. 

Every incoming data point is forcibly mapped to a universal **IC1–IC7 (Individual Contributor)** horizontal tier system, allowing true side-by-side benchmarking across companies. Furthermore, the system never trusts user-submitted "Total Compensation" (TC). TC is always computed server-side to ensure absolute data integrity.

---

## 2. Technology Stack & Infrastructure

The project is built on a modern, serverless-ready full-stack architecture:

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript 5.9 (Strict Mode)
- **Database:** PostgreSQL (Hosted on Neon serverless)
- **ORM:** Prisma
- **Validation:** Zod
- **Styling:** Tailwind CSS (Custom Light/Corporate Theme)
- **Visualization:** Recharts

### The Dual TypeScript Configuration
Because the project mixes Next.js (browser/bundler environment) with raw Node.js scripts (Prisma seed scripts), we implemented a **dual-tsconfig architecture**.
- `/tsconfig.json`: Defines the Next.js environment (`"moduleResolution": "bundler"`, isolated modules).
- `/prisma/tsconfig.json`: Defines the Node.js environment (`"moduleResolution": "node"`), allowing scripts like `seed.ts` to run without conflicting with Next.js's DOM typings.

---

## 3. Database Schema Architecture

The database is highly relational, designed to enforce the normalization hierarchy.

1. **`GlobalLevel`**: The universal horizontal tiers (`IC1` through `IC7`). This is the anchor point for all comparisons.
2. **`Company`**: Represents a canonical entity (e.g., `Meta`). Includes a `tier` classification (T1=FAANG, T2=Unicorn, T3=Enterprise) and a URL-friendly `slug`.
3. **`CompanyLevel`**: The bridge table. It maps a company's proprietary leveling system (e.g., Google's `L5`) to the `GlobalLevel` (e.g., `IC4`).
4. **`SalaryRecord`**: The actual compensation data. It links to `Company` and `CompanyLevel`. It stores raw values (Base, Stock, Bonus), the calculated `totalCompensation`, and a `dedupHash`.

---

## 4. The Backend: Data Ingestion & Retrieval

The backend is exposed via Next.js Route Handlers in `app/api/v1/`.

### The Ingestion Pipeline (`POST /api/v1/salaries/ingest`)
When a payload hits the ingest endpoint, it runs through an 8-step gauntlet:

1. **Schema Validation:** Zod validates the shape, types, and constraints (e.g., no negative salaries) of the incoming JSON.
2. **Normalization Engine (`lib/normalize.ts`):** 
   - Strips legal suffixes (e.g., ", LLC", " Inc.").
   - Runs the string against a static alias map (`"alphabet"` -> `"Google"`, `"fb"` -> `"Meta"`).
   - Attempts a direct database lookup against the `slug` or `name`.
   - *If the company isn't known, ingestion halts with a 422 error.*
3. **Level Resolution:** The submitted `nativeLevel` (e.g., "E5") is queried against the resolved company's `CompanyLevel` mappings. 
   - *If invalid, it halts and returns the valid levels for that company.*
4. **Server-Side TC Computation:** `Total Compensation = Base + Stock + Bonus`. Missing values default to 0. The client's math is ignored.
5. **Deduplication Hashing (`lib/hash.ts`):** A SHA-256 hash is generated using the company, level, role, location, base, stock, bonus, and submission date. 
6. **Conflict Check:** If this exact hash exists in the database, the API returns a `409 Conflict` to prevent duplicate spam.
7. **Insertion:** The record is safely written to PostgreSQL via Prisma.

### The Retrieval Engine (`GET /api/v1/salaries`)
This endpoint powers the frontend data table and comparison tools.

1. **Dynamic Filtering:** Query parameters (e.g., `?company=google&globalLevel=IC4`) are translated into a Prisma `WHERE` clause dynamically.
2. **Multi-Column Sorting:** Accepts `sortBy` and `sortOrder` to sort by any numeric field.
3. **Cursor-Based Pagination:** Instead of slow SQL `OFFSET`, the API uses `cursor` pagination. The frontend receives a `nextCursor`, which is a Base64-URL-encoded JSON string containing the `id` and the `sortValue` of the last item. This ensures lightning-fast queries even at a million rows.

---

## 5. The Frontend Architecture

The frontend uses Next.js Client Components (`"use client"`) for highly interactive data grids, built on a clean, corporate Light Theme design system via Tailwind.

### 1. `SalaryTable` & Home Page (`app/page.tsx`)
- **State Management:** Uses React `useState` to manage a complex `filters` object.
- **Debouncing:** When a user types in the filter bar, an `useEffect` with a `setTimeout` delays the API call by 250ms to prevent spamming the backend.
- **Cursor Stack:** To enable "Previous Page" navigation with cursor pagination, the component maintains an array of past cursors.
- **Data Density:** The table uses tabular monospace fonts (`tabular-nums`) for currency alignment, and a custom `TCBar` component visually breaks down Base/Stock/Bonus ratios within the table cell.

### 2. Comparison Workspace (`app/compare/page.tsx`)
This is the analytical heart of the application.
- **Multi-Fetch Workflow:** When a user selects up to 3 companies and an IC tier, `Promise.all()` dispatches parallel fetch requests to the `GET /api/v1/salaries` endpoint.
- **Client-Side Aggregation:** The component calculates `mean`, `median`, `min`, and `max` on the fly based on the returned dataset.
- **Visualizations:** The aggregated data is piped into a `Recharts` stacked bar chart, providing an immediate visual comparison of compensation structures (e.g., Amazon's cash-heavy structure vs. Google's stock-heavy structure).

---

## 6. Resilience & Edge Case Defense

Production applications must fail gracefully.

1. **Prisma Singleton (`lib/prisma.ts`):** In Next.js dev mode, files are re-executed constantly. Without a singleton pattern, this spawns thousands of active Postgres connections, crashing the database. We attach the Prisma instance to `globalThis` to recycle the connection pool.
2. **Component Boundaries (`app/error.tsx`):** If a specific component (like the Chart) receives malformed data and crashes, this Next.js boundary catches it, displaying a localized "Something went wrong" card while keeping the rest of the app functional.
3. **Global Boundaries (`app/global-error.tsx`):** If a catastrophic error occurs at the root layout (e.g., a font loader fails), this replaces the standard Next.js raw error screen with a branded, professional fallback UI.

---

## Summary of the Data Flow
1. **Raw data** enters via API -> 2. **Zod** validates types -> 3. **Normalizer** resolves to Canonical Company -> 4. **Levels** resolve to IC scale -> 5. **TC & Hash** are computed -> 6. **Prisma** saves to DB -> 7. **Frontend GET** requests filtered data -> 8. **React** renders the normalized comparison.
