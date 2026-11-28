#!/bin/bash
# Daricheh (@daricheh.story) scheduled story: picks the next unposted clip from videos/stories/bank.json,
# cuts it, posts it as an Instagram STORY through Composio (account alias "daricheh"), logs it, pushes the log.
# Exit: 0 posted · 2 Composio not logged in · 3 wrong account · 4 bank empty · 5 Instagram error.
# Owner's standing instruction (2026-11-23): stories at 09, 14, 19, 21, 24 Tehran time.
set -u
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:$HOME/.composio:$PATH"
IG=28714386054905690
J() { python3 -c "import json,sys;d=json.load(sys.stdin);print(eval(sys.argv[1]))" "$1" 2>/dev/null; }
[ -x "$(command -v composio)" ] || bash scripts/composio-setup.sh >/dev/null 2>&1
if ! composio whoami 2>/dev/null | grep -q '"email"'; then
  echo "LOGIN_NEEDED $(composio login --no-wait --no-skill-install 2>&1 | grep -o 'https://dashboard[^ ]*' | head -1)"; exit 2; fi
U=$(composio execute INSTAGRAM_GET_USER_INFO --account daricheh -d '{}' 2>/dev/null | J "d['data']['username']")
[ "$U" = "daricheh.story" ] || [ "$U" = "darycheh_" ] || { echo "WRONG_ACCOUNT '$U'"; exit 3; }
# اسلات ۲۱ تهران: استوری تعاملی دستی (استیکر واقعی؛ API استیکر ندارد) — قفل صاحب پیج 2026-11-24
H=$(TZ=Asia/Tehran date +%H)
if [ "$H" = "20" ] || [ "$H" = "21" ]; then
  python3 - <<'PY'
import json,re
items=json.load(open('videos/stories/interactive.json'))['items']
done=set(re.findall(r'\| ([a-z0-9-]+) \|', open('videos/stories/log.md').read()))
todo=[x for x in items if x['id'] not in done]
if not todo: print("INTERACTIVE_EMPTY"); raise SystemExit
x=todo[0]
print("INTERACTIVE", x['id'], x['file'], x['sticker'], "|", x['text'], "|", " / ".join(x['options']), "| left", len(todo)-1)
PY
  ID=$(python3 -c "
import json,re
items=json.load(open('videos/stories/interactive.json'))['items']
done=set(re.findall(r'\| ([a-z0-9-]+) \|', open('videos/stories/log.md').read()))
t=[x for x in items if x['id'] not in done]; print(t[0]['id'] if t else '')")
  [ -n "$ID" ] && echo "| $(TZ=Asia/Tehran date '+%Y-%m-%d %H:%M') | $ID | manual-sticker |" >> videos/stories/log.md && git add videos/stories/log.md >/dev/null 2>&1 && git commit -q -m "Daricheh story: $ID (manual sticker slot)" >/dev/null 2>&1; git push -q origin HEAD >/dev/null 2>&1
  exit 0
fi
read -r ID SRC SS T LEFT < <(python3 - <<'PY'
import json,re
b=json.load(open('videos/stories/bank.json'))['items']; done=set(re.findall(r'\| ([a-z0-9-]+) \|', open('videos/stories/log.md').read()))
todo=[x for x in b if x['id'] not in done]
x=todo[0] if todo else None
print(*( [x['id'], x.get('file') or x['src'], x.get('ss',0), x.get('t',0), len(todo)-1] if x else ['NONE','-',0,0,0]))
PY
)
[ "$ID" = "NONE" ] && { echo "BANK_EMPTY"; exit 4; }
mkdir -p out; OUT="$PWD/out/story-$ID.mp4"
if [ "$T" = "0" ]; then cp "$SRC" "$OUT" || { echo "CUT_FAILED"; exit 5; }; else
ffmpeg -v error -y -ss "$SS" -i "$SRC" -t "$T" -vf "scale=1080:1920,setsar=1" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -af "afade=t=in:d=0.15,afade=t=out:st=$(python3 -c "print(max(0,$T-0.4))"):d=0.4" -movflags +faststart "$OUT" || { echo "CUT_FAILED"; exit 5; }; fi
C=$(composio execute INSTAGRAM_POST_IG_USER_MEDIA --account daricheh -d "{\"ig_user_id\":\"$IG\",\"media_type\":\"STORIES\",\"video_file\":\"$OUT\"}" 2>/dev/null | J "d['data']['id']")
[ -n "$C" ] || { echo "CONTAINER_FAILED"; exit 5; }
for i in $(seq 1 36); do
  S=$(composio execute INSTAGRAM_GET_POST_STATUS --account daricheh -d "{\"creation_id\":\"$C\"}" 2>/dev/null | J "d['data'].get('status_code') or d['data'].get('status')")
  [ "$S" = "FINISHED" ] && break; [ "$S" = "ERROR" ] && { echo "IG_PROCESSING_ERROR"; exit 5; }; sleep 5
done
[ "${DRY:-0}" = "1" ] && { echo "DRY_OK $ID container=$C status=$S (not published)"; exit 0; }
M=$(composio execute INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH --account daricheh -d "{\"ig_user_id\":\"$IG\",\"creation_id\":\"$C\"}" 2>/dev/null | J "d['data']['id']")
[ -n "$M" ] || { echo "PUBLISH_FAILED (status $S)"; exit 5; }
echo "| $(TZ=Asia/Tehran date '+%Y-%m-%d %H:%M') | $ID | $M |" >> videos/stories/log.md
git add videos/stories/log.md >/dev/null 2>&1 && git commit -q -m "Daricheh story: $ID" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" >/dev/null 2>&1
git pull -q --no-edit origin main >/dev/null 2>&1; git push -q origin HEAD:main >/dev/null 2>&1
echo "POSTED $ID media=$M left=$LEFT"; [ "$LEFT" -lt 3 ] && echo "BANK_LOW"
exit 0
