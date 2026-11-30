# speaker (natural grade + retouch, from base5.frame) over the code-built trading room, lens-blurred
import sys,subprocess,numpy as np,cv2
sys.argv_saved=list(sys.argv); sys.argv=["x","a","b","c"]
exec(open("tools/speaker/base5.py").read().split("src,alp,out,FG")[0])
sys.argv=sys.argv_saved
k3=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
low=np.clip((yy/H-0.64)/0.06,0,1)*(xx<W*0.60)
def decon(p,a):
    out=p.copy(); acc=p*a[...,None]; wa=a.copy()
    for s in (3,7,15):
        est=cv2.GaussianBlur(acc,(0,0),s)/(cv2.GaussianBlur(wa,(0,0),s)[...,None]+1e-4)
        m=np.clip((0.97-a)/0.5,0,1)[...,None]; out=out*(1-m*0.5)+est*(m*0.5); acc=out*a[...,None]
    return out
def comp(img,a,room_small,fi=0):
    p=frame(img,a)                                   # graded person (whole frame)
    p=detail_boost(p,a)                              # crisp hair, ears, lashes, features
    if room_small.shape[0]!=H:
        room=cv2.resize(room_small,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
        room=cv2.GaussianBlur(room,(0,0),7)*0.92      # lens defocus (small code-built room)
    else: room=room_small.astype(np.float32)/255     # full-size photo, already blurred
    a=cv2.erode(a,k3); a=np.clip((cv2.GaussianBlur(a,(0,0),1.1)-0.06)/0.9,0,1)
    am=np.maximum(a,low); am=cv2.GaussianBlur(am,(0,0),0.8)
    p=decon(p,am)
    # match the room: exposure, cool fill in the shadows, warm lamp rim on the left, monitor-blue rim on the right
    p=p*0.94
    lumP=p.mean(axis=2,keepdims=True)
    p=p+np.clip((0.35-lumP)/0.35,0,1)*np.array([0.025,0.008,-0.005],np.float32)
    rim=np.clip(cv2.GaussianBlur(am,(0,0),5)-cv2.GaussianBlur(am,(0,0),16),0,1)[...,None]*2.2
    side=(1-xx/W)[...,None]
    headzone=np.clip((H*0.36-yy)/(H*0.10),0,1)[...,None]          # head + hair only, not the shoulders
    p=p+rim*headzone*(side*np.array([0.06,0.12,0.20],np.float32)+(1-side)*np.array([0.16,0.10,0.05],np.float32))*0.35
    inside=cv2.GaussianBlur(am,(0,0),4)
    wrap=np.clip((1-inside)*am*2.0,0,1)[...,None]*0.22
    p=p*(1-wrap)+cv2.GaussianBlur(room,(0,0),20)*wrap*1.3   # monitor glow on the edges
    g=np.random.default_rng(2000+fi).normal(0,1,(H//2,W//2)).astype(np.float32)
    room=room+cv2.resize(g,(W,H))[...,None]*0.010
    a3=am[...,None]; o=p*a3+room*(1-a3)
    return np.clip(o,0,1), a
if __name__=="__main__" and sys.argv[1]=="still":
    img=cv2.imread(sys.argv[2]); a=cv2.imread(sys.argv[3],0).astype(np.float32)/255; r=cv2.imread(sys.argv[4])
    o,_=comp(img,a,r); cv2.imwrite(sys.argv[5],(o*255).astype(np.uint8))
