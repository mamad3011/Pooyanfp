#!/bin/sh
# One command: «نصفِ راه» (Low-poly Isometric Island, vertical 1080×1920, 24 fps).  From the repo root:  sh lemo/films/zehn-duo-island/build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../../.." && pwd)
bash "$ROOT/scripts/lemo-setup.sh" >/dev/null
. "$ROOT/lemo/env.sh"
cd "$LIB"
node core/render/events.mjs "$HERE"
.venv/bin/python -I "$HERE/music/score.py"
.venv/bin/python -I "$HERE/mix.py"
mkdir -p "$ROOT/out"
until RENDER_BUDGET_SEC=${RENDER_BUDGET_SEC:-480} node core/render/chunks.mjs "$HERE" --out "$ROOT/out/zehn-duo-island-video.mp4" --fps 24 --chunk 45 --workers 2 --size 1080x1920; do
  [ $? -eq 3 ] || exit 1; done
sh core/render/mux.sh "$ROOT/out/zehn-duo-island-video.mp4" "$HERE/mix.wav" "$ROOT/out/zehn-duo-island.mp4" 24 0
