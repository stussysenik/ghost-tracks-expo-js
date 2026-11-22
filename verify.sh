#!/usr/bin/env bash
# The cumulative gate. Exits non-zero on any failure.
# It also prints what it did NOT prove — a green run here is a bounded claim.
set -uo pipefail
# Snapshot guard: bash parses this file incrementally, so a mid-run edit tears
# the parse and kills the gate with a confusing "syntax error near unexpected
# token" at a random line. Run from a private copy; the ORIGIN env keeps the
# working directory correct. The snapshot is byte-identical to this file — the
# guard only changes how bash reads it.
if [ -z "${GHOST_TRACKS_VERIFY_SNAP:-}" ]; then
  GHOST_TRACKS_VERIFY_SNAP=1
  GHOST_TRACKS_VERIFY_ORIGIN=$(pwd)
  # BSD mktemp (macOS) requires the Xs to be trailing — a non-trailing template
  # is used literally and collides with a prior run's leftover file.
  snap=$(mktemp /tmp/ghost-tracks-verify-snap.XXXXXX) || exit 1
  cp "$0" "$snap" || exit 1
  export GHOST_TRACKS_VERIFY_SNAP GHOST_TRACKS_VERIFY_ORIGIN
  exec bash "$snap"
fi
if [ -n "${GHOST_TRACKS_VERIFY_ORIGIN:-}" ]; then
  cd "$GHOST_TRACKS_VERIFY_ORIGIN"
else
  cd "$(dirname "$0")"
fi

fail=0
notproven=()

run() {
  local label=$1; shift
  printf '\n=== %s ===\n' "$label"
  if "$@"; then
    printf '  PASS  %s\n' "$label"
    return 0
  else
    printf '  FAIL  %s\n' "$label"
    fail=1
    return 1
  fi
}

# Toolchain absent → honest NOT PROVEN, never a silent skip.
if ! command -v npx >/dev/null 2>&1; then
  notproven+=('npx absent — lint, typecheck, tests, and factory were NOT run')
  printf '\n=== NOT PROVEN ===\n'
  for line in "${notproven[@]}"; do printf '  - %s\n' "$line"; done
  printf '\nverify: NOT PROVEN\n'
  exit 0
fi

run 'lint (oxlint)' npm run lint
run 'typecheck (tsc --noEmit)' npm run typecheck
run 'unit tests (vitest)' npm test
run 'web build (next)' npx turbo run build --filter=@ghost/web
run 'factory packet validation' npm run factory -- . validate ghost-tracks-1.0.0
run 'spec contract (openspec validate)' openspec validate ghost-tracks-1.0.0 --strict --no-interactive
run 'structure contract' npm run structure
run 'hoisted deps (one @tamagui/web)' bash -c 'test "$(find node_modules -path "*/@tamagui/web/package.json" | wc -l | tr -d " ")" -eq 1'

# Demo-mode sanity: the build must not depend on a backend to typecheck/export.
if [ -z "${EXPO_PUBLIC_BACKEND_URL:-}" ]; then
  notproven+=('Demo mode: EXPO_PUBLIC_BACKEND_URL unset — the app typechecks with zero secrets (loop is demonstrable end-to-end)')
fi

notproven+=(
  'The face: REVIEW sitting — not self-certifiable (judge the rendered surface yourself)'
  'Run tracking: the GPS breadcrumb and pace are NOT PROVEN here — they need a device, the user judges on-wrist'
  'Stripe billing: the charge path is NOT PROVEN here — it needs a live secret key and a real user, judged by a settled credit'
  'Cerebras ideation: the vision-judge leg is NOT PROVEN here — it needs CEREBRAS_API_KEY and a live round-trip'
)

printf '\n=== NOT PROVEN ===\n'
for line in "${notproven[@]}"; do printf '  - %s\n' "$line"; done

printf '\n'
if [ "$fail" -ne 0 ]; then
  printf 'verify: FAIL\n'
  exit 1
fi
printf 'verify: PASS (bounded by the NOT PROVEN list above)\n'
