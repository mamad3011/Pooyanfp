# V19 add-on cars: Kia Pegas/Soluto (showroom placard → «BLACK GARAGE» plate) and Hyundai Venue → rembg cutouts in public/v19/img
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from rembg import remove, new_session
C='out/v19/cand/'; O='public/v19/img/'
def plate(w=520, h=112):
    im=Image.new('RGB',(w,h),'#f4f4f0'); d=ImageDraw.Draw(im)
    d.rectangle([0,0,w-1,h-1],outline='#111',width=6); d.rectangle([6,6,62,h-7],fill='#1d3fbf')
    f=ImageFont.truetype('public/v04/fonts/InterDisplay-BlackItalic.otf',58)
    tw=d.textlength('BLACK GARAGE',font=f); d.text((62+(w-62-tw)/2,h/2),'BLACK GARAGE',font=f,fill='#111',anchor='lm')
    return np.array(im)[:,:,::-1]
img=cv2.imread(C+'Kia_Soluto_AB_1.4_EX_AT_Clear_White.jpg.jpg')
P=plate(); h,w=P.shape[:2]
dst=np.float32([[1368,950],[1688,866],[1695,957],[1375,1068]]); src=np.float32([[0,0],[w,0],[w,h],[0,h]])
M=cv2.getPerspectiveTransform(src,dst); warp=cv2.warpPerspective(P,M,(img.shape[1],img.shape[0]))
mask=cv2.warpPerspective(np.full((h,w),255,np.uint8),M,(img.shape[1],img.shape[0])); mask=cv2.GaussianBlur(mask,(3,3),0)/255.0
img=(img*(1-mask[...,None])+warp*mask[...,None]).astype(np.uint8); cv2.imwrite(O+'pegas.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,92])
s=new_session('isnet-general-use')
for a,b in [(O+'pegas.jpg',O+'pegas_cut.png'),(C+'2026_Hyundai_Venue_au_grand_week-end_auto_Saint-Hy.jpg',O+'venue_cut.png')]:
    im=Image.open(a).convert('RGB'); cut=remove(im,session=s,post_process_mask=True); cut=cut.crop(cut.getbbox()); cut.save(b); print(b,cut.size)
