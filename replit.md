# NexusHub

A multi-domain innovation platform spanning 7 cutting-edge technology areas: Quantum Computing, DAO Communities, AI Personal Assistant, Mixed Reality Learning, Smart City Simulation, Neural Interface Apps, and Biometric Security.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/nexushub run dev` — run the frontend (port 19383)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + framer-motion + recharts + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — one file per domain: quantum, communities, assistant, learning, smartcity, neural, biometric, activity
- `artifacts/api-server/src/routes/` — one route file per domain (matches schema files)
- `artifacts/nexushub/src/` — React frontend with pages per domain

## Architecture decisions

- Domain-per-file schema organization: each of the 7 innovation domains has its own schema file and route file for clear separation.
- AI assistant uses canned domain-aware responses (no external AI API) — easily swappable for a real LLM call.
- Smart City simulation generates deterministic results based on simulation ID (seed-based, no heavy computation).
- Biometric verification uses server-side confidence simulation — real integration point for actual biometric SDK.
- Activity feed is pre-seeded and appended via inserts when domain actions occur.

## Product

NexusHub is a command center for 7 future-facing technology domains:
1. **Quantum Hub** — Collaborate on quantum computing projects with simulator access
2. **DAO Governance** — Create and govern decentralized communities via proposals & voting
3. **AI Assistant** — Domain-aware AI chat for health, finance, and productivity
4. **XR Learning** — Browse and enroll in Mixed Reality educational modules
5. **Urban Simulation** — Run smart city scenario simulations with analytics
6. **Neural Apps** — Browse BCI applications and start neural interface sessions
7. **Bio-Security** — Manage biometric profiles and verify identities

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `"user"` is a reserved word in PostgreSQL — always quote it as `"user"` in raw SQL or use Drizzle column aliases.
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Body schema component names must NOT match `<OperationIdPascal>Body` pattern (causes TS2308).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
