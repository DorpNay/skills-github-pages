#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

SPEC="gateway/contracts/openapi.v1.json"
OUTPUT="gateway/contracts/generated"
FIRST="$(mktemp -d)"
trap 'rm -rf "$FIRST"' EXIT

[[ -s "$SPEC" ]] || { echo "Canonical OpenAPI document is missing: $SPEC" >&2; exit 1; }
OPENAPI_TS="$ROOT/node_modules/.bin/openapi-ts"
TSC="$ROOT/node_modules/.bin/tsc"
[[ -x "$OPENAPI_TS" ]] || { echo "Pinned openapi-ts CLI is not installed" >&2; exit 1; }
[[ -x "$TSC" ]] || { echo "Pinned TypeScript compiler is not installed" >&2; exit 1; }

"$OPENAPI_TS"
[[ -s "$OUTPUT/types.gen.ts" ]] || { echo "Expected generated types.gen.ts is missing" >&2; exit 1; }
cp -a "$OUTPUT/." "$FIRST/"

rm -rf "$OUTPUT"
"$OPENAPI_TS"
diff -ru "$FIRST" "$OUTPUT"

"${TSC}" --noEmit --strict --skipLibCheck \
  --target ES2022 --module ESNext --moduleResolution Bundler \
  --lib ES2022,DOM "$OUTPUT/types.gen.ts"
