# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Clerk (via `@clerk/express` + `@clerk/react`)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## BodyTrack App

A full-stack fitness tracking web app. Served at `/` (root).

### Features
- User authentication via Clerk
- Weight logging (kg/lbs toggle) with BMI calculation
- Body measurements (waist, chest, arms, hips, thighs)
- BMI auto-calculation with category (underweight/normal/overweight/obese)
- Goals (target weight + target BMI)
- Dashboard with stats, Recharts line charts, weekly progress, streak tracking
- History pages with sortable tables and trend charts
- Theme system: pastel pink / soft blue / clean gray accents + dark mode

### Architecture
- Frontend: `artifacts/bodytrack` — React + Vite, Clerk auth, Recharts, Tailwind
- Backend: `artifacts/api-server` — Express 5 + Drizzle ORM + Clerk middleware
- DB Schema: `lib/db/src/schema/bodytrack.ts` — user_profiles, weight_logs, measurements, goals
- API Spec: `lib/api-spec/openapi.yaml`
- Generated hooks: `lib/api-client-react/src/generated/api.ts`

### Routes
- `GET/PUT /api/users/profile` — user profile management
- `GET/POST /api/weight-logs`, `DELETE /api/weight-logs/:id`
- `GET/POST /api/measurements`, `DELETE /api/measurements/:id`
- `GET/PUT /api/goals`
- `GET /api/dashboard/summary` — all dashboard stats
- `GET /api/dashboard/weekly-progress` — weekly summary
- `GET /api/dashboard/streak` — streak info
