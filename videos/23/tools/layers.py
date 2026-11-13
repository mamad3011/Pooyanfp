# V23 «3D photo» layers: rembg car cutout (fg) + car-removed, inpainted background (bg) for each exterior photo → public/v23/lay
import numpy as np, cv2, os
from PIL import Image
from rembg import remove, new_session
I='public/v23/img/'; O='public/v23/lay/'; os.makedirs(O,exist_ok=True)
s=new_session('isnet-general-use')
for n in ['hero_black','front_black','rear_black','side_grey','front_white','rear_white','front_grey','side_black']:
    im=Image.open(I+n+'.jpg').convert('RGB'); cut=remove(im,session=s,post_process_mask=True); cut.save(O+n+'_fg.png')
    a=np.array(cut)[:,:,3]; m=(a>20).astype(np.uint8)*255; m=cv2.dilate(m,np.ones((25,25),np.uint8))
    bgr=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2BGR); sm=cv2.resize(bgr,None,fx=0.25,fy=0.25); mm=cv2.resize(m,(sm.shape[1],sm.shape[0]))
    inp=cv2.inpaint(sm,mm,9,cv2.INPAINT_TELEA); inp=cv2.resize(inp,(bgr.shape[1],bgr.shape[0]),interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(O+n+'_bg.jpg',cv2.GaussianBlur(inp,(0,0),6),[cv2.IMWRITE_JPEG_QUALITY,88]); print(n)
