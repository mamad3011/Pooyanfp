# V10 archival video shots → public/v10/clips/<id>.mp4 (1080x1920). B&W newsreels: gentle denoise, contrast, warm-neutral tint, grain kept.
import subprocess, os
R="/home/user/Pooyanfp/"; S=R+"out/v10/src/"
SRC={"U":S+"univ1959.mp4","N108":S+"nr108.webm","N121":S+"nr121.webm"}
# id: (src, in, dur, mode)  mode crop:fx = 9:16 crop at x-focus; band = full width over blurred fill
SHOTS={
 "palace":("U",1.6,2.2,"crop:0.5"),
 "portrait":("N121",56.2,2.6,"crop:0.42"),
 "rolls":("N108",86.9,2.9,"band"),
 "garden":("N121",24.2,4.0,"crop:0.5"),
 "rolls2":("N108",87.4,1.4,"band"),
 "hall":("N121",84.2,3.4,"band"),
 "crown":("U",33.3,3.0,"crop:0.5"),
}
TONE="hqdn3d=2:2:4:4,eq=contrast=1.12:brightness=-0.02:saturation=0,colorbalance=rs=0.04:gs=0.02:bs=-0.04"
for sid,(k,a,d,mode) in SHOTS.items():
    if mode.startswith("crop"):
        fx=float(mode.split(":")[1]); vf=f"[0]crop=ih*9/16:ih:(iw-ih*9/16)*{fx}:0,scale=1080:1920:flags=lanczos,{TONE},unsharp=5:5:0.4[v]"
    else:
        vf=(f"[0]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:3,eq=brightness=-0.2:saturation=0[bg];"
            f"[b]scale=1180:-2:flags=lanczos,crop=1080:ih,{TONE}[fg];[bg][fg]overlay=0:(H-h)/2[v]")
    r=subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",str(a),"-t",str(d),"-i",SRC[k],"-filter_complex",vf,"-map","[v]","-r","30","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",R+f"public/v10/clips/{sid}.mp4"],capture_output=True,text=True)
    print(sid,"ok" if r.returncode==0 else r.stderr[-300:])
