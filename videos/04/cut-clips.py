# Cut every shot from the official BMW press clips into a vertical 1080x1920 30fps silent clip (public/v04/clips/sNN.mp4).
# shots.json rows: [id, timeline start (s), source name, source start (s), horizontal focus 0..1]. END = video length.
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
END = 83.0; RAW = "out/raw04/bmw"; OUT = "public/v04/clips"
S = json.load(open("videos/04/shots.json"))
json.dump(S, open("src/v04/shots.json", "w"))  # the composition reads the same cut list
only = set(sys.argv[1:])
def job(i):
    sid, a, src, ss, fx = S[i][:5]; mode = S[i][5] if len(S[i]) > 5 else ""
    if only and sid not in only: return
    b = S[i + 1][1] if i + 1 < len(S) else END
    dur = b - a + 0.4
    if mode == "band":   # letterboxed 2.4:1 film (1280x532 picture at y=94): 4:3 window, shown as a band in the frame
        vf = f"crop=709:532:(1280-709)*{fx}:94,scale=1080:810:flags=lanczos,unsharp=5:5:0.5,fps=30,format=yuv420p"
    elif mode == "cb":   # legal text along the bottom: drop the bottom 14% first
        vf = f"crop=ih*0.86*9/16:ih*0.86:(iw-ih*0.86*9/16)*{fx}:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30,format=yuv420p"
    else:
        vf = f"crop=ih*9/16:ih:(iw-ih*9/16)*{fx}:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30,format=yuv420p"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", f"{RAW}/{src}.mp4", "-t", f"{dur:.2f}", "-vf", vf, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-g", "15", f"{OUT}/{sid}.mp4"], check=True)
    print(sid, f"{dur:.2f}s", flush=True)
os.makedirs(OUT, exist_ok=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(job, range(len(S))))
