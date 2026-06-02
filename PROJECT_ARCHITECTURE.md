# PROJECT_ARCHITECTURE.md
# Compensation Intelligence System (CIS)
> **Hackathon Track C** | Production-Grade MVP
> Last Updated: 2026-06-02

---

## 🗂 Table of Contents
1. [System Overview](#system-overview)
2. [Tech Stack](#tech-stack)
3. [Directory Structure](#directory-structure)
4. [Phase Log](#phase-log)
5. [Database Schema](#database-schema)
6. [API Contract](#api-contract)
7. [Normalization Rules](#normalization-rules)
8. [Frontend Architecture](#frontend-architecture)
9. [Error Handling Strategy](#error-handling-strategy)
10. [Deployment Notes](#deployment-notes)

---

## System Overview
A production-grade Compensation Intelligence Platform designed around the principle that **levels matter more than titles**. The system enables structured, normalized, and horizontally comparable compensation data collection, presentation, and analysis across companies and roles.

**Core Design Principles:**
- Level-first data modeling (not title-first)
- Strict input normalization at ingestion time
- Horizontal tier equivalency across organizations
- Data-dense, corporate UI over visual flash
- Resilient APIs that degrade gracefully

---

## Tech Stack
| Layer        | Technology                                          |
|--------------|-----------------------------------------------------|
| Frontend     | Next.js (App Router), React, TypeScript, TailwindCSS|
| Backend      | Next.js API Routes, Node.js, TypeScript             |
| ORM          | Prisma                                              |
| Database     | PostgreSQL (Neon/Railway for deployment)            |
| Validation   | Zod                                                 |
| Charts       | Recharts                                            |
| Deployment   | Vercel (Frontend + APIs)                            |

---

## Directory Structure
> To be populated as files are created in Phase 2+.

```
/cis
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed script (500+ records)
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── page.tsx          # Home / salary table
│   │   ├── compare/          # Side-by-side comparison workspace
│   │   └── api/
│   │       └── v1/
│   │           ├── salaries/
│   │           │   ├── route.ts         # GET /api/v1/salaries
│   │           │   └── ingest/
│   │           │       └── route.ts     # POST /api/v1/salaries/ingest
│   ├── components/           # Reusable React components
│   ├── lib/
│   │   ├── prisma.ts         # Prisma client singleton
│   │   ├── normalize.ts      # Company name normalization engine
│   │   └── validators.ts     # Zod schemas
│   └── types/                # Shared TypeScript types
├── .env.local                # DB connection string (not committed)
├── PROJECT_ARCHITECTURE.md   # This file (maintained at /home/dwibh/CIS/)
└── package.json
```

---

## Phase Log
| Phase | Title                                     | Status      |
|-------|-------------------------------------------|-------------|
| 1     | Competitor Benchmarking & Feature Matrix  | ✅ Complete  |
| 2     | Database Schema & Seeding                 | ⬜ Pending   |
| 3     | Backend Ingestion APIs & Normalization    | ⬜ Pending   |
| 4     | Frontend Table, Filters, Charts           | ⬜ Pending   |
| 5     | Error Isolation & Edge Case Defense       | ⬜ Pending   |

### Phase 1 Key Findings (drives Phase 2 schema)
- **Levels.fyi**: Level-first model, explicit TC decomposition (Base+Stock+Bonus), but no canonical global level taxonomy and no public API.
- **6figr**: Best verification model and P-level standardization; 90+ job families; B2B-oriented; no public comparison workspace.
- **AmbitionBox**: Title-first (no levels), CTC blob (no TC decomposition), zero verification — primary reference for what NOT to build.
- **Glassdoor**: Broad but shallow; title+experience model, ML-augmented, no horizontal comparability.
- **CIS Differentiators confirmed**: (1) Canonical GlobalLevel taxonomy for horizontal comparability, (2) Programmatic POST ingestion API with Zod validation, (3) Side-by-side comparison workspace UI, (4) Normalization as a system primitive (`lib/normalize.ts`).
- **Artifact**: See `phase1_competitor_benchmarking.md` for full analysis and feature matrix.

---

## Database Schema
> To be defined in Phase 2.

---

## API Contract
> To be defined in Phase 3.

---

## Normalization Rules
> To be defined in Phase 3.

---

## Frontend Architecture
> To be defined in Phase 4.

---

## Error Handling Strategy
> To be defined in Phase 5.

---

## Deployment Notes
> To be completed post-build.

---

*This file is updated incrementally via delta patches at the end of each phase. Full rewrites are prohibited to conserve context tokens.*
