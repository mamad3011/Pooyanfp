#!/bin/bash
# Daricheh carousel publisher (Composio, alias "daricheh"). Usage: bash scripts/daricheh-carousel.sh videos/carousels/<id>
# Slides: slide1.jpg … slideN.jpg (1080×1350 JPEG), caption.txt. DRY=1 builds containers without publishing.
# Owner's standing instruction (2026-11-25): carousels on the locked schedule in docs/daricheh-playbook.md.
set -u
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:$HOME/.composio:$PATH"
IG=28714386054905690; D="$1"
J() { python3 -c "import json,sys;d=json.load(sys.stdin);print(eval(sys.argv[1]))" "$1" 2>/dev/null; }
grep -q "| $(basename $D) |" videos/carousels/log.md 2>/dev/null && { echo "ALREADY_POSTED"; exit 0; }
if ! composio whoami 2>/dev/null | grep -q '"email"'; then
  echo "LOGIN_NEEDED $(composio login --no-wait --no-skill-install 2>&1 | grep -o 'https://dashboard[^ ]*' | head -1)"; exit 2; fi
U=$(composio execute INSTAGRAM_GET_USER_INFO --account daricheh -d '{}' 2>/dev/null | J "d['data']['username']")
[ "$U" = "daricheh.story" ] || [ "$U" = "darycheh_" ] || { echo "WRONG_ACCOUNT '$U'"; exit 3; }
KIDS=()
for f in $(ls $D/slide*.jpg | sort -V); do
  C=$(composio execute INSTAGRAM_POST_IG_USER_MEDIA --account daricheh -d "{\"ig_user_id\":\"$IG\",\"image_file\":\"$PWD/$f\",\"is_carousel_item\":true}" 2>/dev/null | J "d['data']['id']")
  [ -n "$C" ] || { echo "CHILD_FAILED $f"; exit 5; }; KIDS+=("$C")
done
CH=$(printf '"%s",' "${KIDS[@]}"); CH="[${CH%,}]"
CAP=$(python3 -c "import json;print(json.dumps(open('$D/caption.txt').read().strip(),ensure_ascii=False))")
P=$(composio execute INSTAGRAM_POST_IG_USER_MEDIA --account daricheh -d "{\"ig_user_id\":\"$IG\",\"media_type\":\"CAROUSEL\",\"children\":$CH,\"caption\":$CAP}" 2>/dev/null | J "d['data']['id']")
[ -n "$P" ] || { echo "PARENT_FAILED"; exit 5; }
for i in $(seq 1 36); do
  S=$(composio execute INSTAGRAM_GET_POST_STATUS --account daricheh -d "{\"creation_id\":\"$P\"}" 2>/dev/null | J "d['data'].get('status_code') or d['data'].get('status')")
  [ "$S" = "FINISHED" ] && break; [ "$S" = "ERROR" ] && { echo "IG_PROCESSING_ERROR"; exit 5; }; sleep 5
done
[ "${DRY:-0}" = "1" ] && { echo "DRY_OK $(basename $D) parent=$P children=${#KIDS[@]} status=$S (not published)"; exit 0; }
M=$(composio execute INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH --account daricheh -d "{\"ig_user_id\":\"$IG\",\"creation_id\":\"$P\"}" 2>/dev/null | J "d['data']['id']")
[ -n "$M" ] || { echo "PUBLISH_FAILED (status $S)"; exit 5; }
[ -f videos/carousels/log.md ] || printf '| زمان (تهران) | کاروسل | media |\n|---|---|---|\n' > videos/carousels/log.md
echo "| $(TZ=Asia/Tehran date '+%Y-%m-%d %H:%M') | $(basename $D) | $M |" >> videos/carousels/log.md
git add videos/carousels/log.md >/dev/null 2>&1 && git commit -q -m "Daricheh carousel: $(basename $D)" >/dev/null 2>&1; git push -q origin HEAD >/dev/null 2>&1
echo "POSTED $(basename $D) media=$M"
