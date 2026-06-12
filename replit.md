# SkyBook — Airline Reservation System

A full-stack airline reservation and booking platform where users can search flights, select seats, make mock payments, and manage bookings — with an admin dashboard for managing flights, airports, aircraft, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/web run dev` — run the frontend (port 22333)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — rebuild lib declarations (run after schema changes)
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed DB with sample data
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, JWT auth (jsonwebtoken + bcryptjs)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Frontend: React + Vite, wouter (routing), shadcn/ui, Tailwind CSS
- State: @tanstack/react-query, generated Orval hooks
- Charts: recharts
- Toasts: sonner
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema source of truth (users, airports, aircraft, flights, seats, bookings, payments, tickets)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)
- `artifacts/api-server/src/routes/` — all API route handlers
- `artifacts/web/src/pages/` — all page components
- `artifacts/web/src/pages/admin/` — admin panel pages
- `artifacts/web/src/context/AuthContext.tsx` — JWT auth context
- `artifacts/web/src/lib/auth.ts` — token storage (localStorage key: `skybook_token`)
- `scripts/src/seed.ts` — DB seed script

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval → typed hooks + Zod schemas; never write fetch calls by hand in the frontend
- JWT stored in localStorage (`skybook_token`); injected via `setAuthTokenGetter` from `@workspace/api-client-react` custom-fetch
- Seats auto-generated when a flight is created: rows 1-2=first (3× price), 3-6=business (2×), rest=economy
- Admin routes are protected by `requireAdmin` middleware; user routes by `requireAuth`
- Always run `pnpm run typecheck:libs` after any schema or lib change before running leaf package typechecks

## Product

- **User-facing:** search flights by origin/destination/date, view interactive seat map, select seat by class, fill passenger details, mock payment, confirmation + e-ticket, view/cancel booking history
- **Admin:** CRUD for flights, airports, aircraft; user management; analytics dashboard (revenue chart, occupancy, popular routes)
- **Auth:** register/login with JWT; two demo accounts seeded: `admin@skybook.com / admin123`, `user@skybook.com / user123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any `lib/*` schema or export change, run `pnpm run typecheck:libs` first or the API server typecheck will show false "no exported member" errors
- TanStack Query v5 `UseQueryOptions` requires `queryKey`; generated hook options must be cast with `as any` when passing only `enabled`
- Do not run `pnpm run dev` at workspace root — each artifact needs `PORT`/`BASE_PATH` from workflow config
- Orval-generated files are in `lib/api-client-react/src/generated/` — do not edit manually, re-run codegen after openapi.yaml changes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
