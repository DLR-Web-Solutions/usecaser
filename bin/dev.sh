#!/usr/bin/env bash
# Start the Bun API server and Vite dev server together with clean teardown.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

if [ -f .env ]; then
    set -a
    # shellcheck disable=SC1091
    . ./.env
    set +a
fi

trap 'kill 0 2>/dev/null || true' EXIT INT TERM

bun --watch src/server/index.ts &
bun x vite &
wait
