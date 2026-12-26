#!/usr/bin/env bash
set -euo pipefail

echo "=== Motion Video Engine Doctor ==="
echo ""

echo "1) Node.js:"
node -v

echo "2) FFmpeg & FFprobe:"
if command -v ffmpeg >/dev/null 2>&1; then
  ffmpeg -version | head -n 1
else
  echo "MISSING: ffmpeg"
fi
if command -v ffprobe >/dev/null 2>&1; then
  ffprobe -version | head -n 1
else
  echo "MISSING: ffprobe"
fi

echo "3) HyperFrames:"
npx --no-install hyperframes doctor || npx hyperframes doctor || true

echo "4) Python (edge-tts & faster-whisper):"
PY_BIN="python3"
if [ -x ".venv/bin/python" ]; then
  PY_BIN=".venv/bin/python"
fi
"$PY_BIN" -c "
import importlib.metadata as md
for pkg in ('edge-tts', 'faster-whisper'):
    try:
        print(f'[OK] {pkg} {md.version(pkg)}')
    except Exception:
        print(f'[MISSING] {pkg}')
"
