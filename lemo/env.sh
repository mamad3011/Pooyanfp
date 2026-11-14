# NFP: source this before running any Lemo tool:  source lemo/env.sh   (then: cd "$LIB" && node core/render/still.mjs <film> 2 6)
export LIB=$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)
export PATH="$LIB/.bin:$LIB/.venv/bin:$PATH"          # ffmpeg 7 + the venv's python first, only in this shell
# the renderer's browser: the Chromium headless shell preinstalled in the cloud VM
[ -n "$PLAYWRIGHT_CHROME" ] || export PLAYWRIGHT_CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-*/chrome-headless-shell 2>/dev/null | tail -1)
# no GPU in the cloud: WebGL (3D styles) on SwiftShader, so the context isn't dropped; 2D canvas pages are unaffected
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
