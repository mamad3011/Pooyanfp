# natural room (like the raw take): no backdrop replacement. Whole frame graded:
# smooth green mute on the sweater (inside the person only), skin retouch, warm cinematic grade,
# highlight roll-off for the window and ceiling light, gentle vignette. FG = same pixels + matte (behind-head moments only).
import sys,subprocess,numpy as np,cv2
sys.path.insert(0,"tools/speaker")
from retouch import retouch, detail_boost
W,H=1080,1920
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
vig=np.clip(1-0.18*(((xx-W/2)/(W*0.85))**2+((yy-H*0.38)/(H*0.8))**2),0,1)[...,None]
topm=np.clip((H*0.50-yy)/(H*0.07),0,1)
WIN=[(0.0,3.0),(11.8,14.8),(27.7,28.8),(71.0,73.7)]
lut=np.arange(256,dtype=np.float32)/255
lut=np.where(lut>0.72,0.72+(lut-0.72)*0.62,lut)            # highlight roll-off (window / tube light)
lut=np.clip((lut-0.5)*1.06+0.5,0,1); lut=(lut*255).astype(np.uint8)
def frame(img,a):
    person=cv2.GaussianBlur((a>0.3).astype(np.float32),(0,0),6)
    hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV).astype(np.float32)
    hd=np.abs(hsv[...,0]-64)/30; gm=np.clip(1.4-hd,0,1)*np.clip((hsv[...,1]-35)/50,0,1)
    gm=cv2.GaussianBlur(gm,(0,0),3.0)*person
    hsv[...,1]*=1-0.86*gm; hsv[...,2]*=1-0.52*gm
    hsv[...,1]*=0.93                                           # calmer overall saturation
    p=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
    p=retouch(p,a)
    p=cv2.LUT(p,lut).astype(np.float32)/255
    # natural backlight: per-pixel highlight shoulder (no local filters → no halos)
    mx=p.max(axis=2,keepdims=True)
    k=np.clip((mx-0.66)/0.34,0,1)
    p=p*(1-0.16*k*k)
    p=p*np.array([0.955,0.99,1.04],np.float32)                   # warm, matches the clip grade
    return np.clip(p*vig,0,1)
src,alp,out,FG=sys.argv[1],sys.argv[2],sys.argv[3],len(sys.argv)>4
V=subprocess.Popen(["ffmpeg","-v","error","-i",src,"-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
A=subprocess.Popen(["ffmpeg","-v","error","-i",alp,"-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
enc=["-c:v","libvpx-vp9","-pix_fmt","yuva420p","-b:v","0","-crf","22","-deadline","good","-cpu-used","5","-row-mt","1","-auto-alt-ref","0"] if FG else ["-c:v","libx264","-preset","medium","-crf","12","-pix_fmt","yuv420p"]
wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgra" if FG else "bgr24","-s",f"{W}x{H}","-r","30","-i","-",*enc,out],stdin=subprocess.PIPE)
n=0
while True:
    v=V.stdout.read(W*H*3); a=A.stdout.read(W*H)
    if len(v)<W*H*3 or len(a)<W*H: break
    if FG and not any(s<=n/30<=e for s,e in WIN):
        wr.stdin.write(np.zeros((H,W,4),np.uint8).tobytes()); n+=1; continue
    img=np.frombuffer(v,np.uint8).reshape(H,W,3); al=np.frombuffer(a,np.uint8).reshape(H,W).astype(np.float32)/255
    p=frame(img,al)
    if FG:
        af=np.clip((cv2.GaussianBlur(cv2.erode(al,np.ones((3,3),np.uint8)),(0,0),1.1)-0.06)/0.9,0,1)*topm
        wr.stdin.write(np.dstack([(p*255).astype(np.uint8),(af*255).astype(np.uint8)]).tobytes())
    else: wr.stdin.write((p*255).astype(np.uint8).tobytes())
    n+=1
wr.stdin.close(); wr.wait(); print(n,"frames")
