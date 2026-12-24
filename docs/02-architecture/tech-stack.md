# Tech Stack Summary

- Surfaces: `src/client`, `src/server`, `src/shared`
- Runtime (JS/TS): Bun
- Framework: Hono (API + production static SPA serving)
- Language: TypeScript (`strict: true`)
- Database: SQLite (`bun:sqlite`) on disk (`./data/usecaser.sqlite` default)
- Data Access: Repository classes with parameterized queries (documented lightweight exception to Prisma for zero-daemon local persistence)
- Architecture: Controllers → Services → Repositories (`src/server/`)
- Validation: Zod (shared schemas in `src/shared/`); React → `react-hook-form` + `@hookform/resolvers/zod` (`noValidate`)
- Frontend HTTP: Axios shared client (`src/client/lib/http.ts`) + entity adapters (`src/client/adapters/`)
- Styling: Tailwind CSS v4 + DLR Web Solutions Brand Kit tokens (`src/client/styles/theme.css`), shared primitives in `src/client/components/ui/`, `/kitchen-sink` route, enforced by `bin/lint-ui.sh`
- UI/UX: Mobile-first (`~390px` verified), explicit loading/empty/error states, WCAG 2.1 AA keyboard & ARIA compliance
- Testing: `bun test` (unit, repository/SQLite integration, Hono API, Markdown formatter)
- Tooling: Husky + lint-staged, ESLint, Prettier, `bin/lint-ui.sh`, `bun run doctor`, `bun run verify`
- Containers: Optional `Dockerfile` for single-container deployment; no Compose stack needed for SQLite
