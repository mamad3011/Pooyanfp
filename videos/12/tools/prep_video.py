# V12 archive clips → public/v12/clips/<id>.mp4 (1080x1920). 1900-era film: denoise, contrast, warm sepia-neutral, grain kept.
# mode tall:cx = 3:4 window (centre cx of source width) filling most of the frame, feathered into a blurred fill.
import subprocess, os, sys
R="/home/user/Pooyanfp/"; S=R+"out/v12/src/"
SRC={"RO":S+"runover.mp4","RA":S+"race.mpg","MK":S+"market.mp4","PA":S+"paris.mp4","TE":S+"tehran.webm"}
SHOTS={
 "rush":("RO",36.9,1.5,"tall:0.50"),     # car rushing at the camera (hook punch)
 "race1":("RA",11.8,2.2,"tall:0.42"),    # horse & wagon passes the stalled car (hook payoff)
 "market1":("MK",474.6,3.0,"tall:0.50"), # cars stuck among horse carriages, 1906
 "carriage":("RO",14.3,3.2,"tall:0.62"), # horse carriage on a country road
 "parisAve":("PA",40.2,3.6,"tall:0.42"), # Paris 1900 avenue, carriages
 "parisCarr":("PA",32.0,3.0,"tall:0.40"),# carriage close-up, Paris 1900
 "carAlone":("RO",33.0,3.4,"tall:0.52"), # horseless carriage moving by itself
 "market2":("MK",475.4,3.6,"tall:0.46"), # behind the carriages
 "race2":("RA",11.6,5.0,"tall:0.42"),    # value 3: horse beats the car (played slow)
}
if os.path.exists(S+"tehran.webm"):
    SHOTS["tehran1"]=("TE",458.0,4.0,"color:0.50"); SHOTS["tehran2"]=("TE",218.0,7.5,"color:0.55")
TONE="hqdn3d=2:2:4:4,eq=contrast=1.14:brightness=-0.01:saturation=0,colorbalance=rs=0.06:gs=0.03:bs=-0.05:rm=0.03:bm=-0.03,noise=alls=7:allf=t"
only=sys.argv[1:]
for sid,(k,a,d,mode) in SHOTS.items():
    if only and sid not in only: continue
    cx=float(mode.split(":")[1])
    if mode.startswith("color"):  # modern footage: full-bleed 9:16 crop, keep colour
        vf=f"[0]crop=ih*9/16:ih:iw*{cx}-ih*9/32:0,scale=1080:1920:flags=lanczos,eq=contrast=1.06:saturation=1.08,unsharp=5:5:0.3[v]"
        ins=["-i",SRC[k]]
    else:
        vf=(f"[0]split[a][b];[a]crop=ih*3/4:ih:iw*{cx}-ih*3/8:0,scale=1080:1920,boxblur=40:3,eq=brightness=-0.25:saturation=0[bg];"
            f"[b]crop=ih*3/4:ih:iw*{cx}-ih*3/8:0,scale=1080:1440:flags=lanczos,{TONE},unsharp=5:5:0.5,format=yuva420p[fg0];[1]format=gray,scale=1080:1440[m];[fg0][m]alphamerge[fg];[bg][fg]overlay=0:240[v]")
        ins=["-i",SRC[k],"-i",R+"out/v12/tallmask.png"]
    r=subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",str(a),"-t",str(d)]+ins+["-filter_complex",vf,"-map","[v]","-r","30","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",R+f"public/v12/clips/{sid}.mp4"],capture_output=True,text=True)
    print(sid,"ok" if r.returncode==0 else r.stderr[-300:])
