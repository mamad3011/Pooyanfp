# Black Garage vibe edit v2 (16 s): only high-quality sources — km77 1080p archive + Wikimedia Commons hi-res photos (detail crops,
# plates replaced with a «BLACK GARAGE» plate). Beat cuts on Hard Mode (100 bpm, drop at 4.8 s). Same text and end card as v1.
import subprocess
from PIL import Image, ImageDraw, ImageFont
R = "/home/user/Pooyanfp/"; O = R + "out/vibe2/"; KM = R + "out/v08/arch/km77-1080.webm"; HQ = O + "hq/"
SEG = [  # (kind, source/time, duration, crop) ; ph crop = (x0, y0, width) in source px, 9:16
 ("ph","h05",1.2,(1300,300,1300)), ("km",152.6,1.2,0.55), ("km",170.6,1.2,0.62), ("ph","h02",0.6,(900,800,1100)), ("ph","h03p",0.6,(2150,900,1300)),
 ("km",37.5,1.2,0.50), ("km",330.0,1.2,0.50), ("km",437.0,1.2,0.40), ("ph","h01",1.2,(1650,900,950)), ("km",145.5,1.2,0.50), ("ph","h07",1.2,(500,700,1500)),
 ("ph","h00p",4.0,(2250,650,1500)),
]
GRADE = "eq=contrast=1.22:saturation=0.78:brightness=-0.05:gamma=0.95,colorbalance=rs=0.09:gs=-0.04:bs=-0.05:rm=0.03,vignette=PI/4.3,noise=alls=6:allf=t"
parts = []
for i, (k, s, d, c) in enumerate(SEG):
    out = O + f"p/p{i:02d}.mp4"; n = int(round(d * 30))
    if k == "km":
        vf = f"crop=ih*9/16:ih:(iw-ih*9/16)*{c}:0,scale=1080:1920:flags=lanczos,{GRADE}"
        cmd = ["ffmpeg","-loglevel","error","-y","-ss",str(s),"-i",KM,"-t",f"{d:.3f}","-vf",vf,"-r","30","-an","-c:v","libx264","-crf","16","-pix_fmt","yuv420p",out]
    else:
        x, y, w = c; h = int(w * 16 / 9)
        im = Image.open(HQ + s + ".jpg").convert("RGB"); h = min(h, im.height - y)
        im.crop((x, y, x + int(h * 9 / 16), y + h)).resize((2160, 3840), Image.LANCZOS).save(O + f"p/c{i:02d}.jpg", quality=95)
        z = f"zoompan=z='1+0.10*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps=30"
        cmd = ["ffmpeg","-loglevel","error","-y","-i",O + f"p/c{i:02d}.jpg","-vf",f"{z},{GRADE}","-frames:v",str(n),"-an","-c:v","libx264","-crf","16","-pix_fmt","yuv420p",out]
    subprocess.run(cmd, check=True); parts.append(out)
open(O + "list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",O+"list.txt","-c","copy",O+"cut.mp4"], check=True)
V1 = R + "out/vibe1/"
V2 = R + "out/vibe2/"
ov = [("t1.png",0.3,2.35),("t2.png",2.45,4.75),("t3.png",12.15,16.0),("t4.png",13.0,16.0),("t5.png",14.3,16.0)]
inp = ["-i", O + "cut.mp4"]; fl = []; last = "[0:v]"
for j, (f, a, b) in enumerate(ov):
    inp += ["-loop","1","-t","16","-i",(V2 if f in ("t3.png","t4.png") else V1) + f]
    fl.append(f"[{j+1}:v]format=rgba,fade=t=in:st={a}:d=0.18:alpha=1,fade=t=out:st={b-0.2}:d=0.2:alpha=1[o{j}]")
    fl.append(f"{last}[o{j}]overlay=0:0:enable='between(t,{a},{b})'[v{j}]"); last = f"[v{j}]"
fl.append(f"{last}drawbox=0:0:iw:ih:color=white@0.85:t=fill:enable='between(t,4.8,4.9)',drawbox=0:0:iw:ih:color=white@0.4:t=fill:enable='between(t,4.9,5.0)'[vf]")
M = R + "public/audio/music/hiphop/hard-mode.mp3"; S = R + "public/audio/sfx/"
inp += ["-ss","4.789","-t","16","-i",M,"-i",S+"impact/cinematic-heavy.wav","-i",S+"whoosh/soft-medium.wav","-i",S+"impact/soft-thump.wav","-i",S+"transition/power-up.wav"]
n = len(ov) + 1
fl.append(f"[{n}:a]afade=t=out:st=14.6:d=1.4,volume=-1dB[m]")
fl.append(f"[{n+1}:a]adelay=4800|4800,volume=-6dB[a1];[{n+2}:a]adelay=4450|4450,volume=-10dB[a2];[{n+3}:a]adelay=12100|12100,volume=-8dB[a3];[{n+4}:a]adelay=2350|2350,volume=-12dB[a4]")
fl.append("[m][a1][a2][a3][a4]amix=inputs=5:normalize=0:duration=first,loudnorm=I=-14:TP=-1[au]")
subprocess.run(["ffmpeg","-loglevel","error","-y"]+inp+["-filter_complex",";".join(fl),"-map","[vf]","-map","[au]","-t","16","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-movflags","+faststart","-c:a","aac","-b:a","192k",O+"vibe2.mp4"], check=True)
print("ok")
