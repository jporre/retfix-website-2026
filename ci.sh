#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ "${1:-}" = completo ]; then
	pnpm audit
	pnpm check
	pnpm lint
	pnpm exec playwright install chromium
	pnpm exec vitest --run
	pnpm exec playwright test
	exit 0
fi

base="${CI_BASE:-origin/main}"
cambios=$(mktemp)
codigo=$(mktemp)
trap 'rm -f "$cambios" "$codigo"' EXIT
{
	git diff --name-only --diff-filter=d "$base"
	git ls-files --others --exclude-standard
} | sort -u >"$cambios"
grep -E '\.(ts|js|svelte)$' "$cambios" >"$codigo" || true

pnpm check
if [ -s "$cambios" ]; then
	tr '\n' '\0' <"$cambios" | xargs -0 pnpm exec prettier --check --ignore-unknown
fi
if [ -s "$codigo" ]; then
	tr '\n' '\0' <"$codigo" | xargs -0 pnpm exec eslint
	tr '\n' '\0' <"$codigo" | xargs -0 pnpm exec vitest related --run --passWithNoTests
fi
