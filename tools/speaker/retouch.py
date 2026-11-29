# skin retouch: smooth only skin (hue/sat mask inside the person, away from eyes/brows/moustache edges),
# keep 35% of the fine texture so it stays real, even out redness and lift the face slightly
import sys,numpy as np,cv2
def retouch(img,a):
    f=img.astype(np.float32)/255
    hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV).astype(np.float32)
    h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    skin=np.clip(1-np.abs(h-13)/11,0,1)*np.clip((s-28)/30,0,1)*np.clip((v-70)/50,0,1)
    skin*=(a>0.5)
    edges=cv2.Canny(img,40,110).astype(np.float32)/255
    edges=cv2.GaussianBlur(cv2.dilate(edges,np.ones((5,5),np.uint8)),(0,0),3)
    m=cv2.GaussianBlur(skin*(1-np.clip(edges*2.5,0,1)),(0,0),4)[...,None]
    smooth=cv2.bilateralFilter(img,0,16,6).astype(np.float32)/255
    detail=f-cv2.GaussianBlur(f,(0,0),1.5)
    out=f*(1-0.8*m)+(smooth+0.6*detail)*(0.8*m)       # cleaner skin but keep 60% of its texture
    # even tone: pull skin slightly toward its own blurred average, tiny lift
    avg=cv2.GaussianBlur(out,(0,0),25)
    out=out*(1-0.15*m)+avg*(0.15*m)
    out=out*(1+0.04*m)
    return np.clip(out*255,0,255).astype(np.uint8)
if __name__=="__main__":
    img=cv2.imread(sys.argv[1]); a=cv2.imread(sys.argv[2],0).astype(np.float32)/255
    cv2.imwrite(sys.argv[3],retouch(img,a))

def detail_boost(img_f,a):
    """professional detail on the speaker only: fine (hair, lashes, ear edges) + medium (features) on luminance"""
    lab=cv2.cvtColor((np.clip(img_f,0,1)*255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
    L=lab[...,0]
    fine=L-cv2.GaussianBlur(L,(0,0),0.9); mid=L-cv2.GaussianBlur(L,(0,0),3.0)
    pm=cv2.GaussianBlur((a>0.5).astype(np.float32),(0,0),3)
    L2=L+(0.9*fine+0.25*mid)*pm
    lab[...,0]=np.clip(L2,0,255)
    return cv2.cvtColor(lab.astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)/255
