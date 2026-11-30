# usage: rvm.py model in.mov out_alpha.mp4 start dur
import sys,subprocess,numpy as np,onnxruntime as ort,time
model,src,out,ss,dur=sys.argv[1:6]
W,H=1080,1920
s=ort.InferenceSession(model,providers=["CPUExecutionProvider"])
rec=[np.zeros([1,1,1,1],np.float32)]*4
ds=np.array([0.25],np.float32)
rd=subprocess.Popen(["ffmpeg","-v","error","-ss",ss,"-t",dur,"-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","gray","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","12","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
n=0;t=time.time()
while True:
    b=rd.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    x=np.frombuffer(b,np.uint8).reshape(1,H,W,3).transpose(0,3,1,2).astype(np.float32)/255
    fgr,pha,*rec=s.run(None,{"src":x,"r1i":rec[0],"r2i":rec[1],"r3i":rec[2],"r4i":rec[3],"downsample_ratio":ds})
    wr.stdin.write((pha[0,0]*255).clip(0,255).astype(np.uint8).tobytes()); n+=1
wr.stdin.close(); wr.wait(); print(n,"frames",round(n/(time.time()-t),2),"fps")
