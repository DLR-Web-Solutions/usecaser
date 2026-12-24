# Repository Scripts & Automation Registry

> **Rule for AI Agents:** Check this registry before executing multi-step terminal workflows. If a task is repeatable and has no script, create a script in `bin/`, document it here, and execute the script instead.

---

## Registered Utility Scripts

| Script Path      | Description                                             | When to Run                                          |
| :--------------- | :------------------------------------------------------ | :--------------------------------------------------- |
| `bin/install.sh` | Overlays kit files into the parent directory            | Bootstrap a new project from a nested kit clone      |
| `bin/init.sh`    | Replaces `[APP_NAME]` placeholders in docs/rules        | First-time naming                                    |
| `bin/doctor.sh`  | Diagnoses runtime, env, docker, hooks, kit files        | Setup issues; before debugging “works on my machine” |
| `bin/verify.sh`  | Format, lint, typecheck, tests, build, audit (+ doctor) | Before claiming a feature/fix complete; CI           |
| `bin/lint-ui.sh` | Enforces UI token, palette, font, and primitive rules   | `bun run lint` / `bun run lint:ui` / CI              |
| `bin/dev.sh`     | Starts Bun API watcher and Vite dev server together     | Local development (`bun run dev`)                    |
| `bin/docs-check` | Blocks business-code changes without a docs update      | `commit-msg` hook; CI before merge                   |

Package shortcuts:

```bash
bun run dev
bun run doctor
bun run lint:ui
bun run verify
```

Non-interactive / safety env vars:

| Variable                | Used by                 | Effect                                                |
| :---------------------- | :---------------------- | :---------------------------------------------------- |
| `DLR_APP_NAME`          | `init.sh`, `install.sh` | Project name without prompting                        |
| `DLR_REMOVE_DEVKIT`     | `install.sh`            | `Y`/`N` whether to delete nested kit (default `N`)    |
| `DLR_FORCE_OVERWRITE`   | `install.sh`            | `1` replaces existing target files (default preserve) |
| `DLR_VERIFY_SKIP_TESTS` | `verify.sh`             | `1` skips test step (for nested verify-from-tests)    |
| `UI_LINT_SRC`           | `lint-ui.sh`            | Override client source folder (default `src/client`)  |
| `UI_LINT_TOKENS`        | `lint-ui.sh`            | Override tokens directory                             |

---

## Required Repo Tooling (JS/TS)

| Piece                | Purpose                                     |
| :------------------- | :------------------------------------------ |
| `husky`              | Git hooks                                   |
| `lint-staged`        | Run linters/formatters on staged files only |
| `.husky/pre-commit`  | Runs `bunx lint-staged`                     |
| `.husky/commit-msg`  | Runs `bin/docs-check` on the staged diff    |
| `.lintstagedrc.json` | Maps globs → `eslint` / `prettier`          |

## Script Creation Rules

1. **Location:** All custom scripts must be stored in `bin/`.
2. **Shebang & Fail-Fast:** Always start with `#!/usr/bin/env bash` and `set -euo pipefail` so the script halts immediately on error.
3. **Portability:** Ensure paths use relative resolution based on `SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"`.
4. **Registry Update:** Every newly generated script MUST be added to the table above.
5. **No duplicates:** Improve an existing script before adding a parallel one.
6. **Safety:** Quote variables; never `rm -rf` without an explicit confirmed path; never print `.env` secrets.
7. **Docs gate:** `bin/docs-check` requires a `docs/` change when the diff touches `src/`, `deploy/`, `bin/`, `scripts/`, or `.github/workflows/`.
