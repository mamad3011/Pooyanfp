#!/bin/bash
# NFP-Alvana · Composio CLI for publishing to YouTube (and later Instagram) from a cloud session.
# Run on demand, not at session start:  bash scripts/composio-setup.sh
#   1. installs the Composio CLI (pinned version) if it is missing — the official installer, with the version given,
#      because the cloud proxy blocks the GitHub releases API the installer uses to find "latest"
#   2. if the CLI is not logged in, prints a one-click login link for the user and the command to wait for it
#   3. prints which YouTube / Instagram accounts are connected
# The login lives only in this VM (~/.composio); the YouTube/Instagram connections live in the user's Composio account
# and survive between sessions. Never print or store the user's API key.
VER="${COMPOSIO_CLI_VERSION:-0.6.0}"
export PATH="$HOME/.local/bin:$HOME/.composio:$PATH"
log() { echo "[composio] $*"; }

if ! command -v composio >/dev/null 2>&1; then
  log "installing Composio CLI $VER… (about 30 seconds)"
  T=$(mktemp -d)
  if curl -fsSL --retry 2 -o "$T/install.sh" https://composio.dev/install; then
    sh "$T/install.sh" --no-plugins "$VER" >"$T/install.log" 2>&1 || { log "install failed — see $T/install.log"; exit 1; }
  else
    log "could not download https://composio.dev/install (network?)"; exit 1
  fi
fi
log "CLI: $(composio --version 2>/dev/null)  (add to PATH: export PATH=\"\$HOME/.local/bin:\$PATH\")"

if ! composio whoami 2>/dev/null | grep -q '"email"'; then
  URL=$(composio login --no-wait --no-skill-install 2>&1 | grep -o 'https://dashboard[^ ]*' | head -1)
  log "NOT LOGGED IN."
  log "1) give the user this link (they log in to Composio; nothing to copy): $URL"
  log "2) run in the background, it finishes when they log in (10 min max):"
  log "   composio login --poll --yes --no-skill-install"
  exit 2
fi
log "logged in as: $(composio whoami 2>/dev/null | grep -o '"email":"[^"]*"' | cut -d'"' -f4)"

for tk in youtube instagram; do
  N=$(composio link "$tk" --list 2>/dev/null | grep -c '"status": "ACTIVE"')
  if [ "${N:-0}" -gt 0 ]; then log "$tk: connected ($N active)"; else log "$tk: not connected → composio link $tk --no-wait --no-browser (give the user redirect_url)"; fi
done
