#!/usr/bin/env bash
# Enforce UI token, primitive, font, and palette rules from docs/04-standards/ui-architecture.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${UI_LINT_SRC:-$ROOT/src/client}"
TOKEN_DIR="${UI_LINT_TOKENS:-$SRC/styles}"
UI_DIR="${UI_LINT_UI:-$SRC/components/ui}"

if [[ ! -d "$SRC" ]]; then
    echo "lint:ui: $SRC does not exist; skip"
    exit 0
fi

fail=0

list_files() {
    # $1 = 1 → also skip components/ui (hex is allowed there and in tokens)
    local skip_ui="$1"
    find "$SRC" -type f \
        \( -name '*.tsx' -o -name '*.ts' -o -name '*.jsx' -o -name '*.js' -o -name '*.vue' -o -name '*.css' \) \
        ! -path '*/node_modules/*' \
        ! -path "$TOKEN_DIR/*" |
        while IFS= read -r file; do
            if [[ "$skip_ui" == 1 && "$file" == "$UI_DIR"/* ]]; then
                continue
            fi
            printf '%s\n' "$file"
        done
}

report() {
    local label="$1"
    local hits="$2"
    if [[ -n "$hits" ]]; then
        printf 'lint:ui: %s\n%s\n' "$label" "$hits"
        fail=1
    fi
}

hex_files=()
while IFS= read -r file; do
    hex_files+=("$file")
done < <(list_files 1)

all_files=()
while IFS= read -r file; do
    all_files+=("$file")
done < <(list_files 0)

if ((${#hex_files[@]})); then
    report "raw hex outside styles/ and components/ui/" \
        "$(grep -nE '#[0-9A-Fa-f]{3,8}\b' "${hex_files[@]}" || true)"
fi

if ((${#all_files[@]})); then
    report "arbitrary text size below the type scale" \
        "$(grep -nE 'text-\[([0-9]|1[0-2])(\.[0-9]+)?px\]|text-\[0\.([0-6][0-9]*|7([0-5][0-9]*)?)rem\]' "${all_files[@]}" || true)"
    report "off-palette color utility" \
        "$(grep -nE '\b(text|bg|border|ring|fill|stroke|from|to|via|outline|decoration|divide|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b|\b(text|bg|border|ring|fill|stroke)-(white|black)\b' "${all_files[@]}" || true)"
    report "font-[var( sets font-weight, not font-family" \
        "$(grep -nE 'font-\[var\(' "${all_files[@]}" || true)"
fi

exit "$fail"
