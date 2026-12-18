#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Owner-only live acceptance smoke. Never paste credentials into chat.
Required: ALANDI_BASE_URL (clean HTTPS /v1; loopback HTTP allowed), ALANDI_API_KEY, ALANDI_MODEL.
Optional: ALANDI_WEB_QUERY, ALANDI_BACKUP_DIR, ALANDI_ENV_FILE, ALANDI_DATA_DIR,
          ALANDI_PACK_TOOL, ALANDI_ROOT_PREFIX.
Runs authenticated completion, attempts configured web search with HTTPS attribution,
creates a private backup and verifies a temporary restore rehearsal, then runs rollback dry-run.
Actual restore is NOT applied. Actual rollback requires the explicit --apply-rollback flag.
USAGE
}
APPLY_ROLLBACK=0
for arg in "$@"; do
  case "$arg" in
    --apply-rollback) APPLY_ROLLBACK=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown argument: $arg" >&2; usage >&2; exit 2 ;;
  esac
done
: "${ALANDI_BASE_URL:?Set ALANDI_BASE_URL locally}"
: "${ALANDI_API_KEY:?Set ALANDI_API_KEY locally}"
: "${ALANDI_MODEL:?Set ALANDI_MODEL to an installed model ID}"
for command in curl python3 tar sha256sum; do command -v "$command" >/dev/null || { echo "Missing command: $command" >&2; exit 2; }; done
BASE_URL="${ALANDI_BASE_URL%/}"
[[ "$BASE_URL" == */v1 ]] || { echo "ALANDI_BASE_URL must end in /v1" >&2; exit 2; }
python3 - "$BASE_URL" <<'PY'
import sys
from urllib.parse import urlsplit
u=urlsplit(sys.argv[1])
if u.path!='/v1' or u.query or u.fragment or u.username or u.password or not u.hostname or not (u.scheme=='https' or (u.scheme=='http' and u.hostname in {'localhost','127.0.0.1','[::1]'})):
    raise SystemExit('Use a clean HTTPS /v1 URL (HTTP only for loopback)')
PY
ROOT_URL="${BASE_URL%/v1}"
[[ "$ALANDI_API_KEY" =~ ^[^[:cntrl:]]{32,}$ ]] || { echo "API key must be at least 32 single-line characters" >&2; exit 2; }
AUTH="Authorization: Bearer $ALANDI_API_KEY"
ENV_FILE="${ALANDI_ENV_FILE:-/etc/alandi-gateway.env}"
DATA_DIR="${ALANDI_DATA_DIR:-/var/lib/alandi-gateway}"
PACK_TOOL="${ALANDI_PACK_TOOL:-/opt/alandi/skills-github-pages/scripts/server_pack.py}"
ROOT_PREFIX="${ALANDI_ROOT_PREFIX:-/}"
BACKUP_DIR="${ALANDI_BACKUP_DIR:-$HOME/alandi-backups}"
WEB_QUERY="${ALANDI_WEB_QUERY:-aLandi live web-search acceptance}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

get_json() {
  local url="$1" out="$2" code
  code="$(curl --silent --show-error --max-time 20 -H "$AUTH" -H 'Accept: application/json' -o "$out" -w '%{http_code}' "$url")" || return 1
  [[ "$code" == 200 ]]
}
post_json() {
  local url="$1" body="$2" out="$3" code
  code="$(curl --silent --show-error --max-time 35 -H "$AUTH" -H 'Accept: application/json' -H 'Content-Type: application/json' --data-binary "$body" -o "$out" -w '%{http_code}' "$url")" || return 1
  [[ "$code" == 200 ]]
}

echo '[1/6] Gateway liveness and capabilities'
curl --fail --silent --show-error --max-time 10 "$ROOT_URL/livez" -o "$TMP/livez.json"
python3 - "$TMP/livez.json" <<'PY'
import json,sys
assert json.load(open(sys.argv[1],encoding='utf-8')).get('status')=='ok'
PY
get_json "$BASE_URL/capabilities" "$TMP/capabilities.json"
echo 'PASS liveness and authenticated capabilities'

echo '[2/6] Authenticated model completion'
python3 - "$ALANDI_MODEL" > "$TMP/request.json" <<'PY'
import json,sys
print(json.dumps({"model":sys.argv[1],"messages":[{"role":"user","content":"Reply with exactly OK."}],"max_tokens":16,"stream":False}))
PY
post_json "$BASE_URL/chat/completions" "$(cat "$TMP/request.json")" "$TMP/completion.json"
python3 - "$TMP/completion.json" <<'PY'
import json,sys
p=json.load(open(sys.argv[1],encoding='utf-8'))
a=p.get('choices',[{}])[0].get('message',{}).get('content')
if not isinstance(a,str) or not a.strip(): raise SystemExit('No text completion returned')
print('PASS completion; answer length:',len(a.strip()),'(text suppressed)')
PY

echo '[3/6] Configured web search and HTTPS attribution'
ENCODED_QUERY="$(WEB_QUERY="$WEB_QUERY" python3 -c 'import os,urllib.parse;print(urllib.parse.quote(os.environ["WEB_QUERY"]))')"
if get_json "$BASE_URL/search/web?q=$ENCODED_QUERY&limit=3" "$TMP/search.json"; then
  python3 - "$TMP/search.json" <<'PY'
import json,sys
from urllib.parse import urlsplit
p=json.load(open(sys.argv[1],encoding='utf-8'))
rows=p.get('results')
if not isinstance(rows,list) or not rows: raise SystemExit('No search results')
urls=[]
for row in rows[:3]:
    u=row.get('url',''); parsed=urlsplit(u)
    if parsed.scheme!='https' or not parsed.netloc: raise SystemExit('Invalid HTTPS source attribution')
    urls.append(u)
print('PASS search; source URLs:')
for u in urls: print('  '+u)
PY
else
  echo 'BLOCKED search: private SearXNG endpoint unavailable/disabled; enable and configure it for live search acceptance'
fi

echo '[4/6] Private backup and restore rehearsal'
[[ -f "$ENV_FILE" && -d "$DATA_DIR" ]] || { echo 'Gateway env/data path missing; set ALANDI_ENV_FILE and ALANDI_DATA_DIR' >&2; exit 2; }
mkdir -p "$BACKUP_DIR"; chmod 700 "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP="$BACKUP_DIR/alandi-owner-$STAMP.tar.gz"
STAGE="$TMP/backup-root"; mkdir -p "$STAGE/etc" "$STAGE/var/lib/alandi-gateway"
cp -p "$ENV_FILE" "$STAGE/etc/alandi-gateway.env"
python3 - "$DATA_DIR" "$STAGE/var/lib/alandi-gateway" <<'PY'
import shutil,sqlite3,sys
from pathlib import Path
src,dst=Path(sys.argv[1]),Path(sys.argv[2])
for item in src.rglob('*'):
    rel=item.relative_to(src); out=dst/rel
    if item.is_symlink():
        out.parent.mkdir(parents=True,exist_ok=True); out.symlink_to(item.readlink())
    elif item.is_dir():
        out.mkdir(parents=True,exist_ok=True); shutil.copystat(item,out,follow_symlinks=False)
    elif item.name.endswith(('-wal','-shm')): continue
    elif item.is_file():
        out.parent.mkdir(parents=True,exist_ok=True)
        try:
            with item.open('rb') as f: is_db=f.read(16)==b'SQLite format 3\x00'
        except OSError: is_db=False
        if is_db:
            a=sqlite3.connect(f'file:{item}?mode=ro',uri=True); b=sqlite3.connect(out)
            try:
                a.backup(b)
                if b.execute('PRAGMA integrity_check').fetchone()[0]!='ok': raise RuntimeError('Backup integrity failure: '+item.name)
            finally: b.close(); a.close()
        else: shutil.copy2(item,out)
PY
umask 077
tar -czf "$BACKUP" -C "$STAGE" etc/alandi-gateway.env var/lib/alandi-gateway
chmod 600 "$BACKUP"; tar -tzf "$BACKUP" >/dev/null
mkdir "$TMP/restore"; tar -xzf "$BACKUP" -C "$TMP/restore"
python3 - "$TMP/restore/var/lib/alandi-gateway" <<'PY'
import sqlite3,sys
from pathlib import Path
for p in Path(sys.argv[1]).rglob('*'):
    if p.is_file() and p.suffix.lower() in {'.db','.sqlite','.sqlite3'}:
        c=sqlite3.connect(f'file:{p}?mode=ro',uri=True)
        try:
            if c.execute('PRAGMA integrity_check').fetchone()[0]!='ok': raise SystemExit('Restore integrity failure: '+p.name)
        finally: c.close()
PY
echo "PASS backup/restore rehearsal; SHA-256: $(sha256sum "$BACKUP" | awk '{print $1}')"
echo 'PRIVATE ARCHIVE: contains credentials/user data; keep it off Git, chat and public storage.'

echo '[5/6] Release rollback dry-run'
ROLLBACK_READY=0
if [[ -f "$PACK_TOOL" ]] && python3 "$PACK_TOOL" rollback --root-prefix "$ROOT_PREFIX" > "$TMP/rollback.json" 2>"$TMP/rollback.err"; then
  ROLLBACK_READY=1; echo 'PASS rollback dry-run'
else
  echo 'BLOCKED rollback dry-run: previous release may not be present yet; inspect host release history'
fi
if [[ "$APPLY_ROLLBACK" == 1 ]]; then
  [[ "$ROLLBACK_READY" == 1 ]] || { echo 'Refusing rollback apply without a successful dry-run' >&2; exit 2; }
  if [[ "$EUID" -eq 0 ]]; then
    python3 "$PACK_TOOL" rollback --root-prefix "$ROOT_PREFIX" --apply
    systemctl restart alandi-gateway
  else
    sudo python3 "$PACK_TOOL" rollback --root-prefix "$ROOT_PREFIX" --apply
    sudo systemctl restart alandi-gateway
  fi
  curl --fail --silent --show-error --max-time 10 "$ROOT_URL/livez" -o /dev/null
  echo 'PASS rollback applied and liveness restored'
else
  echo 'NOT_APPLIED: actual rollback requires explicit --apply-rollback after owner review and a verified backup'
fi

echo '[6/6] Owner smoke summary'
echo 'Authenticated completion and backup/restore rehearsal passed. Search/rollback may remain BLOCKED until SearXNG and a previous release are configured.'
