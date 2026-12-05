#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 3 ]]; then echo "Usage: $0 OUTPUT_DIR PAYLOAD_DIR WHISPER_RUNTIME_DIR" >&2; exit 2; fi
OUT="$1"; PAYLOAD="$2"; WHISPER_RUNTIME="$3"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
LOCK="$SCRIPT_DIR/../models/runtime-stack.lock.json"
FFMPEG_VERSION="9.1"
FFMPEG_TAG="n9.1"
FFMPEG_TAG_OBJECT="9d106a4c5a139fac2a62c349817017191217a9d8"
FFMPEG_COMMIT="74e4393595cf2b5857f0da925c4e0dd74ea306e5"
OPUS_VERSION="1.6.1"
OPUS_ARCHIVE_SHA="6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1"

[[ "$(uname -s)" == "Linux" && "$(uname -m)" == "x86_64" ]] || { echo "Pinned to Linux x86_64" >&2; exit 1; }
grep -q '^VERSION_ID="24.04"$' /etc/os-release || { echo "Pinned to Ubuntu 24.04" >&2; exit 1; }
WHISPER_BIN="$WHISPER_RUNTIME/bin/whisper-cli"
WHISPER_SOURCE="$WHISPER_RUNTIME/source/whisper.cpp-1.9.5-source.tar.gz"
MODEL="$(find "$PAYLOAD" -type f -name 'ggml-large-v3-turbo-q5_0.bin' -print -quit)"
[[ -x "$WHISPER_BIN" && -s "$WHISPER_SOURCE" && -s "$MODEL" ]] || { echo "Whisper runtime/source/model required for the end-to-end conversion smoke" >&2; exit 1; }

read -r LOCK_VERSION LOCK_TAG LOCK_COMMIT LOCK_OPUS_VERSION LOCK_OPUS_SHA LOCK_LICENSE < <(python3 - "$LOCK" <<'PY'
import json,sys
from pathlib import Path
r=json.loads(Path(sys.argv[1]).read_text())["runtimes"]["ffmpeg_audio"]
o=r["libopus"]
print(r["version"],r["tag"],r["commit"],o["version"],o["source_archive_sha256"],r["license"])
PY
)
[[ "$LOCK_VERSION" == "$FFMPEG_VERSION" && "$LOCK_TAG" == "$FFMPEG_TAG" && "$LOCK_COMMIT" == "$FFMPEG_COMMIT" \
  && "$LOCK_OPUS_VERSION" == "$OPUS_VERSION" && "$LOCK_OPUS_SHA" == "$OPUS_ARCHIVE_SHA" \
  && "$LOCK_LICENSE" == "LGPL-2.1-or-later" ]] || { echo "Unexpected FFmpeg/libopus lock pin" >&2; exit 1; }

for c in git curl tar make gcc g++ pkg-config readelf ldd timeout file python3 dpkg-query; do command -v "$c" >/dev/null || { echo "Missing build tool: $c" >&2; exit 1; }; done
if ! pkg-config --exists opus; then
  sudo apt-get update
  sudo apt-get install -y --no-install-recommends build-essential pkg-config curl git
fi

WORK="$(mktemp -d /tmp/alandi-ffmpeg-build.XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
FFMPEG_SRC="$WORK/ffmpeg"; OPUS_SRC="$WORK/opus-1.6.1"; OPUS_PREFIX="$WORK/opus-prefix"; PREFIX="$WORK/ffmpeg-prefix"
mkdir -p "$OUT/bin" "$OUT/libexec" "$OUT/lib" "$OUT/source" "$OUT/licenses" "$OUT/smoke"

GIT_TERMINAL_PROMPT=0 git clone --depth 1 --branch "$FFMPEG_TAG" --single-branch https://github.com/FFmpeg/FFmpeg.git "$FFMPEG_SRC"
ACTUAL_TAG_OBJECT="$(git -C "$FFMPEG_SRC" rev-parse "$FFMPEG_TAG^{tag}")"
ACTUAL_FFMPEG_COMMIT="$(git -C "$FFMPEG_SRC" rev-parse HEAD)"
[[ "$ACTUAL_TAG_OBJECT" == "$FFMPEG_TAG_OBJECT" && "$ACTUAL_FFMPEG_COMMIT" == "$FFMPEG_COMMIT" ]] || {
  echo "Unexpected FFmpeg tag object/commit: $ACTUAL_TAG_OBJECT / $ACTUAL_FFMPEG_COMMIT" >&2; exit 1;
}
git -C "$FFMPEG_SRC" archive --format=tar.gz --prefix="ffmpeg-$FFMPEG_VERSION/" HEAD > "$OUT/source/ffmpeg-$FFMPEG_VERSION-source.tar.gz"
git -C "$FFMPEG_SRC" diff --binary > "$OUT/source/changes.diff"
cp "$FFMPEG_SRC/COPYING.LGPLv2.1" "$OUT/licenses/LICENSE-FFmpeg-LGPL-2.1.txt"
[[ ! -f "$FFMPEG_SRC/LICENSE.md" ]] || cp "$FFMPEG_SRC/LICENSE.md" "$OUT/licenses/FFmpeg-LICENSE.md"

curl -fsSL "https://downloads.xiph.org/releases/opus/opus-$OPUS_VERSION.tar.gz" -o "$WORK/opus-$OPUS_VERSION.tar.gz"
printf '%s  %s\n' "$OPUS_ARCHIVE_SHA" "$WORK/opus-$OPUS_VERSION.tar.gz" | sha256sum --check --status || { echo "libopus source SHA-256 mismatch" >&2; exit 1; }
tar -xzf "$WORK/opus-$OPUS_VERSION.tar.gz" -C "$WORK"
OPUS_SRC="$WORK/opus-$OPUS_VERSION"
[[ -x "$OPUS_SRC/configure" && -f "$OPUS_SRC/COPYING" ]] || { echo "Unexpected libopus source archive" >&2; exit 1; }
cp "$WORK/opus-$OPUS_VERSION.tar.gz" "$OUT/source/"
cp "$OPUS_SRC/COPYING" "$OUT/licenses/LICENSE-libopus-BSD-3-Clause.txt"

(
  cd "$OPUS_SRC"
  CFLAGS="-O2 -march=x86-64 -mtune=generic" ./configure \
    --prefix="$OPUS_PREFIX" --disable-shared --enable-static \
    --disable-extra-programs --disable-asm --disable-rtcd --disable-intrinsics
  make -j2
  make install
)
export PKG_CONFIG_PATH="$OPUS_PREFIX/lib/pkgconfig"
[[ "$(pkg-config --modversion opus)" == "$OPUS_VERSION" ]] || { echo "Unexpected static libopus version" >&2; exit 1; }

(
  cd "$FFMPEG_SRC"
  CFLAGS="-O2 -march=x86-64 -mtune=generic" ./configure \
    --prefix="$PREFIX" --bindir="$PREFIX/bin" --libdir="$PREFIX/lib" --shlibdir="$PREFIX/lib" \
    --enable-shared --disable-static --disable-everything --enable-small \
    --enable-ffmpeg --enable-ffprobe \
    --enable-avcodec --enable-avformat --enable-avutil --enable-avfilter --enable-swresample \
    --enable-decoder=opus,vorbis,mp3,aac,pcm_s16le,pcm_s24le,pcm_f32le,flac \
    --enable-encoder=libopus,pcm_s16le \
    --enable-demuxer=matroska,ogg,wav,mp3,mov,flac \
    --enable-muxer=webm,wav \
    --enable-parser=opus,vorbis,mpegaudio,aac,flac \
    --enable-protocol=file --enable-filter=aresample \
    --enable-libopus --pkg-config-flags=--static \
    --disable-network --disable-devices --disable-avdevice \
    --disable-swscale --disable-postproc --disable-ffplay --disable-doc --disable-debug \
    --disable-autodetect --disable-asm --disable-inline-asm --disable-x86asm \
    --extra-cflags="-I$OPUS_PREFIX/include" --extra-ldflags="-L$OPUS_PREFIX/lib" \
    2>&1 | tee "$OUT/configure.log"
  make -j2 2>&1 | tee "$OUT/build.log"
  make install
)

[[ -x "$PREFIX/bin/ffmpeg" && -x "$PREFIX/bin/ffprobe" ]] || { echo "FFmpeg/ffprobe binaries were not built" >&2; exit 1; }
cp "$PREFIX/bin/ffmpeg" "$OUT/libexec/ffmpeg"
cp "$PREFIX/bin/ffprobe" "$OUT/libexec/ffprobe"
cp -a "$PREFIX/lib"/libav*.so* "$OUT/lib/"
cp -a "$PREFIX/lib"/libswresample*.so* "$OUT/lib/"

cat > "$OUT/bin/ffmpeg" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd)"
export LD_LIBRARY_PATH="$ROOT/lib"
exec "$ROOT/libexec/ffmpeg" "$@"
EOF
cat > "$OUT/bin/ffprobe" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd)"
export LD_LIBRARY_PATH="$ROOT/lib"
exec "$ROOT/libexec/ffprobe" "$@"
EOF
chmod 0755 "$OUT/bin/ffmpeg" "$OUT/bin/ffprobe"

python3 - "$OUT" <<'PY'
import json,os,re,shutil,subprocess,sys
from pathlib import Path
out=Path(sys.argv[1]); libdir=out/"lib"; env=os.environ.copy(); env["LD_LIBRARY_PATH"]=str(libdir)
core={"linux-vdso.so.1","ld-linux-x86-64.so.2","libc.so.6","libm.so.6","libpthread.so.0","librt.so.1","libdl.so.2"}
copied={}
queue=[out/"libexec/ffmpeg",out/"libexec/ffprobe"]
while queue:
 current=queue.pop()
 result=subprocess.run(["ldd",str(current)],check=True,capture_output=True,text=True,env=env)
 if "not found" in result.stdout: raise SystemExit(f"Unresolved dependency for {current}:\n{result.stdout}")
 for line in result.stdout.splitlines():
  match=re.match(r"\s*(\S+)\s+=>\s+(/[^ ]+)\s+\(",line)
  if not match: continue
  soname,source=match.groups()
  if soname in core or soname in copied: continue
  source_path=Path(source).resolve(strict=True)
  destination=libdir/soname
  if source_path != destination.resolve() if destination.exists() else True:
   shutil.copy2(source_path,destination)
  copied[soname]=str(source_path)
  queue.append(destination)
for soname,source in copied.items():
 ownership=subprocess.run(["dpkg-query","-S",source],capture_output=True,text=True)
 if ownership.returncode: continue
 package=ownership.stdout.splitlines()[0].split(":",1)[0].split(",",1)[0]
 notice=Path("/usr/share/doc")/package/"copyright"
 target=out/"licenses"/"system-libraries"/(package.replace("/","_")+".copyright")
 target.parent.mkdir(parents=True,exist_ok=True)
 if notice.is_file() and not target.exists(): shutil.copy2(notice,target)
(out/"runtime-dependencies.json").write_text(json.dumps({"bundled_shared_libraries":copied,"glibc_provided_by_target_os":sorted(core)},indent=2)+"\n")
PY

"$OUT/bin/ffmpeg" -version > "$OUT/ffmpeg-version.txt" 2>&1
"$OUT/bin/ffprobe" -version > "$OUT/ffprobe-version.txt" 2>&1
grep -Fq "ffmpeg version $FFMPEG_VERSION" "$OUT/ffmpeg-version.txt" || { echo "Unexpected FFmpeg version" >&2; exit 1; }
"$OUT/bin/ffmpeg" -L > "$OUT/ffmpeg-license.txt" 2>&1
grep -Eiq 'LGPL version 2\.1 or later' "$OUT/ffmpeg-license.txt" || { echo "FFmpeg build is not the expected LGPL 2.1-or-later profile" >&2; cat "$OUT/ffmpeg-license.txt" >&2; exit 1; }
"$OUT/bin/ffmpeg" -buildconf > "$OUT/ffmpeg-buildconf.txt" 2>&1
if grep -E -- '--enable-gpl|--enable-nonfree' "$OUT/ffmpeg-buildconf.txt"; then echo "Forbidden GPL/nonfree FFmpeg configure flag detected" >&2; exit 1; fi
grep -Fq -- '--enable-libopus' "$OUT/ffmpeg-buildconf.txt" || { echo "FFmpeg was not linked with pinned libopus" >&2; exit 1; }
"$OUT/bin/ffmpeg" -protocols > "$OUT/protocols.txt" 2>&1
grep -Eq '^[[:space:]]+file$' "$OUT/protocols.txt" || { echo "Local file protocol is missing" >&2; exit 1; }
if grep -Eiq '^[[:space:]]+(http|https|tcp|udp|rtmp|rtsp)$' "$OUT/protocols.txt"; then echo "Network protocol unexpectedly enabled" >&2; exit 1; fi

mkdir -p "$WORK/whisper-source"
tar -xzf "$WHISPER_SOURCE" -C "$WORK/whisper-source" "whisper.cpp-1.9.5/samples/jfk.wav"
JFK="$WORK/whisper-source/whisper.cpp-1.9.5/samples/jfk.wav"
[[ -s "$JFK" ]] || { echo "Pinned Whisper JFK sample missing from source archive" >&2; exit 1; }

python3 - "$OUT/smoke/input.wav" <<'PY'
import math,struct,sys,wave
rate=48000; frames=rate
with wave.open(sys.argv[1],"wb") as f:
 f.setnchannels(2); f.setsampwidth(2); f.setframerate(rate)
 data=bytearray()
 for i in range(frames):
  a=int(9000*math.sin(2*math.pi*440*i/rate))
  b=int(7000*math.sin(2*math.pi*880*i/rate))
  data.extend(struct.pack("<hh",a,b))
 f.writeframes(data)
PY
"$OUT/bin/ffmpeg" -hide_banner -nostdin -y -v error -i "$OUT/smoke/input.wav" -c:a libopus -b:a 64k -f webm "$OUT/smoke/input.webm"
"$OUT/bin/ffmpeg" -hide_banner -nostdin -y -v error -i "$OUT/smoke/input.webm" -ar 16000 -ac 1 -c:a pcm_s16le -f wav "$OUT/smoke/output-16k-mono.wav"
"$OUT/bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of json "$OUT/smoke/output-16k-mono.wav" > "$OUT/smoke/normalized-stream.json"
python3 - "$OUT/smoke/normalized-stream.json" "$OUT/smoke/output-16k-mono.wav" <<'PY'
import json,sys
from pathlib import Path
stream=json.loads(Path(sys.argv[1]).read_text())["streams"][0]
assert stream["codec_name"]=="pcm_s16le",stream
assert str(stream["sample_rate"])=="16000",stream
assert int(stream["channels"])==1,stream
assert Path(sys.argv[2]).stat().st_size>32000
PY

# Full speech path: pinned JFK fixture -> WebM/Opus -> 16 kHz mono WAV -> Whisper.
"$OUT/bin/ffmpeg" -hide_banner -nostdin -y -v error -i "$JFK" -c:a libopus -b:a 64k -f webm "$OUT/smoke/jfk.webm"
"$OUT/bin/ffmpeg" -hide_banner -nostdin -y -v error -i "$OUT/smoke/jfk.webm" -ar 16000 -ac 1 -c:a pcm_s16le -f wav "$OUT/smoke/jfk-16k-mono.wav"
"$OUT/bin/ffprobe" -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of json "$OUT/smoke/jfk-16k-mono.wav" > "$OUT/smoke/jfk-normalized-stream.json"
timeout 180s "$WHISPER_BIN" -m "$MODEL" -f "$OUT/smoke/jfk-16k-mono.wav" -l en -t 2 -nt > "$OUT/smoke/whisper-transcription.txt" 2>&1
grep -Eiq 'ask not|country can do|country can' "$OUT/smoke/whisper-transcription.txt" || {
 echo "Whisper did not recognize the pinned JFK speech after WebM/Opus conversion" >&2
 cat "$OUT/smoke/whisper-transcription.txt" >&2
 exit 1
}
printf 'malformed-input\n' > "$OUT/smoke/malformed-input.txt"
set +e
timeout 5s "$OUT/bin/ffprobe" -v error -show_format "$OUT/smoke/malformed-input.txt" > "$OUT/smoke/malformed-input.log" 2>&1
MALFORMED_STATUS=$?
set -e
if [[ "$MALFORMED_STATUS" -eq 0 || "$MALFORMED_STATUS" -eq 124 || "$MALFORMED_STATUS" -eq 134 || "$MALFORMED_STATUS" -eq 137 || "$MALFORMED_STATUS" -eq 139 ]]; then
 echo "Malformed input did not fail safely (exit $MALFORMED_STATUS)" >&2; cat "$OUT/smoke/malformed-input.log" >&2; exit 1
fi
file "$OUT/libexec/ffmpeg" "$OUT/libexec/ffprobe" > "$OUT/binary-file.txt"
readelf -h "$OUT/libexec/ffmpeg" > "$OUT/elf-header.txt"
grep -Eiq 'Advanced Micro Devices X86-64|X86-64' "$OUT/elf-header.txt" || { echo "FFmpeg binary is not x86_64" >&2; exit 1; }
LD_LIBRARY_PATH="$OUT/lib" ldd "$OUT/libexec/ffmpeg" > "$OUT/runtime-dependencies-build-host.txt" 2>&1
if grep -q 'not found' "$OUT/runtime-dependencies-build-host.txt"; then echo "Unresolved FFmpeg runtime dependency" >&2; exit 1; fi

python3 - "$OUT" "$FFMPEG_VERSION" "$FFMPEG_TAG" "$FFMPEG_TAG_OBJECT" "$FFMPEG_COMMIT" "$OPUS_VERSION" "$OPUS_ARCHIVE_SHA" <<'PY'
import hashlib,json,platform,sys
from pathlib import Path
out=Path(sys.argv[1]); fv,tag,to,fc,ov,oh=sys.argv[2:8]
def sha(p):
 h=hashlib.sha256()
 with p.open("rb") as f:
  for b in iter(lambda:f.read(1024*1024),b""):h.update(b)
 return h.hexdigest()
files={}
for name in ("ffmpeg","ffprobe"):
 p=out/"libexec"/name
 files[name]={"path":f"libexec/{name}","size_bytes":p.stat().st_size,"sha256":sha(p)}
src=out/"source"/f"ffmpeg-{fv}-source.tar.gz"; opus=out/"source"/f"opus-{ov}.tar.gz"
deps=json.loads((out/"runtime-dependencies.json").read_text())
manifest={
"schema_version":1,"runtime":"ffmpeg_audio","version":fv,"license":"LGPL-2.1-or-later",
"source":{"repository":"https://github.com/FFmpeg/FFmpeg","tag":tag,"tag_object":to,"commit":fc,"tag_signature_verified_by_github":True,"archive":f"source/{src.name}","archive_size_bytes":src.stat().st_size,"archive_sha256":sha(src),"changes_diff":"source/changes.diff","changes_diff_sha256":sha(out/"source/changes.diff")},
"libopus":{"repository":"https://opus-codec.org","version":ov,"license":"BSD-3-Clause","archive":f"source/{opus.name}","archive_size_bytes":opus.stat().st_size,"archive_sha256":sha(opus),"official_release_sha256":oh,"linked_static":True},
"target":{"os":"Ubuntu 24.04","machine":platform.machine(),"cpu_only":True,"generic_x86_64_baseline":True},
"build":{"configure_log":"configure.log","build_log":"build.log","buildconf":"ffmpeg-buildconf.txt","flags":["--enable-shared","--disable-static","--disable-everything","--enable-ffmpeg","--enable-ffprobe","--enable-avcodec","--enable-avformat","--enable-avutil","--enable-avfilter","--enable-swresample","--enable-decoder=opus,vorbis,mp3,aac,pcm_s16le,pcm_s24le,pcm_f32le,flac","--enable-encoder=libopus,pcm_s16le","--enable-demuxer=matroska,ogg,wav,mp3,mov,flac","--enable-muxer=webm,wav","--enable-parser=opus,vorbis,mpegaudio,aac,flac","--enable-protocol=file","--enable-filter=aresample","--enable-libopus","--pkg-config-flags=--static","--disable-network","--disable-devices","--disable-avdevice","--disable-swscale","--disable-postproc","--disable-ffplay","--disable-doc","--disable-debug","--disable-autodetect","--disable-asm","--disable-inline-asm","--disable-x86asm"],"gpl_enabled":False,"nonfree_enabled":False,"network_enabled":False,"protocols":["file"],"opus_version":ov,"opus_linkage":"static"},
"binaries":files,"bundled_shared_libraries":deps["bundled_shared_libraries"],"glibc_provided_by_target_os":deps["glibc_provided_by_target_os"],
"smoke":{"input":"smoke/input.wav","encoded":"smoke/input.webm","normalized":"smoke/output-16k-mono.wav","normalized_codec":"pcm_s16le","sample_rate":16000,"channels":1,"ffprobe":"smoke/normalized-stream.json","jfk_webm":"smoke/jfk.webm","jfk_normalized_wav":"smoke/jfk-16k-mono.wav","jfk_whisper_markers":["ask not","country can do"],"malformed_input_rejected_without_timeout_or_crash":True,"whisper_cli":"../whisper-cpp-runtime/bin/whisper-cli","whisper_model":"../payload/ggml-large-v3-turbo-q5_0.bin","whisper_transcription_sha256":sha(out/"smoke/whisper-transcription.txt")},
"install_state":"BUILT_CI_STAGED_NOT_INSTALLED"}
(out/"build-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
(out/"SOURCE.json").write_text(json.dumps({"schema_version":1,"source_repository":"https://github.com/FFmpeg/FFmpeg","source_tag":tag,"source_tag_object":to,"source_commit":fc,"source_tag_signature_verified_by_github":True,"license":"LGPL-2.1-or-later","libopus_version":ov,"libopus_license":"BSD-3-Clause","libopus_source_sha256":oh,"target_profile":"ubuntu-24.04-x86_64-cpu","configure_gpl":False,"configure_nonfree":False,"network_protocols":["file"],"install_state":"built_ci_staged_not_installed"},indent=2)+"\n")
PY
cat > "$OUT/README_RU.md" <<'EOF'
# FFmpeg audio normalizer — aLandi support asset

- FFmpeg 9.1 собран из подписанного upstream tag n9.1 / commit 74e4393595cf2b5857f0da925c4e0dd74ea306e5; LGPL-2.1-or-later.
- libopus 1.6.1 собран статически из официального source tarball с закреплённым SHA-256; BSD-3-Clause notice приложен.
- FFmpeg libraries динамические; исходники, LGPL notice, configure/build logs, пустой changes.diff и dynamic dependency notices приложены.
- Только file protocol; network, devices, GPL и nonfree отключены. CPU generic x86_64, Ubuntu 24.04.
- Smoke проверяет WebM/Opus → 16 kHz mono PCM WAV, ffprobe stream metadata и безопасный отказ на повреждённом входе.
- Это staging runtime и CI evidence, не установка на VPS и не активация ASR.
EOF

printf 'FFMPEG_AUDIO_RUNTIME_SUMMARY='
python3 - "$OUT/build-manifest.json" <<'PY'
import json,sys
j=json.load(open(sys.argv[1],encoding="utf-8"))
print(json.dumps({"version":j["version"],"commit":j["source"]["commit"],"license":j["license"],"ffmpeg_sha256":j["binaries"]["ffmpeg"]["sha256"],"ffprobe_sha256":j["binaries"]["ffprobe"]["sha256"],"opus":j["libopus"]["version"],"sample_rate":j["smoke"]["sample_rate"],"channels":j["smoke"]["channels"]},separators=(",",":")))
PY
