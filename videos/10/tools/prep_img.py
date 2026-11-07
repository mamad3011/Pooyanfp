# Build 1215x2160 stills for V10 from the downloaded hi-res photos (out/v10/img/iNN.jpg). mode crop:x0,x1 (fractions) or fit.
import os, json
from PIL import Image, ImageFilter, ImageEnhance
R="/home/user/Pooyanfp/"; I=R+"out/v10/img/"; O=R+"public/v10/img/"; os.makedirs(O,exist_ok=True)
W,H=1215,2160
M="mus/Museum_of_Historical_Cars_of_Iran_"
SPEC={  # name: (source file, mode, fallback, precrop box x0,y0,x1,y1 fractions — removes agency watermarks)
 "grille":("i01.jpg","crop:0.29","i02.jpg"), "side":("i06.jpg","crop:0.40",None), "dash":("i07.jpg","crop:0.45",None),
 "wheel":("i08.jpg","crop:0.18",None), "front34":("i02.jpg","fit",None), "side34":("i03.jpg","fit",None), "rear34":("i04.jpg","fit",None),
 "rear":("i05.jpg","fit",None), "modena":("i00.jpg","fit","i05.jpg"), "proto":("i09.jpg","fit","i03.jpg"), "engine":("i10.jpg","crop:0.16","i07.jpg"),
 "mus1":(M+"12_2025_Tehran_Picture_Age.jpg","fit","i02.jpg",(0,0,1,0.82)),
 "mus2":(M+"24_2025_Tehran_Picture_Age.jpg","fit","i03.jpg",(0,0,1,0.82)),
 "mus3":(M+"16_2025_Tehran_Picture_Age.jpg","fit","i04.jpg",(0,0,1,0.76)),
 "musdark":(M+"21_2025_Tehran_Picture_Age.jpg","fit","i06.jpg",(0,0,1,0.86)),
 "bugatti":("bugatti.jpg","fit","i03.jpg"),
 "mercedes":(M+"47_2025_Tehran_Picture_Age.jpg","fit","i05.jpg",(0.42,0.12,1,0.92)),
 "musblur":(M+"24_2025_Tehran_Picture_Age.jpg","fit","i03.jpg",(0,0,1,0.82)),
}
def ok(f): return os.path.exists(I+f) and os.path.getsize(I+f)>20000
for name,v in SPEC.items():
    src,mode,fb=v[:3]; box=v[3] if len(v)>3 else None
    f = src if ok(src) else (fb if fb and ok(fb) else None)
    if not f: print(name,"MISSING"); continue
    im=Image.open(I+f).convert("RGB")
    if box and f==src: im=im.crop((int(box[0]*im.width),int(box[1]*im.height),int(box[2]*im.width),int(box[3]*im.height)))
    if mode.startswith("crop"):
        x0=float(mode.split(":")[1]); w=int(im.height*9/16); x=int(x0*im.width); x=min(max(0,x),im.width-w)
        out=im.crop((x,0,x+w,im.height)).resize((W,H),Image.LANCZOS)
    else:
        bg=im.resize((int(H*im.width/im.height),H)).crop((0,0,W,H)) if im.width/im.height<W/H else im.resize((int(H*im.width/im.height),H))
        bg=bg.crop(((bg.width-W)//2,0,(bg.width-W)//2+W,H)).filter(ImageFilter.GaussianBlur(40)); bg=ImageEnhance.Brightness(bg).enhance(0.35)
        fw=int(W*1.3); fh=int(fw*im.height/im.width); fg=im.resize((fw,fh),Image.LANCZOS).crop(((fw-W)//2,0,(fw-W)//2+W,fh))
        bg.paste(fg,(0,(H-fh)//2)); out=bg
    out=out.filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2)); out.save(O+name+".jpg",quality=92)
    print(name,"<-",f)
