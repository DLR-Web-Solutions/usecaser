# Project Context (canonical)

> **For AI agents:** Read this file before planning or coding. Prefer it over scanning the whole repo. Keep it short and accurate—update it when the stack or architecture changes.

## What is this project?

- **Name:** Usecaser
- **One-liner:** Fast structured use case builder for solo developers — map User Types → Capabilities → "When..." scenarios and export clean Markdown specs.
- **Kind:** Internal tool
- **Status:** Active

## Stack

| Layer                     | Choice                                                                             |
| :------------------------ | :--------------------------------------------------------------------------------- |
| Runtime / package manager | Bun                                                                                |
| Backend                   | Hono (Bun HTTP server serving `/api/*`, `/health`, `/ready`, and built SPA)        |
| Frontend                  | React 19 + Vite + TypeScript + Tailwind CSS v4 (DLR Web Solutions Brand Kit)       |
| Database                  | SQLite via `bun:sqlite` (`DATABASE_URL`, default `./data/usecaser.sqlite`)         |
| Validation                | Zod (shared schemas in `src/shared/`); React forms → react-hook-form + Zod         |
| Frontend HTTP             | Axios shared client (`src/client/lib/http.ts`) + entity adapters                   |
| Auth                      | None (local single-user internal tool; no auth middleware required in v1)          |
| Styling                   | One theme token file (`src/client/styles/theme.css`) + `src/client/components/ui/` |

## Architecture

- App code lives under `src/shared`, `src/server`, and `src/client`.
- Backend layers: **controllers → services → repositories** under `src/server/`.
- Frontend never binds UI to raw API payloads—use adapters (`src/client/adapters/`).
- UI: one theme file (`src/client/styles/theme.css`) plus shared primitives in `src/client/components/ui/`.
- Kitchen sink route: `/kitchen-sink` implemented at `src/client/pages/kitchen-sink/KitchenSinkPage.tsx` (imports and renders shared UI primitives, including ~390px mobile preview).

## Major modules

| Module                 | Path / notes                                               |
| :--------------------- | :--------------------------------------------------------- |
| Shared contracts       | `src/shared/schemas.ts`, `src/shared/markdown.ts`          |
| SQLite & migrations    | `src/server/db/database.ts`                                |
| Repositories           | `src/server/repositories/`                                 |
| Services               | `src/server/services/`                                     |
| Controllers & routes   | `src/server/controllers/`, `src/server/routes/`            |
| UI tokens & primitives | `src/client/styles/theme.css`, `src/client/components/ui/` |
| Kitchen sink           | `src/client/pages/kitchen-sink/KitchenSinkPage.tsx`        |
| Workspace & Matrix     | `src/client/pages/workspace/`, `src/client/components/`    |

## Auth & authorization

- **Authentication:** None in v1 (local-first workspace stored on disk).
- **Authorization:** Open local workspace; if multi-user hosting is added later, enforce authz server-side per `docs/01-product/roles-permissions.md`.

## APIs

- **Style:** REST JSON (`/api/*`) + liveness/readiness (`/health`, `/ready`).
- **Errors:** `{ error: { code, message, details } }` with proper HTTP status codes; no stack traces in production.
- **Conventions:** See `docs/04-standards/api-conventions.md`.

## Data

- Schema notes: `docs/05-database/schema.md`
- Migrations: Idempotent SQLite DDL executed on database open in `src/server/db/database.ts`.
- Data access exception: Uses `bun:sqlite` directly inside repositories instead of Prisma to avoid external DB/ORM overhead for a lightweight local tool.
- Soft deletes: No (cascading deletes on project/user type/capability removal).

## Testing

- **TDD is mandatory:** RED → GREEN → REFACTOR. Write a failing test before production behavior; bug fixes start with a failing regression test.
- Unit / integration / API: `bun test` (`tests/` and colocated `src/**/*.test.ts`).
- Verification entrypoint: `bun run verify` (`bin/verify.sh`), which runs `doctor`, `format:check`, `lint` (`eslint` + `lint:ui`), `typecheck`, `test`, `build`, and `bun audit` (when supported by installed Bun).

## Deployment

- Run locally via `bun run dev` (`bin/dev.sh`) or production single-process server `bun run build && bun run start`.
- `Dockerfile` builds the Vite client and runs `src/server/index.ts`; Docker Compose is intentionally omitted for SQLite simplicity.
- Health: `/health` (liveness), `/ready` (SQLite query readiness check).

## Agent conventions (non-negotiable)

1. Inspect existing code before inventing anything.
2. Follow `.cursorrules` and `docs/04-standards/`.
3. Practice TDD: failing test first, minimal implementation, then refactor.
4. Do not add dependencies without need; prefer Bun for JS/TS.
5. Do not weaken security or validation to pass a test.
6. Run `bun run verify` before completion.

## Related docs

- Product: `docs/01-product/`
- Architecture: `docs/02-architecture/`
- Features: `docs/03-features/`
- Standards: `docs/04-standards/`
- UI architecture: `docs/04-standards/ui-architecture.md`
- Database: `docs/05-database/`
