# Cut every shot into a silent 30fps clip in public/v06/clips/sNN.mp4.
# modes: v = vertical source scaled to 1080x1920 · vz = 16:9 source, 9:16 window (top 82% only: burned subtitles) ·
# band = wide source kept wide (1080 wide, shown as a band) · wrc = 4:3 rally TV (wrc.com bug cropped) · photo/map/head/doc = no clip
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
END = float(json.load(open("src/v06/vo.json"))["dur"]) + 0.3
SRC = {"c1r": "out/v06/src/c1r.mp4", "c2": "out/v06/src/c2.mp4", "c3": "out/v06/src/c3.mp4",
       "teh_sw": "out/v06/raw/teh_southwest.webm", "teh_valiasr": "out/v06/raw/teh_valiasr.mkv",
       "wrc": "out/v06/raw/wrc_finland02_d3.mp4", "ad_meta": "out/v06/raw/ad_metamorphose.mp4"}
S = json.load(open("videos/06/shots.json")); OUT = "public/v06/clips"; os.makedirs(OUT, exist_ok=True)
json.dump(S, open("src/v06/shots.json", "w"))
only = set(sys.argv[1:])
def job(i):
    sid, a, src, ss, fx, mode = S[i][:6]; sp = S[i][6] if len(S[i]) > 6 else 1
    if (only and sid not in only) or src not in SRC: return
    b = S[i + 1][1] if i + 1 < len(S) else END
    dur = b - a + 0.4
    if mode == "v": vf = "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5"
    elif mode == "vz": vf = f"crop=ih*0.82*9/16:ih*0.82:(iw-ih*0.82*9/16)*{fx}:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5"
    elif mode == "band": vf = "scale=1080:-2:flags=lanczos,unsharp=5:5:0.6"
    elif mode == "wrc": vf = "crop=596:398:22:62,scale=1080:720:flags=lanczos,unsharp=5:5:0.7"
    if sp != 1: vf = f"setpts=PTS/{sp}," + vf
    vf += ",fps=30,format=yuv420p"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", SRC[src], "-t", f"{dur:.2f}", "-vf", vf, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-g", "15", f"{OUT}/{sid}.mp4"], check=True)
    print(sid, mode, f"{dur:.2f}s", flush=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(job, range(len(S))))
