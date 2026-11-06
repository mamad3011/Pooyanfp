# Black Garage «ادیت حسی» test: 16 s, cuts on the beat of Hard Mode (100 bpm, drop at edit 4.8 s), red/black grade, one line of our own text.
import subprocess, os
from PIL import Image, ImageDraw, ImageFont
R = "/home/user/Pooyanfp/"; O = R + "out/vibe1/"; C = R + "public/v08/clips/"; I = R + "public/v08/img/"
SEG = [("s09",0.0,1.2,1.0),("c4",19.7,1.2,1.0),("c3",4.6,1.2,1.0),("c4",3.1,0.6,1.0),("c4",4.6,0.6,1.0),
       ("s35",0.3,1.2,1.0),("s26",0.2,1.2,1.0),("s07",0.3,1.2,1.0),("s13",0.6,1.2,1.0),("c3",7.6,1.2,0.6),("pfor",0,1.2,1.0),("pgar",0,4.0,1.0)]
GRADE = "eq=contrast=1.28:saturation=0.72:brightness=-0.04,colorbalance=rs=0.10:gs=-0.05:bs=-0.05:rm=0.04,vignette=PI/4.2,noise=alls=7:allf=t"
parts = []
for i, (src, a, d, spd) in enumerate(SEG):
    out = O + f"p{i:02d}.mp4"
    if src in ("c3", "c4"):
        F = R + "uploads/v08/footage/clip%s.mp4" % src[1]
        vf = f"setpts={1/spd}*PTS,transpose=2,scale=-2:1100:flags=lanczos,crop=1080:1100,pad=1080:1920:0:410:black,unsharp=5:5:0.5,{GRADE}"
        if i == 1: vf += ",split[q][r];[r]crop=495:180:585:1088,boxblur=22:3[b];[q][b]overlay=585:1088"
        cmd = ["ffmpeg","-loglevel","error","-y","-ss",str(a),"-i",F,"-t",str(d*spd+0.05),"-vf",vf+f",trim=0:{d}","-r","30","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",out]
    elif src in ("pgar", "pfor"):
        z = "zoompan=z='1+0.0016*on':d=%d:s=1080x1920:fps=30" % int(d * 30)
        vf = f"scale=2160:-2,crop=min(iw\\,ih*9/16):ih,scale=1080:1920,{z},{GRADE}"
        cmd = ["ffmpeg","-loglevel","error","-y","-loop","1","-i",I+src+".jpg","-t",str(d),"-vf",vf,"-r","30","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",out]
    else:
        vf = f"setpts={1/spd}*PTS,scale=1080:1920,{GRADE}"
        cmd = ["ffmpeg","-loglevel","error","-y","-ss",str(a),"-i",C+src+".mp4","-t",str(d*spd+0.05),"-vf",vf+f",trim=0:{d}","-r","30","-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",out]
    subprocess.run(cmd, check=True); parts.append(out)
open(O+"list.txt","w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",O+"list.txt","-c","copy",O+"cut.mp4"],check=True)
# text overlays
W,H=1080,1920
FA=lambda s: ImageFont.truetype(R+"public/fonts/Vazirmatn-Black.ttf",s)
LAT=ImageFont.truetype(R+"public/v04/fonts/InterDisplay-ExtraBoldItalic.otf",34)
CREAM,RED=(244,241,234),(227,38,44)
def card(name, lines, y0, shade=True):
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    if shade:
        for y in range(H):
            a=int(max(0,min(1,(abs(y-y0)-260)/-260+1))*0)  # no band
    y=y0
    for txt,size,col in lines:
        d.text((W//2,y+8),txt,font=FA(size),fill=(0,0,0,170),anchor="mm",direction="rtl")
        d.text((W//2,y),txt,font=FA(size),fill=col,anchor="mm",direction="rtl"); y+=int(size*1.35)
    im.save(O+name)
card("t1.png",[("بعضی ماشین‌ها رو",88,CREAM)],1300)
card("t2.png",[("با سرعتشون یادت می‌مونه…",80,CREAM)],1300)
card("t3.png",[("زانتیا رو…",120,CREAM)],1180)
card("t4.png",[("",120,CREAM),("با نفس‌هاش.",150,CREAM)],1180)
im=Image.open(O+"t4.png"); ImageDraw.Draw(im).rectangle((W//2-190,1470,W//2+190,1482),fill=RED); im.save(O+"t4.png")
im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); lg=Image.open(R+"public/v08/bg-logo.png").convert("RGBA").resize((120,120))
m=Image.new("L",(120,120),0); ImageDraw.Draw(m).ellipse((0,0,119,119),fill=255); im.paste(lg,(W//2-60,1560),m)
d.text((W//2,1720),"BLACK GARAGE",font=LAT,fill=(244,241,234,200),anchor="mm"); im.save(O+"t5.png")
ov = [("t1.png",0.3,2.35),("t2.png",2.45,4.75),("t3.png",12.15,16.0),("t4.png",13.0,16.0),("t5.png",14.3,16.0)]
inp=["-i",O+"cut.mp4"]; fl=[]; last="[0:v]"
for k,(f,a,b) in enumerate(ov):
    inp+=["-loop","1","-t","16","-i",O+f]
    fl.append(f"[{k+1}:v]format=rgba,fade=t=in:st={a}:d=0.18:alpha=1,fade=t=out:st={b-0.2}:d=0.2:alpha=1[o{k}]")
    fl.append(f"{last}[o{k}]overlay=0:0:enable='between(t,{a},{b})'[v{k}]"); last=f"[v{k}]"
# white flash on the drop
fl.append(f"{last}drawbox=0:0:iw:ih:color=white@0.85:t=fill:enable='between(t,4.8,4.9)',drawbox=0:0:iw:ih:color=white@0.4:t=fill:enable='between(t,4.9,5.0)'[vf]")
M=R+"public/audio/music/hiphop/hard-mode.mp3"; S=R+"public/audio/sfx/"
inp+=["-ss","4.789","-t","16","-i",M,"-i",S+"impact/cinematic-heavy.wav","-i",S+"whoosh/soft-medium.wav","-i",S+"impact/soft-thump.wav","-i",S+"transition/power-up.wav"]
n=len(ov)+1
fl.append(f"[{n}:a]afade=t=out:st=14.6:d=1.4,volume=-1dB[m]")
fl.append(f"[{n+1}:a]adelay=4800|4800,volume=-6dB[a1];[{n+2}:a]adelay=4450|4450,volume=-10dB[a2];[{n+3}:a]adelay=12100|12100,volume=-8dB[a3];[{n+4}:a]adelay=2350|2350,volume=-12dB[a4]")
fl.append("[m][a1][a2][a3][a4]amix=inputs=5:normalize=0:duration=first,loudnorm=I=-14:TP=-1[au]")
subprocess.run(["ffmpeg","-loglevel","error","-y"]+inp+["-filter_complex",";".join(fl),"-map","[vf]","-map","[au]","-t","16","-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","-movflags","+faststart","-c:a","aac","-b:a","192k",O+"vibe1.mp4"],check=True)
print("ok")
