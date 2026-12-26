#!/usr/bin/env bash
set -euo pipefail

# Sparse-clone doorlessai/stickman-video-director (B1 Minimal Line Art skill + assets + Autopilot runtime)
TARGET_DIR="${STICKMAN_DIR:-vendor/stickman-video-director}"
SKILL_DIR="$TARGET_DIR/skills/directing-stickman-videos"

echo "=== Installing Stickman Video Director (B1 Minimal Line Art) ==="

if [ ! -d "$TARGET_DIR/.git" ]; then
  mkdir -p "$(dirname "$TARGET_DIR")"
  echo "[..] Sparse-cloning doorlessai/stickman-video-director into $TARGET_DIR..."
  git clone --depth 1 --filter=blob:none --sparse \
    https://github.com/doorlessai/stickman-video-director.git \
    "$TARGET_DIR"
  git -C "$TARGET_DIR" sparse-checkout set skills/directing-stickman-videos
else
  echo "[OK] Existing clone found at $TARGET_DIR"
fi

echo "[..] Installing Autopilot runtime dependencies (@napi-rs/canvas, sharp)..."
(cd "$SKILL_DIR" && npm install)

echo "[..] Checking Autopilot doctor..."
(cd "$SKILL_DIR" && node scripts/autopilot.mjs doctor || true)

# Copy Comic Neue font into templates if bundled inside upstream skill
FONT_FOUND=$(find "$SKILL_DIR" -iname "*ComicNeue*.ttf" -o -iname "*ComicNeue*.woff2" 2>/dev/null | head -n 1 || true)
if [ -n "$FONT_FOUND" ]; then
  echo "[OK] Found bundled handwriting font: $FONT_FOUND"
fi

echo ""
echo "=== B1 Stickman skill installed at: $SKILL_DIR ==="
echo "Reference baseline: $SKILL_DIR/assets/b1/"
echo "Audio SFX library:  $SKILL_DIR/assets/b-audio-library/"
echo "B1 UI Kit:          $SKILL_DIR/scripts/b1-ui-kit.mjs"
