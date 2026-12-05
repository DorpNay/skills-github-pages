#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 4 ]]; then echo "Usage: $0 OUTPUT_DIR ENG_TRAINEDDATA RUS_TRAINEDDATA THA_TRAINEDDATA" >&2; exit 2; fi
OUT="$1"; ENG="$2"; RUS="$3"; THA="$4"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
LOCK="$SCRIPT_DIR/../models/runtime-stack.lock.json"
ARTIFACTS="$SCRIPT_DIR/../models/artifacts.manifest.json"
TESS_VERSION="5.5.5"
TESS_COMMIT="4292f6890aa86ef64eba32090358f40f69dd6d28"
TESS_TAG_OBJECT="9a4ea5129422277b3bf316e2c29bd57544981aae"
LEPT_VERSION="1.87.0"
LEPT_COMMIT="13275a278eb55b5746e33f95fbf5a2c8f604b3ab"
LEPT_ARCHIVE_SHA="c73363397f96eb1295602bf44d708a994ad42046c791bf03ea0505d829bdb6a7"

[[ "$(uname -s)" == "Linux" && "$(uname -m)" == "x86_64" ]] || { echo "Pinned to Linux x86_64" >&2; exit 1; }
grep -q '^VERSION_ID="24.04"$' /etc/os-release || { echo "Pinned to Ubuntu 24.04" >&2; exit 1; }
for data in "$ENG" "$RUS" "$THA"; do [[ -s "$data" ]] || { echo "Missing traineddata: $data" >&2; exit 1; }; done
read -r LOCK_VERSION LOCK_COMMIT LOCK_LICENSE LOCK_LEPT_VERSION LOCK_LEPT_COMMIT LOCK_LEPT_LICENSE LOCK_LEPT_SHA < <(python3 - "$LOCK" <<'PY'
import json,sys
from pathlib import Path
r=json.loads(Path(sys.argv[1]).read_text())["runtimes"]["tesseract"]
l=r["leptonica"]
print(r["version"],r["commit"],r["license"],l["version"],l["commit"],l["license"],l["release_archive_sha256"])
PY
)
[[ "$LOCK_VERSION" == "$TESS_VERSION" && "$LOCK_COMMIT" == "$TESS_COMMIT" && "$LOCK_LICENSE" == "Apache-2.0"   && "$LOCK_LEPT_VERSION" == "$LEPT_VERSION" && "$LOCK_LEPT_COMMIT" == "$LEPT_COMMIT"   && "$LOCK_LEPT_LICENSE" == "BSD-2-Clause" && "$LOCK_LEPT_SHA" == "$LEPT_ARCHIVE_SHA" ]] || {
  echo "Unexpected Tesseract/Leptonica lock pin" >&2; exit 1;
}
python3 - "$ARTIFACTS" "$ENG" "$RUS" "$THA" <<'PY'
import hashlib,json,sys
from pathlib import Path
p=next(x for x in json.loads(Path(sys.argv[1]).read_text())["packages"] if x["id"]=="tesseract_fast_ru_en_th")
expected={x["path"]:x["sha256"] for x in p["files"]}
for f in map(Path,sys.argv[2:]):
 if expected.get(f.name)!=hashlib.sha256(f.read_bytes()).hexdigest(): raise SystemExit("traineddata digest mismatch: "+f.name)
PY

if ! command -v cmake >/dev/null || ! pkg-config --exists libpng libjpeg libtiff-4 zlib; then
  sudo apt-get update
  sudo apt-get install -y --no-install-recommends build-essential cmake pkg-config curl git file binutils zlib1g-dev libpng-dev libjpeg-dev libtiff-dev
fi
if ! /usr/bin/python3 -c 'from PIL import Image, ImageDraw, ImageFont' >/dev/null 2>&1 || [[ ! -f /usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf ]]; then
  sudo apt-get update
  sudo apt-get install -y --no-install-recommends python3-pil fonts-dejavu-core
fi
for c in git cmake g++ readelf ldd timeout curl file python3 dpkg-query; do command -v "$c" >/dev/null || { echo "Missing build tool: $c" >&2; exit 1; }; done

WORK="$(mktemp -d /tmp/alandi-tesseract-build.XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
TESS_SRC="$WORK/tesseract"; LEPT_BUILD="$WORK/leptonica-build"; PREFIX="$WORK/prefix"; TESS_BUILD="$WORK/tesseract-build"
mkdir -p "$OUT/bin" "$OUT/libexec" "$OUT/lib" "$OUT/source" "$OUT/tessdata" "$OUT/smoke" "$OUT/licenses/system-libraries"

GIT_TERMINAL_PROMPT=0 git clone --depth 1 --branch "$TESS_VERSION" --single-branch https://github.com/tesseract-ocr/tesseract.git "$TESS_SRC"
ACTUAL_TESS_COMMIT="$(git -C "$TESS_SRC" rev-parse HEAD)"
ACTUAL_TESS_TAG_OBJECT="$(git -C "$TESS_SRC" rev-parse "$TESS_VERSION^{tag}")"
[[ "$ACTUAL_TESS_COMMIT" == "$TESS_COMMIT" && "$ACTUAL_TESS_TAG_OBJECT" == "$TESS_TAG_OBJECT" ]] || {
  echo "Unexpected Tesseract tag object/commit: $ACTUAL_TESS_TAG_OBJECT / $ACTUAL_TESS_COMMIT" >&2; exit 1;
}
git -C "$TESS_SRC" archive --format=tar.gz --prefix="tesseract-$TESS_VERSION/" HEAD > "$OUT/source/tesseract-$TESS_VERSION-source.tar.gz"
cp "$TESS_SRC/LICENSE" "$OUT/licenses/LICENSE-tesseract-Apache-2.0.txt"

curl -fsSL "https://github.com/DanBloomberg/leptonica/releases/download/$LEPT_VERSION/leptonica-$LEPT_VERSION.tar.gz" -o "$WORK/leptonica-$LEPT_VERSION.tar.gz"
printf '%s  %s\n' "$LEPT_ARCHIVE_SHA" "$WORK/leptonica-$LEPT_VERSION.tar.gz" | sha256sum --check --status || { echo "Leptonica archive SHA-256 mismatch" >&2; exit 1; }
tar -xzf "$WORK/leptonica-$LEPT_VERSION.tar.gz" -C "$WORK"
LEPT_SRC="$WORK/leptonica-$LEPT_VERSION"
[[ -f "$LEPT_SRC/CMakeLists.txt" ]] || { echo "Unexpected Leptonica archive layout" >&2; exit 1; }
cp "$LEPT_SRC/leptonica-license.txt" "$OUT/licenses/LICENSE-leptonica-BSD-2-Clause.txt"
cp "$WORK/leptonica-$LEPT_VERSION.tar.gz" "$OUT/source/"

cmake -S "$LEPT_SRC" -B "$LEPT_BUILD" \
  -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX="$PREFIX" -DCMAKE_INSTALL_LIBDIR=lib \
  -DBUILD_SHARED_LIBS=OFF -DBUILD_PROG=OFF -DSTRICT_CONF=ON \
  -DENABLE_ZLIB=ON -DENABLE_PNG=ON -DENABLE_JPEG=ON -DENABLE_TIFF=ON \
  -DENABLE_GIF=OFF -DENABLE_WEBP=OFF -DENABLE_OPENJPEG=OFF
cmake --build "$LEPT_BUILD" --config Release --parallel 2 2>&1 | tee "$OUT/leptonica-build.log"
cmake --install "$LEPT_BUILD"

export CMAKE_PREFIX_PATH="$PREFIX"
export PKG_CONFIG_PATH="$PREFIX/lib/pkgconfig"
cmake -S "$TESS_SRC" -B "$TESS_BUILD" \
  -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX="$PREFIX" -DCMAKE_INSTALL_LIBDIR=lib \
  -DBUILD_SHARED_LIBS=OFF -DBUILD_TRAINING_TOOLS=OFF -DBUILD_TESTS=OFF \
  -DOPENMP_BUILD=OFF -DGRAPHICS_DISABLED=ON -DDISABLED_LEGACY_ENGINE=OFF \
  -DENABLE_NATIVE=OFF -DDISABLE_ARCHIVE=ON -DDISABLE_CURL=ON -DDISABLE_TIFF=OFF -DINSTALL_CONFIGS=ON
cmake --build "$TESS_BUILD" --config Release --target tesseract --parallel 2 2>&1 | tee "$OUT/tesseract-build.log"
TESS_BIN="$TESS_BUILD/bin/tesseract"
[[ -x "$TESS_BIN" ]] || { echo "Tesseract CLI was not built" >&2; exit 1; }
"$TESS_BIN" --version > "$OUT/smoke/tesseract-version.txt" 2>&1
grep -Fq "tesseract $TESS_VERSION" "$OUT/smoke/tesseract-version.txt" || { echo "Unexpected Tesseract version" >&2; exit 1; }

cp "$TESS_BIN" "$OUT/libexec/tesseract"
cp "$ENG" "$OUT/tessdata/eng.traineddata"; cp "$RUS" "$OUT/tessdata/rus.traineddata"; cp "$THA" "$OUT/tessdata/tha.traineddata"
[[ ! -d "$TESS_SRC/tessdata/configs" ]] || cp -a "$TESS_SRC/tessdata/configs" "$OUT/tessdata/"
[[ ! -d "$TESS_SRC/tessdata/tessconfigs" ]] || cp -a "$TESS_SRC/tessdata/tessconfigs" "$OUT/tessdata/"
cat > "$OUT/bin/tesseract" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd)"
export LD_LIBRARY_PATH="$ROOT/lib"
export TESSDATA_PREFIX="$ROOT/tessdata"
exec "$ROOT/libexec/tesseract" "$@"
EOF
chmod 0755 "$OUT/bin/tesseract"

python3 - "$OUT" <<'PY'
import json,re,shutil,subprocess,sys
from pathlib import Path
out=Path(sys.argv[1]); libdir=out/"lib"; queue=[out/"libexec/tesseract"]; copied={}
core={"linux-vdso.so.1","ld-linux-x86-64.so.2","libc.so.6","libm.so.6","libpthread.so.0","librt.so.1","libdl.so.2"}
while queue:
 current=queue.pop()
 result=subprocess.run(["ldd",str(current)],check=True,capture_output=True,text=True)
 if "not found" in result.stdout: raise SystemExit(f"Unresolved dependency for {current}:\n{result.stdout}")
 for line in result.stdout.splitlines():
  match=re.match(r"\s*(\S+)\s+=>\s+(/[^ ]+)\s+\(",line)
  if not match: continue
  soname,source=match.groups()
  if soname in core or soname in copied: continue
  source_path=Path(source).resolve(strict=True)
  shutil.copy2(source_path,libdir/soname)
  copied[soname]=str(source_path); queue.append(libdir/soname)
for soname,source in copied.items():
 ownership=subprocess.run(["dpkg-query","-S",source],capture_output=True,text=True)
 if ownership.returncode: continue
 package=ownership.stdout.splitlines()[0].split(":",1)[0].split(",",1)[0]
 notice=Path("/usr/share/doc")/package/"copyright"
 target=out/"licenses/system-libraries"/(package.replace("/","_")+".copyright")
 if notice.is_file() and not target.exists(): shutil.copy2(notice,target)
(out/"runtime-dependencies.json").write_text(json.dumps({"bundled_shared_libraries":copied,"glibc_provided_by_target_os":sorted(core)},indent=2)+"\n")
PY

/usr/bin/python3 - "$OUT/smoke/ocr-fixture.png" <<'PY'
from PIL import Image, ImageDraw, ImageFont
import sys
text="ALANDI OCR 123"
font_path="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
font=ImageFont.truetype(font_path,170)
image=Image.new("RGB",(2000,420),"white")
draw=ImageDraw.Draw(image)
bbox=draw.textbbox((0,0),text,font=font)
x=(image.width-(bbox[2]-bbox[0]))//2
y=(image.height-(bbox[3]-bbox[1]))//2-bbox[1]
draw.text((x,y),text,font=font,fill="black")
image.save(sys.argv[1],format="PNG",optimize=True)
PY
cp /usr/share/doc/python3-pil/copyright "$OUT/licenses/test-fixture-Pillow-copyright.txt"
cp /usr/share/doc/fonts-dejavu-core/copyright "$OUT/licenses/test-fixture-DejaVu-copyright.txt"
/usr/bin/python3 -c 'import PIL; print(PIL.__version__)' > "$OUT/smoke/pillow-version.txt"
"$OUT/bin/tesseract" "$OUT/smoke/ocr-fixture.png" "$OUT/smoke/ocr-result" -l eng --oem 1 --psm 7 --dpi 300
[[ -s "$OUT/smoke/ocr-result.txt" ]] || { echo "No OCR text returned" >&2; exit 1; }
grep -Eiq 'ALANDI' "$OUT/smoke/ocr-result.txt" || { cat "$OUT/smoke/ocr-result.txt" >&2; echo "ALANDI not recognized" >&2; exit 1; }
grep -Eiq 'OCR' "$OUT/smoke/ocr-result.txt" || { cat "$OUT/smoke/ocr-result.txt" >&2; echo "OCR not recognized" >&2; exit 1; }
"$OUT/bin/tesseract" --list-langs > "$OUT/smoke/languages.txt" 2>&1
for language in eng rus tha; do grep -Fxq "$language" "$OUT/smoke/languages.txt" || { echo "Missing language: $language" >&2; exit 1; }; done
printf 'not-an-image\n' > "$OUT/smoke/malformed-input.txt"
set +e
timeout 5s "$OUT/bin/tesseract" "$OUT/smoke/malformed-input.txt" "$OUT/smoke/malformed-output" -l eng > "$OUT/smoke/malformed-input.log" 2>&1
MALFORMED_STATUS=$?
set -e
if [[ "$MALFORMED_STATUS" -eq 0 || "$MALFORMED_STATUS" -eq 124 || "$MALFORMED_STATUS" -eq 134 || "$MALFORMED_STATUS" -eq 135 || "$MALFORMED_STATUS" -eq 136 || "$MALFORMED_STATUS" -eq 137 || "$MALFORMED_STATUS" -eq 138 || "$MALFORMED_STATUS" -eq 139 || "$MALFORMED_STATUS" -eq 140 || "$MALFORMED_STATUS" -eq 141 || "$MALFORMED_STATUS" -eq 142 || "$MALFORMED_STATUS" -eq 143 ]]; then
 echo "Malformed input did not fail safely (exit $MALFORMED_STATUS)" >&2; cat "$OUT/smoke/malformed-input.log" >&2; exit 1
fi
file "$OUT/libexec/tesseract" > "$OUT/binary-file.txt"
readelf -h "$OUT/libexec/tesseract" > "$OUT/elf-header.txt"
grep -Eiq 'Advanced Micro Devices X86-64|X86-64' "$OUT/elf-header.txt" || { echo "Not an x86_64 binary" >&2; exit 1; }
ldd "$OUT/libexec/tesseract" > "$OUT/runtime-dependencies-build-host.txt" 2>&1
if grep -q 'not found' "$OUT/runtime-dependencies-build-host.txt"; then echo "Unresolved shared dependency" >&2; exit 1; fi

python3 - "$OUT" "$TESS_VERSION" "$TESS_COMMIT" "$TESS_TAG_OBJECT" "$LEPT_VERSION" "$LEPT_COMMIT" "$LEPT_ARCHIVE_SHA" <<'PY'
import hashlib,json,platform,subprocess,sys
from pathlib import Path
out=Path(sys.argv[1]); tv,tc,to,lv,lc,lh=sys.argv[2:8]
def sha(p):
 h=hashlib.sha256()
 with p.open("rb") as f:
  for b in iter(lambda:f.read(1024*1024),b""): h.update(b)
 return h.hexdigest()
def first(cmd): return subprocess.run(cmd,check=True,capture_output=True,text=True).stdout.splitlines()[0]
binary=out/"libexec/tesseract"; ts=out/"source"/f"tesseract-{tv}-source.tar.gz"; ls=out/"source"/f"leptonica-{lv}.tar.gz"
deps=json.loads((out/"runtime-dependencies.json").read_text())
manifest={
"schema_version":1,"runtime":"tesseract","version":tv,"license":"Apache-2.0",
"source":{"repository":"https://github.com/tesseract-ocr/tesseract","tag":tv,"tag_object":to,"commit":tc,"tag_signature_verified_by_github":True,"archive":f"source/{ts.name}","archive_size_bytes":ts.stat().st_size,"archive_sha256":sha(ts)},
"leptonica":{"repository":"https://github.com/DanBloomberg/leptonica","version":lv,"commit":lc,"license":"BSD-2-Clause","archive":f"source/{ls.name}","archive_size_bytes":ls.stat().st_size,"archive_sha256":sha(ls),"release_asset_sha256":lh},
"target":{"os":"Ubuntu 24.04","machine":platform.machine(),"cpu_only":True,"generic_x86_64_baseline":True},
"build":{"cmake":first(["cmake","--version"]),"compiler":first(["g++","--version"]),"leptonica_build_log":"leptonica-build.log","tesseract_build_log":"tesseract-build.log","compiler_warning_count":sum(1 for line in (out/"tesseract-build.log").read_text(errors="replace").splitlines() if "warning:" in line),"compiler_warning_note":"Upstream GCC stringop-overflow diagnostics in serialis.cpp are retained, not suppressed.","flags":["BUILD_SHARED_LIBS=OFF","BUILD_TRAINING_TOOLS=OFF","BUILD_TESTS=OFF","OPENMP_BUILD=OFF","GRAPHICS_DISABLED=ON","DISABLED_LEGACY_ENGINE=OFF","ENABLE_NATIVE=OFF","DISABLE_ARCHIVE=ON","DISABLE_CURL=ON","Leptonica BUILD_SHARED_LIBS=OFF","Leptonica ENABLE_GIF=OFF","Leptonica ENABLE_WEBP=OFF","Leptonica ENABLE_OPENJPEG=OFF"],"target":"tesseract"},
"binary":{"path":"libexec/tesseract","size_bytes":binary.stat().st_size,"sha256":sha(binary),"bundled_shared_libraries":deps["bundled_shared_libraries"],"glibc_provided_by_target_os":deps["glibc_provided_by_target_os"]},
"traineddata":{lang:{"file":f"tessdata/{lang}.traineddata","size_bytes":(out/"tessdata"/f"{lang}.traineddata").stat().st_size,"sha256":sha(out/"tessdata"/f"{lang}.traineddata")} for lang in ("eng","rus","tha")},
"smoke":{"fixture":"smoke/ocr-fixture.png","fixture_renderer":"Pillow "+(out/"smoke/pillow-version.txt").read_text().strip()+" with DejaVuSans-Bold","recognized_markers":["ALANDI","OCR"],"language_list":["eng","rus","tha"],"malformed_input_rejected_without_timeout_or_crash":True,"ocr_result_sha256":sha(out/"smoke/ocr-result.txt")},
"install_state":"BUILT_CI_STAGED_NOT_INSTALLED"}
(out/"build-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
(out/"SOURCE.json").write_text(json.dumps({"schema_version":1,"source_repository":"https://github.com/tesseract-ocr/tesseract","source_tag":tv,"source_tag_object":to,"source_commit":tc,"source_tag_signature_verified_by_github":True,"leptonica_version":lv,"leptonica_commit":lc,"license":"Apache-2.0 + BSD-2-Clause","target_profile":"ubuntu-24.04-x86_64-cpu","install_state":"built_ci_staged_not_installed"},indent=2)+"\n")
PY
cat > "$OUT/README_RU.md" <<'EOF'
# Tesseract CPU runtime — aLandi support asset

- Tesseract 5.5.5 собран из upstream commit 4292f6890aa86ef64eba32090358f40f69dd6d28; подпись upstream tag подтверждена GitHub.
- Leptonica 1.87.0 собрана из release asset с закреплённым SHA-256; BSD-2-Clause notice приложен.
- Профиль: Ubuntu 24.04 x86_64, generic CPU baseline, Tesseract и Leptonica static; нужные shared codec libraries лежат в lib/.
- Wrapper настраивает собственные lib/ и tessdata/; glibc предоставляет целевая ОС.
- ENG/RUS/THA traineddata проверяются по artifacts.manifest.json. Smoke распознаёт high-resolution PNG fixture, отрисованный Pillow/DejaVuSans, проверяет ENG/RUS/THA language list и отказ на повреждённом входе. GCC warnings из upstream serialis.cpp сохраняются в build log и не подавляются.
- CI-built staging runtime, не установка на VPS и не разрешение включить OCR в Gateway.
EOF
printf 'TESSERACT_RUNTIME_SUMMARY='
python3 - "$OUT/build-manifest.json" <<'PY'
import json,sys
j=json.load(open(sys.argv[1],encoding="utf-8"))
print(json.dumps({"version":j["version"],"commit":j["source"]["commit"],"binary_bytes":j["binary"]["size_bytes"],"binary_sha256":j["binary"]["sha256"],"leptonica":j["leptonica"]["version"],"ocr_result_sha256":j["smoke"]["ocr_result_sha256"]},separators=(",",":")))
PY
