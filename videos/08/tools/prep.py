# Cut every shot of V08 into public/v08/clips/<id>.mp4 (1080x1920, 30 fps, no audio). Photos go to public/v08/img.
import subprocess, sys, os, json, shutil
sys.path.insert(0, os.path.dirname(__file__)); from shots import SHOTS, DUR
R = "/home/user/Pooyanfp/"; A = R + "out/v08/arch/"; F = R + "uploads/v08/footage/"
SRC = {"km": A + "km77-1080.webm", "km4": A + "km77.mp4", "acl": A + "aclass.mp4", "elk": A + "elk-ad.mp4", "sys": A + "activa-system.webm",
       "ad96": A + "ad1996.mp4", "ad2": A + "ad2.mp4", "fr": A + "activa-fr.mp4",
       "c1": F + "clip1.mp4", "c2": F + "clip2.mp4", "c3": F + "clip3.mp4", "c4": F + "clip4.mp4"}
ROT = {"c3": "transpose=2,", "c4": "transpose=2,", "elk": "crop=314:178:4:32,", "fr": "crop=680:392:85:30,"}
# plate blur boxes in output pixels (x, y, w, h) – static per shot
BLUR = json.load(open(R + "videos/08/tools/blur.json")) if os.path.exists(R + "videos/08/tools/blur.json") else {}
os.makedirs(R + "public/v08/clips", exist_ok=True); os.makedirs(R + "public/v08/img", exist_ok=True)
for k, f in {"pgar": "photo-garage.jpg", "pfor": "photo-forest.jpg", "ptwo": "photo-two.jpg"}.items():
    shutil.copy(F + f, R + f"public/v08/img/{k}.jpg")
only = set(sys.argv[1:])
for i, (sid, t0, src, sin, mode, note) in enumerate(SHOTS):
    if src not in SRC or (only and sid not in only): continue
    t1 = SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR
    d = t1 - t0 + 0.25
    rot = ROT.get(src, "")
    if mode == "fill":
        vf = f"[0]{rot}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6[v]"
    elif mode.startswith("crop"):
        fx = float(mode.split(":")[1])
        vf = f"[0]{rot}crop=ih*9/16:ih:(iw-ih*9/16)*{fx}:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.4[v]"
    else:  # band
        vf = (f"[0]{rot}split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:3,eq=brightness=-0.18:saturation=0.8[bg];"
              f"[b]scale=1240:-2:flags=lanczos,crop=1080:ih,unsharp=5:5:0.5[fg];[bg][fg]overlay=0:(H-h)/2[v]")
    for j, b in enumerate(BLUR.get(sid, [])):
        x, y, w, h = b[:4]; en = f":enable='between(t,{b[4]},{b[5]})'" if len(b) > 4 else ""
        vf = vf[:-3] + f"[p{j}];[p{j}]split[q{j}][r{j}];[r{j}]crop={w}:{h}:{x}:{y},boxblur={min(22, min(w, h)//4 - 1)}:3[s{j}];[q{j}][s{j}]overlay={x}:{y}{en}[v]"
    out = R + f"public/v08/clips/{sid}.mp4"
    cmd = ["ffmpeg", "-loglevel", "error", "-y", "-ss", str(sin), "-t", f"{d:.3f}", "-i", SRC[src], "-filter_complex", vf, "-map", "[v]",
           "-r", "30", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(sid, "ok" if r.returncode == 0 else r.stderr[-300:], f"{d:.2f}s", note)
