#!/bin/bash
# NFP: install what the Lemo-Opuscar library (lemo/) needs in the cloud VM. Idempotent; run it once per session
# before the first Lemo film (cloud-setup.sh does not, to keep session start fast).
#   bash scripts/lemo-setup.sh            core: npm packages, Python venv (numpy, scipy, soundfile, soxr, pillow, fonttools), ffmpeg 7
#   bash scripts/lemo-setup.sh music      + numba for plucked strings (core/audio/pluck.py)
#   bash scripts/lemo-setup.sh voice      + faster-whisper for the speech check (core/tts/asr_check.py)
#   bash scripts/lemo-setup.sh instruments <lib|all>   sample libraries for the sampler (freepats karoryfer salamander vcsl vsco2ce)
#   bash scripts/lemo-setup.sh hdri       HDRIs for 3D styles
# Then, in every shell that runs a Lemo tool:  source lemo/env.sh
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); LIB=$ROOT/lemo; cd "$LIB"
core() {
  [ -f node_modules/.nfp-ok ] && [ node_modules/.nfp-ok -nt package-lock.json ] || { npm install --no-audit --no-fund --loglevel=error --ignore-scripts; touch node_modules/.nfp-ok; }
  [ -x .venv/bin/python ] || python3 -m venv .venv
  [ -f .venv/.nfp-core ] || { .venv/bin/python -m pip install -q --disable-pip-version-check -r requirements.txt; touch .venv/.nfp-core; }
  # Lemo's mux.sh needs ffmpeg 7+ (6.x under-reports audio length through loudnorm); Ubuntu 24.04 has 6.1: a static build, only for lemo/
  if [ ! -x .bin/ffmpeg ]; then
    mkdir -p .bin /tmp/ffs && curl -sL --fail https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz | tar -xJ -C /tmp/ffs
    cp /tmp/ffs/ffmpeg-*-static/ffmpeg /tmp/ffs/ffmpeg-*-static/ffprobe .bin/ && rm -rf /tmp/ffs
  fi
  echo "✓ lemo core: $(.bin/ffmpeg -version | head -1 | cut -d' ' -f1-3), python $(.venv/bin/python -V | cut -d' ' -f2), node_modules ok"
}
case "${1:-core}" in
  core) core ;;
  music) core; .venv/bin/python -m pip install -q --disable-pip-version-check -r requirements-music.txt; echo "✓ music tier" ;;
  voice) core; .venv/bin/python -m pip install -q --disable-pip-version-check -r requirements-voice.txt; echo "✓ voice-check tier" ;;
  instruments) core; sh tools/fetch.sh instruments "${2:?which library: freepats karoryfer salamander vcsl vsco2ce all}" ;;
  hdri) core; sh tools/fetch.sh hdri ;;
  *) echo "usage: bash scripts/lemo-setup.sh [core|music|voice|instruments <lib>|hdri]"; exit 1 ;;
esac
