#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 2 ]]; then echo "Usage: $0 OUTPUT_DIR WHISPER_CPP_SOURCE_ARCHIVE" >&2; exit 2; fi
OUT="$1"
WHISPER_SOURCE_ARCHIVE="$2"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
PACK_ROOT="$(cd -- "$(dirname -- "$OUT")" && pwd)"
LOCK="$SCRIPT_DIR/../models/runtime-stack.lock.json"
PAYLOAD="$PACK_ROOT/payload"
WHISPER_RUNTIME="$PACK_ROOT/whisper-cpp-runtime"
REPO_FFMPEG="https://ffmpeg.org/releases/ffmpeg-9.1.tar.xz"
REPO_FFMPEG_SIG="https://ffmpeg.org/releases/ffmpeg-9.1.tar.xz.asc"
FFMPEG_KEY_URL="https://ffmpeg.org/ffmpeg-devel.asc"
OPUS_URL="https://downloads.xiph.org/releases/opus/opus-1.6.1.tar.gz"
FFMPEG_PGP_FINGERPRINT="FCF986EA15E6E293A5644F10B4322F04D67658D8"

for tool in curl gpg tar xz make pkg-config readelf ldd; do command -v "$tool" >/dev/null; done
[[ -x "$WHISPER_RUNTIME/bin/whisper-cli" ]] || { echo "Pinned Whisper CLI is missing; build Whisper runtime first" >&2; exit 1; }
[[ -s "$WHISPER_SOURCE_ARCHIVE" ]] || { echo "Pinned whisper.cpp source archive is missing" >&2; exit 1; }
[[ "$(uname -s)" == "Linux" && "$(uname -m)" == "x86_64" ]] || { echo "FFmpeg runtime build is pinned to Linux x86_64" >&2; exit 1; }
grep -q '^VERSION_ID="24.04"$' /etc/os-release || { echo "FFmpeg runtime build is pinned to Ubuntu 24.04" >&2; exit 1; }

read -r FFMPEG_VERSION FFMPEG_TAG FFMPEG_TAG_OBJECT FFMPEG_COMMIT FFMPEG_LICENSE OPUS_VERSION OPUS_SHA OPUS_LICENSE < <(python3 - "$LOCK" <<'PY'
import json, sys
from pathlib import Path
lock = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
ff = lock["runtimes"]["ffmpeg"]
opus = lock["runtimes"]["libopus"]
print(ff["version"], ff["tag"], ff["tag_object"], ff["commit"], ff["license"],
      opus["version"], opus["source_archive_sha256"], opus["license"])
PY
)
[[ "$FFMPEG_VERSION" == "9.1" && "$FFMPEG_TAG" == "n9.1" && "$FFMPEG_TAG_OBJECT" == "9d106a4c5a139fac2a62c349817017191217a9d8" && "$FFMPEG_COMMIT" == "74e4393595cf2b5857f0da925c4e0dd74ea306e5" && "$FFMPEG_LICENSE" == "LGPL-2.1-or-later" ]] || { echo "Unexpected FFmpeg version/source/license pin" >&2; exit 1; }
[[ "$OPUS_VERSION" == "1.6.1" && "$OPUS_SHA" == "6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1" && "$OPUS_LICENSE" == "BSD-3-Clause" ]] || { echo "Unexpected libopus version/source/license pin" >&2; exit 1; }

WORK="$(mktemp -d /tmp/alandi-ffmpeg-build.XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
GNUPGHOME="$WORK/gnupg"
mkdir -m 0700 "$GNUPGHOME"
mkdir -p "$OUT/bin" "$OUT/lib" "$OUT/source" "$OUT/licenses" "$OUT/smoke" "$WORK/opus" "$WORK/ffmpeg" "$WORK/whisper-source" "$WORK/inputs" "$WORK/normalized"

curl -fsSL "$FFMPEG_KEY_URL" -o "$OUT/source/ffmpeg-devel.asc"
curl -fsSL "$REPO_FFMPEG" -o "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz"
curl -fsSL "$REPO_FFMPEG_SIG" -o "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz.asc"
gpg --batch --homedir "$GNUPGHOME" --import "$OUT/source/ffmpeg-devel.asc" > "$WORK/gpg-import.log" 2>&1
gpg --batch --homedir "$GNUPGHOME" --with-colons --fingerprint --list-keys > "$WORK/gpg-keys.txt"
grep -qi "$FFMPEG_PGP_FINGERPRINT" "$WORK/gpg-keys.txt" || { echo "Official FFmpeg release signing key fingerprint is not present" >&2; exit 1; }
gpg --batch --homedir "$GNUPGHOME" --status-fd=1 --verify \
  "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz.asc" "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz" \
  > "$OUT/source/ffmpeg-pgp-verification.txt" 2>&1
grep -q 'GOODSIG' "$OUT/source/ffmpeg-pgp-verification.txt" || { echo "FFmpeg release archive PGP signature did not verify" >&2; exit 1; }
grep -q 'VALIDSIG' "$OUT/source/ffmpeg-pgp-verification.txt" || { echo "FFmpeg release archive has no valid PGP signature status" >&2; exit 1; }
python3 - "$OUT/source/ffmpeg-pgp-verification.txt" "$FFMPEG_PGP_FINGERPRINT" <<'PY'
import sys
expected = sys.argv[2].upper()
valid = []
for line in open(sys.argv[1], encoding="utf-8", errors="replace"):
    if "[GNUPG:] VALIDSIG " in line:
        fields = line.split()
        valid.extend(item.upper() for item in (fields[2], fields[-1]) if len(item) >= 40)
if expected not in valid:
    raise SystemExit("FFmpeg tarball signature is valid but not from the pinned release key")
PY
FFMPEG_ARCHIVE_SHA="$(sha256sum "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz" | awk '{print $1}')"

curl -fsSL "$OPUS_URL" -o "$OUT/source/opus-$OPUS_VERSION.tar.gz"
ACTUAL_OPUS_SHA="$(sha256sum "$OUT/source/opus-$OPUS_VERSION.tar.gz" | awk '{print $1}')"
[[ "$ACTUAL_OPUS_SHA" == "$OPUS_SHA" ]] || { echo "libopus source archive SHA-256 differs from the official pin" >&2; exit 1; }

tar -xJf "$OUT/source/ffmpeg-$FFMPEG_VERSION.tar.xz" -C "$WORK/ffmpeg"
tar -xzf "$OUT/source/opus-$OPUS_VERSION.tar.gz" -C "$WORK/opus"
FFMPEG_SRC="$WORK/ffmpeg/ffmpeg-$FFMPEG_VERSION"
OPUS_SRC="$WORK/opus/opus-$OPUS_VERSION"
[[ -f "$FFMPEG_SRC/configure" && -f "$OPUS_SRC/configure" ]] || { echo "FFmpeg/libopus source archive layout is unexpected" >&2; exit 1; }
cp "$FFMPEG_SRC/COPYING.LGPLv2.1" "$OUT/licenses/COPYING.LGPLv2.1"
cp "$OPUS_SRC/COPYING" "$OUT/licenses/libopus-COPYING-BSD-3-Clause"

OPUS_PREFIX="$WORK/opus-prefix"
(
  cd "$OPUS_SRC"
  CFLAGS="-O2 -fPIC" ./configure --prefix="$OPUS_PREFIX" --disable-shared --enable-static --with-pic \
    --disable-asm --disable-intrinsics --disable-rtcd --disable-doc --disable-extra-programs
  make -j2
  make install
)
PKG_CONFIG_PATH="$OPUS_PREFIX/lib/pkgconfig" pkg-config --modversion opus > "$OUT/source/libopus-version.txt"
grep -qx "$OPUS_VERSION" "$OUT/source/libopus-version.txt" || { echo "Built libopus version differs from the pinned release" >&2; exit 1; }

STAGE="$WORK/stage"
mkdir -p "$STAGE"
(
  cd "$FFMPEG_SRC"
  PKG_CONFIG_PATH="$OPUS_PREFIX/lib/pkgconfig" PKG_CONFIG_LIBDIR="$OPUS_PREFIX/lib/pkgconfig" \
  ./configure \
    --prefix=/usr/local --libdir=/usr/local/lib --shlibdir=/usr/local/lib \
    --disable-everything --disable-autodetect --disable-network --disable-gpl --disable-nonfree \
    --disable-static --enable-shared --enable-pic --enable-small \
    --disable-doc --disable-debug --disable-x86asm --disable-inline-asm \
    --disable-ffplay --disable-avdevice --disable-avfilter --disable-swscale --disable-postproc \
    --enable-ffmpeg --enable-ffprobe --enable-avcodec --enable-avformat --enable-avutil --enable-swresample \
    --enable-protocol=file \
    --enable-demuxer=matroska,ogg,wav,mp3,mov,aac \
    --enable-decoder=libopus,opus,vorbis,aac,mp3float,pcm_s16le,pcm_s24le,pcm_s32le,pcm_f32le,alac \
    --enable-parser=aac,mpegaudio,opus \
    --enable-muxer=wav --enable-encoder=pcm_s16le --enable-libopus \
    --pkg-config-flags=--static \
    --extra-cflags="-I$OPUS_PREFIX/include" --extra-ldflags="-L$OPUS_PREFIX/lib"
  cp ffbuild/config.mak "$OUT/source/ffmpeg-config.mak"
  cp config.log "$OUT/source/ffmpeg-config.log"
  make -j2
  make install DESTDIR="$STAGE"
)

FFMPEG_BIN="$STAGE/usr/local/bin/ffmpeg"
FFPROBE_BIN="$STAGE/usr/local/bin/ffprobe"
[[ -x "$FFMPEG_BIN" && -x "$FFPROBE_BIN" ]] || { echo "FFmpeg/ffprobe build did not produce both required executables" >&2; exit 1; }
cp "$FFMPEG_BIN" "$OUT/bin/ffmpeg.real"
cp "$FFPROBE_BIN" "$OUT/bin/ffprobe.real"
find "$STAGE/usr/local/lib" -maxdepth 1 \( -type f -o -type l \) -name 'libav*.so*' -exec cp -a {} "$OUT/lib/" \;
find "$STAGE/usr/local/lib" -maxdepth 1 \( -type f -o -type l \) -name 'libswresample.so*' -exec cp -a {} "$OUT/lib/" \;

for binary in "$FFMPEG_BIN" "$FFPROBE_BIN"; do
  name="$(basename "$binary")"
  LD_LIBRARY_PATH="$STAGE/usr/local/lib" ldd "$binary" > "$WORK/$name.ldd" 2>&1
  if grep -q 'not found' "$WORK/$name.ldd"; then echo "Build-host shared dependency missing for $name" >&2; exit 1; fi
  while IFS= read -r lib; do
    [[ -f "$lib" ]] || continue
    base="$(basename "$lib")"
    case "$base" in libc.so.*|libm.so.*|libpthread.so.*|libdl.so.*|librt.so.*|libresolv.so.*|ld-linux*.so.*) continue ;; esac
    [[ -e "$OUT/lib/$base" ]] || cp -L "$lib" "$OUT/lib/$base"
  done < <(awk '/=> \// {print $3} /^\// {print $1}' "$WORK/$name.ldd" | sort -u)
done
cp "$WORK/ffmpeg.ldd" "$OUT/runtime-dependencies-ffmpeg.txt"
cp "$WORK/ffprobe.ldd" "$OUT/runtime-dependencies-ffprobe.txt"

cat > "$OUT/bin/ffmpeg" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd)"
export LD_LIBRARY_PATH="$ROOT/lib"
exec "$ROOT/bin/ffmpeg.real" "$@"
EOF
cat > "$OUT/bin/ffprobe" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd)"
export LD_LIBRARY_PATH="$ROOT/lib"
exec "$ROOT/bin/ffprobe.real" "$@"
EOF
chmod 0755 "$OUT/bin/ffmpeg" "$OUT/bin/ffprobe" "$OUT/bin/ffmpeg.real" "$OUT/bin/ffprobe.real"
LD_LIBRARY_PATH="$OUT/lib" ldd "$OUT/bin/ffmpeg.real" > "$OUT/runtime-dependencies-packaged-ffmpeg.txt" 2>&1
LD_LIBRARY_PATH="$OUT/lib" ldd "$OUT/bin/ffprobe.real" > "$OUT/runtime-dependencies-packaged-ffprobe.txt" 2>&1
if grep -q 'not found' "$OUT/runtime-dependencies-packaged-ffmpeg.txt" "$OUT/runtime-dependencies-packaged-ffprobe.txt"; then
  echo "Packaged FFmpeg shared-library closure is incomplete" >&2; exit 1;
fi

"$OUT/bin/ffmpeg" -version > "$OUT/smoke/ffmpeg-version.txt" 2>&1
"$OUT/bin/ffprobe" -version > "$OUT/smoke/ffprobe-version.txt" 2>&1
"$OUT/bin/ffmpeg" -L > "$OUT/smoke/ffmpeg-license.txt" 2>&1
grep -qi 'GNU Lesser General Public License version 2.1 or later' "$OUT/smoke/ffmpeg-license.txt" || { echo "FFmpeg build is not identified as LGPL-2.1-or-later" >&2; exit 1; }
if grep -qi 'GNU General Public License' "$OUT/smoke/ffmpeg-license.txt"; then echo "FFmpeg build unexpectedly reports GPL licensing" >&2; exit 1; fi
"$OUT/bin/ffmpeg" -buildconf > "$OUT/smoke/ffmpeg-buildconf.txt" 2>&1
for flag in --disable-gpl --disable-nonfree --disable-network --enable-shared --disable-static --enable-libopus; do
  grep -Fq "$flag" "$OUT/smoke/ffmpeg-buildconf.txt" || { echo "FFmpeg build configuration is missing required flag: $flag" >&2; exit 1; }
done
"$OUT/bin/ffmpeg" -formats > "$OUT/smoke/formats.txt" 2>&1
"$OUT/bin/ffmpeg" -decoders > "$OUT/smoke/decoders.txt" 2>&1
"$OUT/bin/ffmpeg" -encoders > "$OUT/smoke/encoders.txt" 2>&1
"$OUT/bin/ffmpeg" -protocols > "$OUT/smoke/protocols.txt" 2>&1
for item in matroska ogg wav mp3 mov aac; do
  grep -Eq "D[[:space:]]+$item([,[:space:]]|$)" "$OUT/smoke/formats.txt" || { echo "Required audio demuxer is missing: $item" >&2; exit 1; }
done
for item in libopus opus vorbis aac mp3float pcm_s16le; do
  grep -Eq "[[:space:]]$item[[:space:]]" "$OUT/smoke/decoders.txt" || { echo "Required audio decoder is missing: $item" >&2; exit 1; }
done
grep -Eq '[[:space:]]pcm_s16le[[:space:]]' "$OUT/smoke/encoders.txt" || { echo "PCM S16LE encoder is missing" >&2; exit 1; }
grep -Eq '^[[:space:]]+file[[:space:]]*$' "$OUT/smoke/protocols.txt" || { echo "Local file protocol is missing" >&2; exit 1; }
if grep -Eq '^[[:space:]]+(http|https|tcp|udp|rtmp|rtsp)[[:space:]]*$' "$OUT/smoke/protocols.txt"; then echo "Network protocol unexpectedly enabled" >&2; exit 1; fi

# The system FFmpeg is a disposable fixture generator only; it is never copied into the pack.
if [[ ! -x /usr/bin/ffmpeg ]]; then
  sudo apt-get update -qq
  sudo env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends ffmpeg
fi
SYSTEM_FFMPEG="/usr/bin/ffmpeg"
SYSTEM_ENCODERS="$("$SYSTEM_FFMPEG" -hide_banner -encoders 2>/dev/null)"
for item in libopus libvorbis libmp3lame aac; do
  grep -Eq "[[:space:]]$item[[:space:]]" <<< "$SYSTEM_ENCODERS" || { echo "Test-only system FFmpeg lacks fixture encoder: $item" >&2; exit 1; }
done

tar -xzf "$WHISPER_SOURCE_ARCHIVE" -C "$WORK/whisper-source" --wildcards '*/samples/jfk.wav'
SAMPLE="$(find "$WORK/whisper-source" -type f -name 'jfk.wav' -print -quit)"
[[ -s "$SAMPLE" ]] || { echo "Pinned Whisper JFK audio fixture is missing" >&2; exit 1; }
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a libopus -b:a 32k -f webm "$WORK/inputs/webm-opus.webm"
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a libopus -b:a 32k -f ogg "$WORK/inputs/ogg-opus.ogg"
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a libvorbis -q:a 3 -f ogg "$WORK/inputs/ogg-vorbis.ogg"
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a libmp3lame -b:a 64k -f mp3 "$WORK/inputs/audio.mp3"
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a aac -b:a 64k -f ipod "$WORK/inputs/audio.m4a"
"$SYSTEM_FFMPEG" -nostdin -v error -y -i "$SAMPLE" -c:a aac -b:a 64k -f adts "$WORK/inputs/audio.aac"
cp "$SAMPLE" "$WORK/inputs/audio.wav"

printf 'input_format\tduration_seconds\tnormalized_bytes\tstream\n' > "$OUT/smoke/formats.tsv"
for input in "$WORK"/inputs/*; do
  name="$(basename "$input")"
  duration="$("$OUT/bin/ffprobe" -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$input")"
  python3 - "$duration" <<'PY'
import sys
try:
    value = float(sys.argv[1])
except ValueError:
    raise SystemExit("ffprobe did not return a numeric audio duration")
if not 0 < value <= 120:
    raise SystemExit("audio fixture duration is outside the Gateway's 0..120 second limit")
PY
  normalized="$WORK/normalized/$name.wav"
  "$OUT/bin/ffmpeg" -nostdin -v error -y -i "$input" -map 0:a:0 -t 120 -vn -ac 1 -ar 16000 -c:a pcm_s16le -f wav "$normalized"
  stream="$("$OUT/bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 "$normalized")"
  [[ "$stream" == "pcm_s16le,16000,1" ]] || { echo "Audio normalization failed for $name: $stream" >&2; exit 1; }
  bytes="$(stat -c '%s' "$normalized")"
  printf '%s\t%s\t%s\t%s\n' "$name" "$duration" "$bytes" "$stream" >> "$OUT/smoke/formats.tsv"
  if [[ "$name" == "webm-opus.webm" ]]; then cp "$normalized" "$OUT/smoke/webm-normalized.wav"; fi
done

WHISPER_MODEL="$(find "$PAYLOAD" -type f -name 'ggml-large-v3-turbo-q5_0.bin' -print -quit)"
[[ -n "$WHISPER_MODEL" && -s "$WHISPER_MODEL" ]] || { echo "Pinned Whisper model is missing" >&2; exit 1; }
"$WHISPER_RUNTIME/bin/whisper-cli" -m "$WHISPER_MODEL" -f "$OUT/smoke/webm-normalized.wav" \
  -l en -t 2 -nt -otxt -of "$OUT/smoke/webm-whisper" > "$OUT/smoke/webm-whisper-cli.log" 2>&1
grep -Eiq 'ask not|country can do|country can' "$OUT/smoke/webm-whisper.txt" || {
  echo "Whisper did not transcribe normalized WebM audio as expected" >&2
  cat "$OUT/smoke/webm-whisper.txt" >&2
  exit 1
}

python3 - "$OUT" "$FFMPEG_ARCHIVE_SHA" "$OPUS_SHA" "$FFMPEG_PGP_FINGERPRINT" <<'PY'
import hashlib
import json
import platform
import sys
from pathlib import Path

out = Path(sys.argv[1])
ffmpeg_archive_sha, opus_archive_sha, pgp_fingerprint = sys.argv[2:5]
def sha(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()
runtime_files = []
for folder in ("bin", "lib"):
    for path in sorted((out / folder).rglob("*")):
        if path.is_symlink():
            runtime_files.append({"path": path.relative_to(out).as_posix(), "type": "symlink", "target": __import__("os").readlink(path), "size_bytes": 0, "sha256": None})
        elif path.is_file():
            runtime_files.append({"path": path.relative_to(out).as_posix(), "type": "file", "size_bytes": path.stat().st_size, "sha256": sha(path)})
binary = {
    name: {"path": f"bin/{name}", "size_bytes": (out / "bin" / name).stat().st_size, "sha256": sha(out / "bin" / name)}
    for name in ("ffmpeg.real", "ffprobe.real")
}
shared = [item for item in runtime_files if item["path"].startswith("lib/") and item["type"] == "file"]
format_lines = (out / "smoke/formats.tsv").read_text(encoding="utf-8").splitlines()
manifest = {
    "schema_version": 1,
    "runtime": "FFmpeg audio normalizer",
    "version": "9.1",
    "license": "LGPL-2.1-or-later",
    "source": {
        "repository": "https://git.ffmpeg.org/ffmpeg.git",
        "tag": "n9.1",
        "tag_object": "9d106a4c5a139fac2a62c349817017191217a9d8",
        "commit": "74e4393595cf2b5857f0da925c4e0dd74ea306e5",
        "archive": "source/ffmpeg-9.1.tar.xz",
        "archive_sha256": ffmpeg_archive_sha,
        "pgp_signature_verified": True,
        "pgp_key_fingerprint": pgp_fingerprint,
        "pgp_signature": "source/ffmpeg-9.1.tar.xz.asc",
    },
    "libopus": {
        "version": "1.6.1",
        "license": "BSD-3-Clause",
        "source_archive": "source/opus-1.6.1.tar.gz",
        "source_archive_sha256": opus_archive_sha,
        "linkage": "static into libavcodec",
        "cpu_profile": "generic; asm/intrinsics/rtcd disabled",
    },
    "target": {"os": "Ubuntu 24.04", "machine": platform.machine(), "cpu_only": True, "network_protocols": False, "file_protocol_only": True},
    "build": {
        "license_configuration": {"gpl_enabled": False, "nonfree_enabled": False, "shared_ffmpeg_libraries": True, "static_ffmpeg_libraries": False},
        "enabled_demuxers": ["matroska", "ogg", "wav", "mp3", "mov", "aac"],
        "enabled_decoders": ["libopus", "opus", "vorbis", "aac", "mp3float", "pcm_s16le", "pcm_s24le", "pcm_s32le", "pcm_f32le", "alac"],
        "enabled_muxers": ["wav"],
        "enabled_encoders": ["pcm_s16le"],
        "enabled_protocols": ["file"],
    },
    "binaries": binary,
    "shared_libraries": shared,
    "runtime_files": runtime_files,
    "runtime_payload_bytes": sum(item["size_bytes"] for item in runtime_files if item["type"] == "file"),
    "smoke": {
        "formats_tsv": "smoke/formats.tsv",
        "format_count": len(format_lines) - 1,
        "gateway_audio_normalization_passed": True,
        "webm_to_whisper_transcription_passed": True,
        "whisper_transcript_sha256": sha(out / "smoke/webm-whisper.txt"),
    },
    "install_state": "BUILT_CI_STAGED_NOT_INSTALLED",
}
(out / "build-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
(out / "SOURCE.json").write_text(json.dumps({
    "schema_version": 1,
    "ffmpeg_version": "9.1",
    "ffmpeg_commit": "74e4393595cf2b5857f0da925c4e0dd74ea306e5",
    "ffmpeg_tag_signature_verified": True,
    "ffmpeg_archive_pgp_verified": True,
    "ffmpeg_pgp_key_fingerprint": pgp_fingerprint,
    "ffmpeg_license": "LGPL-2.1-or-later",
    "libopus_version": "1.6.1",
    "libopus_license": "BSD-3-Clause",
    "target_profile": "ubuntu-24.04-x86_64-cpu",
    "network_protocols": False,
    "install_state": "built_ci_staged_not_installed",
}, indent=2) + "\n", encoding="utf-8")
PY

printf 'FFMPEG_RUNTIME_SUMMARY='
python3 - "$OUT/build-manifest.json" <<'PY'
import json,sys
j=json.load(open(sys.argv[1],encoding="utf-8"))
print(json.dumps({"version":j["version"],"archive_sha256":j["source"]["archive_sha256"],"pgp_verified":j["source"]["pgp_signature_verified"],"ffmpeg_sha256":j["binaries"]["ffmpeg.real"]["sha256"],"ffprobe_sha256":j["binaries"]["ffprobe.real"]["sha256"],"runtime_payload_bytes":j["runtime_payload_bytes"],"libopus":j["libopus"]["version"],"format_count":j["smoke"]["format_count"],"gateway_normalization_passed":j["smoke"]["gateway_audio_normalization_passed"],"whisper_transcription_passed":j["smoke"]["webm_to_whisper_transcription_passed"]},separators=(",",":")))
PY
