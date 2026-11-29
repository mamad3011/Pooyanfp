# usage: comp7_run.py wall.jpg out start_frame end_frame base|fg     (parallel-friendly segment of the composite)
import sys,subprocess,numpy as np,cv2
SP="tools/speaker"
args=list(sys.argv); sys.argv=["x","still"]
exec(open(SP+"/comp6.py").read().split('if __name__=="__main__"')[0])
wall,out,f0,f1,mode=args[1],args[2],int(args[3]),int(args[4]),args[5]
im=cv2.imread(wall); h,w=im.shape[:2]; s=W/w*1.24
big=cv2.resize(im,(int(w*s),int(h*s)),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
big=cv2.GaussianBlur(big,(0,0),5.0)*0.95; BW=big.shape[1]
WIN=[(0.0,3.0),(11.8,14.8),(27.7,28.8),(71.0,73.7)]
ss=f"{f0/30:.4f}"; N=f1-f0
V=subprocess.Popen(["ffmpeg","-v","error","-ss",ss,"-i","out/afshin/afshin.mov","-frames:v",str(N),"-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
A=subprocess.Popen(["ffmpeg","-v","error","-ss",ss,"-i","public/v97/alpha_full.mp4","-frames:v",str(N),"-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
if mode=="fg": enc=["-pix_fmt","bgra","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libvpx-vp9","-pix_fmt","yuva420p","-b:v","0","-crf","22","-deadline","good","-cpu-used","5","-row-mt","1","-auto-alt-ref","0",out]
else: enc=["-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-preset","medium","-crf","12","-pix_fmt","yuv420p",out]
wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo",*enc],stdin=subprocess.PIPE)
topm2=np.clip((H*0.50-yy)/(H*0.07),0,1)
for n in range(f0,f1):
    v=V.stdout.read(W*H*3); a=A.stdout.read(W*H)
    if len(v)<W*H*3 or len(a)<W*H: break
    t=n/30
    if mode=="fg" and not any(s0<=t<=s1 for s0,s1 in WIN):
        wr.stdin.write(np.zeros((H,W,4),np.uint8).tobytes()); continue
    u=t/78.4; x0=(BW-W)/2+18*np.sin(u*np.pi); y0=360+40*u
    room=cv2.warpAffine(big,np.float32([[1,0,-x0],[0,1,-y0]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    img=np.frombuffer(v,np.uint8).reshape(H,W,3); al=np.frombuffer(a,np.uint8).reshape(H,W).astype(np.float32)/255
    o,af=comp(img,al,(room*255).astype(np.uint8),n)
    if mode=="fg": wr.stdin.write(np.dstack([(o*255).astype(np.uint8),(np.clip(af*topm2,0,1)*255).astype(np.uint8)]).tobytes())
    else: wr.stdin.write((o*255).astype(np.uint8).tobytes())
wr.stdin.close(); wr.wait(); print("done",f0,f1)
