#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 OUTPUT_DIR PINNED_WHISPER_MODEL" >&2
  exit 2
fi

OUT="$1"
MODEL="$2"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
LOCK="$SCRIPT_DIR/../models/runtime-stack.lock.json"
ARTIFACTS="$SCRIPT_DIR/../models/artifacts.manifest.json"
REPO_URL="https://github.com/ggml-org/whisper.cpp.git"

command -v git >/dev/null
command -v cmake >/dev/null
command -v g++ >/dev/null
command -v readelf >/dev/null
command -v ldd >/dev/null
command -v timeout >/dev/null
[[ "$(uname -s)" == "Linux" && "$(uname -m)" == "x86_64" ]] || {
  echo "Whisper runtime build is pinned to Linux x86_64" >&2; exit 1;
}
grep -q '^VERSION_ID="24.04"$' /etc/os-release || {
  echo "Whisper runtime build is pinned to Ubuntu 24.04" >&2; exit 1;
}
[[ -s "$MODEL" ]] || { echo "Pinned Whisper model is missing: $MODEL" >&2; exit 1; }

read -r VERSION COMMIT LICENSE < <(python3 - "$LOCK" <<'PY'
import json, sys
from pathlib import Path
lock = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
runtime = lock["runtimes"]["whisper_cpp"]
print(runtime["version"], runtime["commit"], runtime["license"])
PY
)
[[ "$VERSION" == "1.9.5" && "$COMMIT" == "d1be6fde11ac6e0407606b4e42fe72d34add8037" && "$LICENSE" == "MIT" ]] || {
  echo "Unexpected whisper.cpp runtime pin in runtime-stack.lock.json" >&2; exit 1;
}
TAG="v$VERSION"
EXPECTED_MODEL_SHA="$(python3 - "$ARTIFACTS" <<'PY'
import json, sys
from pathlib import Path
manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
package = next(item for item in manifest["packages"] if item["id"] == "whisper_large_v3_turbo_q5_0")
print(package["files"][0]["sha256"])
PY
)"
ACTUAL_MODEL_SHA="$(sha256sum "$MODEL" | awk '{print $1}')"
[[ "$ACTUAL_MODEL_SHA" == "$EXPECTED_MODEL_SHA" ]] || {
  echo "Whisper model SHA-256 differs from artifacts.manifest.json" >&2; exit 1;
}

WORK="$(mktemp -d /tmp/alandi-whisper-build.XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
SRC="$WORK/source"
BUILD="$WORK/build"
mkdir -p "$OUT/bin" "$OUT/source" "$OUT/smoke"

GIT_TERMINAL_PROMPT=0 git clone --depth 1 --branch "$TAG" "$REPO_URL" "$SRC"
ACTUAL_COMMIT="$(git -C "$SRC" rev-parse HEAD)"
[[ "$ACTUAL_COMMIT" == "$COMMIT" ]] || {
  echo "whisper.cpp tag resolves to $ACTUAL_COMMIT, expected $COMMIT" >&2; exit 1;
}

git -C "$SRC" archive --format=tar.gz --prefix="whisper.cpp-$VERSION/" HEAD > "$OUT/source/whisper.cpp-$VERSION-source.tar.gz"
cp "$SRC/LICENSE" "$OUT/LICENSE-whisper.cpp-MIT.txt"

cmake -S "$SRC" -B "$BUILD" \
  -DCMAKE_BUILD_TYPE=Release \
  -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
  -DBUILD_SHARED_LIBS=OFF \
  -DWHISPER_BUILD_TESTS=OFF \
  -DWHISPER_BUILD_EXAMPLES=ON \
  -DWHISPER_BUILD_SERVER=OFF \
  -DWHISPER_CURL=OFF \
  -DWHISPER_SDL2=OFF \
  -DWHISPER_COMMON_FFMPEG=OFF \
  -DGGML_NATIVE=OFF \
  -DGGML_OPENMP=OFF \
  -DGGML_CUDA=OFF \
  -DGGML_VULKAN=OFF \
  -DGGML_METAL=OFF \
  -DGGML_HIP=OFF \
  -DGGML_SYCL=OFF
cmake --build "$BUILD" --config Release --target whisper-cli --parallel 2
BIN="$BUILD/bin/whisper-cli"
[[ -x "$BIN" ]] || { echo "whisper-cli build target produced no executable" >&2; exit 1; }
"$BIN" --help > "$OUT/smoke/whisper-cli-help.txt" 2>&1
[[ -s "$SRC/samples/jfk.wav" ]] || { echo "Pinned upstream JFK smoke sample is missing" >&2; exit 1; }
timeout 180s "$BIN" -m "$MODEL" -f "$SRC/samples/jfk.wav" -l en -t 2 -nt > "$OUT/smoke/jfk-transcription.txt" 2>&1
grep -Eiq 'ask not|country can do|country can' "$OUT/smoke/jfk-transcription.txt" || {
  echo "Whisper CLI did not produce the expected JFK sample transcript" >&2
  cat "$OUT/smoke/jfk-transcription.txt" >&2
  exit 1
}

cp "$BIN" "$OUT/bin/whisper-cli"
file "$OUT/bin/whisper-cli" > "$OUT/binary-file.txt"
readelf -h "$OUT/bin/whisper-cli" > "$OUT/elf-header.txt"
grep -Eiq 'Advanced Micro Devices X86-64|X86-64' "$OUT/elf-header.txt" || {
  echo "Whisper binary is not x86_64" >&2; exit 1;
}
if ! ldd "$OUT/bin/whisper-cli" > "$OUT/runtime-dependencies.txt" 2>&1; then
  grep -q 'not a dynamic executable' "$OUT/runtime-dependencies.txt" || {
    echo "Could not inspect Whisper runtime dependencies" >&2; exit 1;
  }
fi
if grep -q 'not found' "$OUT/runtime-dependencies.txt"; then
  echo "Whisper runtime has unresolved shared-library dependencies" >&2; exit 1;
fi

python3 - "$OUT" "$MODEL" "$VERSION" "$TAG" "$COMMIT" "$EXPECTED_MODEL_SHA" <<'PY'
import hashlib
import json
import platform
import subprocess
import sys
from pathlib import Path

out = Path(sys.argv[1])
model = Path(sys.argv[2])
runtime_version, tag, commit, model_sha = sys.argv[3:7]
binary = out / "bin/whisper-cli"
source = out / "source" / f"whisper.cpp-{runtime_version}-source.tar.gz"
smoke = (out / "smoke/jfk-transcription.txt").read_text(encoding="utf-8", errors="replace")
deps_text = (out / "runtime-dependencies.txt").read_text(encoding="utf-8", errors="replace")
deps = []
for line in deps_text.splitlines():
    if "=>" in line and "not found" not in line:
        soname, _ = line.split("=>", 1)
        deps.append(soname.strip())
flags = [
    "CMAKE_BUILD_TYPE=Release",
    "CMAKE_POSITION_INDEPENDENT_CODE=ON",
    "BUILD_SHARED_LIBS=OFF",
    "WHISPER_BUILD_TESTS=OFF",
    "WHISPER_BUILD_EXAMPLES=ON",
    "WHISPER_BUILD_SERVER=OFF",
    "WHISPER_CURL=OFF",
    "WHISPER_SDL2=OFF",
    "WHISPER_COMMON_FFMPEG=OFF",
    "GGML_NATIVE=OFF",
    "GGML_OPENMP=OFF",
    "GGML_CUDA=OFF",
    "GGML_VULKAN=OFF",
    "GGML_METAL=OFF",
    "GGML_HIP=OFF",
    "GGML_SYCL=OFF",
]
def sha(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()
def first_line(command):
    return subprocess.run(command, check=True, capture_output=True, text=True).stdout.splitlines()[0]
manifest = {
    "schema_version": 1,
    "runtime": "whisper.cpp",
    "version": runtime_version,
    "license": "MIT",
    "source": {
        "repository": "https://github.com/ggml-org/whisper.cpp",
        "tag": tag,
        "commit": commit,
        "archive": f"source/whisper.cpp-{runtime_version}-source.tar.gz",
        "archive_size_bytes": source.stat().st_size,
        "archive_sha256": sha(source),
    },
    "target": {
        "os": "Ubuntu 24.04",
        "machine": platform.machine(),
        "cpu_only": True,
        "generic_x86_64_baseline": True,
    },
    "build": {
        "cmake": first_line(["cmake", "--version"]),
        "compiler": first_line(["g++", "--version"]),
        "flags": flags,
        "target": "whisper-cli",
        "ffmpeg_linked": False,
    },
    "binary": {
        "path": "bin/whisper-cli",
        "size_bytes": binary.stat().st_size,
        "sha256": sha(binary),
        "dynamic_dependencies": deps,
    },
    "model": {
        "artifact_id": "whisper_large_v3_turbo_q5_0",
        "file": model.name,
        "size_bytes": model.stat().st_size,
        "sha256": model_sha,
    },
    "smoke": {
        "sample": "whisper.cpp/samples/jfk.wav",
        "sample_transcription_passed": True,
        "expected_markers": ["ask not", "country can do"],
        "transcription_sha256": hashlib.sha256(smoke.encode("utf-8")).hexdigest(),
    },
    "install_state": "BUILT_CI_STAGED_NOT_INSTALLED",
}
(out / "build-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
(out / "SOURCE.json").write_text(json.dumps({
    "schema_version": 1,
    "source_repository": "https://github.com/ggml-org/whisper.cpp",
    "source_tag": tag,
    "source_commit": commit,
    "license": "MIT",
    "target_profile": "ubuntu-24.04-x86_64-cpu",
    "install_state": "built_ci_staged_not_installed",
}, indent=2) + "\n", encoding="utf-8")
PY

cat > "$OUT/README_RU.md" <<'EOF'
# whisper.cpp CPU runtime — aLandi support asset

- bin/whisper-cli собран из официального ggml-org/whisper.cpp v1.9.5, commit d1be6fde11ac6e0407606b4e42fe72d34add8037.
- Профиль сборки: Ubuntu 24.04 x86_64, generic CPU baseline, внутренние ggml libraries статически связаны.
- Исходный код и MIT license приложены; build-manifest.json фиксирует флаги, зависимости, SHA-256 и smoke.
- CI smoke реально загрузил pinned Whisper large-v3-turbo Q5_0 и распознал официальный samples/jfk.wav.
- CLI принимает 16-bit PCM WAV. FFmpeg/ffprobe в этом пакете пока не входят; WebM/Opus и другие входы требуют отдельного нормализатора.
- Это собранный runtime candidate, не установка на VPS и не разрешение включить ASR в продукте.
EOF

printf 'WHISPER_RUNTIME_SUMMARY='
python3 - "$OUT/build-manifest.json" <<'PY'
import json,sys
j=json.load(open(sys.argv[1],encoding="utf-8"))
print(json.dumps({"version":j["version"],"commit":j["source"]["commit"],"binary_bytes":j["binary"]["size_bytes"],"binary_sha256":j["binary"]["sha256"],"source_archive_bytes":j["source"]["archive_size_bytes"],"source_archive_sha256":j["source"]["archive_sha256"],"model_sha256":j["model"]["sha256"],"smoke_passed":j["smoke"]["sample_transcription_passed"]},separators=(",",":")))
PY
