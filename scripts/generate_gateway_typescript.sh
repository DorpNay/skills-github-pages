#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "\${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

SPEC="gateway/contracts/openapi.v1.json"
OUTPUT="gateway/contracts/generated"
FIRST="$(mktemp -d)"
trap 'rm -rf "$FIRST"' EXIT

[[ -s "$SPEC" ]] || { echo "Canonical OpenAPI document is missing: $SPEC" >&2; exit 1; }
command -v openapi-ts >/dev/null 2>&1 || { echo "Pinned openapi-ts CLI is not installed" >&2; exit 1; }
command -v tsc >/dev/null 2>&1 || { echo "Pinned TypeScript compiler is not installed" >&2; exit 1; }

openapi-ts
[[ -s "$OUTPUT/types.gen.ts" ]] || { echo "Expected generated types.gen.ts is missing" >&2; exit 1; }
cp -a "$OUTPUT/." "$FIRST/"

rm -rf "$OUTPUT"
openapi-ts
diff -ru "$FIRST" "$OUTPUT"

tsc --noEmit --strict --skipLibCheck \
  --target ES2022 --module ESNext --moduleResolution Bundler \
  --lib ES2022,DOM "$OUTPUT/types.gen.ts"
