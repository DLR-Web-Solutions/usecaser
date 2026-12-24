# Usecaser

Fast structured use case builder for solo developers and product planning:

**User Type → What it can do (Capabilities) → `"When..."` Scenarios → Clean Markdown**

## Features

- **User-Type-First Workspace:** Create User Types (`Guest`, `Customer`, `Admin`), quickly add capabilities under each role, and capture scenarios as optional `Given` → `When [condition/action]` → `Then [expected outcome]`.
- **Shared Capabilities + Role Matrix:** Link any capability to multiple User Types without duplicating specs, and inspect or toggle permissions across all roles in the **Role × Capability Matrix**.
- **Clean Markdown & Portable JSON:** Live Markdown preview grouped by User Type or by Capability, 1-click Copy, `.md` download, and JSON export/import.
- **Local Disk Persistence:** Stored automatically in local SQLite (`./data/usecaser.sqlite`) via Bun + Hono.
- **DLR Brand Kit UI & Kitchen Sink:** Built with shared UI primitives in `src/client/components/ui/` and documented visually at `/kitchen-sink`.

## Quick Start

```bash
cp .env.example .env
bun install
bun run dev
```

- Client dev server: `http://localhost:5173` (proxies `/api`, `/health`, `/ready` to `PORT`, default `3000`)
- Kitchen Sink: `http://localhost:5173/kitchen-sink`
- Production build & run: `bun run build && bun run start`

## Quality Gates

```bash
bun run doctor   # environment & kit integrity checks
bun run lint:ui  # UI token, font, and palette guardrails
bun run verify   # format:check, lint, typecheck, bun test, build, audit
```

## Layout

```text
src/
  shared/        # Zod contracts & pure Markdown generator
  server/        # Hono controllers → services → SQLite repositories
  client/        # React + Vite + Tailwind v4 UI, primitives, adapters, /kitchen-sink
docs/            # Product specs, architecture, standards, DB schema
bin/             # dev, doctor, verify, lint-ui, docs-check
tests/           # Unit, SQLite integration, API, and kit integrity tests
```
