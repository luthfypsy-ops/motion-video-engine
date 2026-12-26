#!/usr/bin/env bash
set -euo pipefail

echo "=== Motion Video Engine Setup (Linux / macOS / Codespaces) ==="

# 1. Check Node.js >= 22
if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js >= 22.19.0 is required. Please install Node.js 22+."
  exit 1
fi
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "Error: Node.js >= 22 is required (found $(node -v))."
  exit 1
fi
echo "[OK] Node.js $(node -v)"

# 2. Install FFmpeg if missing
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  echo "[..] Installing FFmpeg..."
  if command -v apt-get >/dev/null 2>&1; then
    if [ "$(id -u)" -eq 0 ]; then
      apt-get update && apt-get install -y ffmpeg fonts-comic-neue fonts-inter
    else
      sudo apt-get update && sudo apt-get install -y ffmpeg fonts-comic-neue fonts-inter
    fi
  elif command -v brew >/dev/null 2>&1; then
    brew install ffmpeg
  else
    echo "Error: Please install FFmpeg manually and ensure ffmpeg/ffprobe are on PATH."
    exit 1
  fi
fi
echo "[OK] FFmpeg $(ffmpeg -version | head -n 1)"

# 3. Install Node packages (HyperFrames + GSAP)
echo "[..] Installing HyperFrames & GSAP..."
npm install

# 4. Ensure Headless Chrome for HyperFrames
echo "[..] Ensuring Chrome Headless Shell for HyperFrames..."
npx hyperframes browser ensure

# 5. Create Python venv and install Edge TTS + faster-whisper
PYTHON_BIN="${PYTHON_BIN:-python3}"
if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "Error: python3 is required."
  exit 1
fi

if [ ! -d ".venv" ]; then
  echo "[..] Creating Python virtual environment (.venv)..."
  "$PYTHON_BIN" -m venv .venv
fi

echo "[..] Installing edge-tts and faster-whisper..."
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r requirements.txt

echo ""
echo "=== Setup complete! ==="
echo "Run checks:   npm run check"
echo "Build 9:16:   npm run build:9x16"
echo "Render 9:16:  npm run render:9x16"
