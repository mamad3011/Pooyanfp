# V12 stills → public/v12/img/<name>.jpg. Modes: tall:cx (3:4 window, feathered into blurred fill, 1215x2160),
# doc (archive document/clipping kept whole, max 1100 px wide, shown as a card in Remotion). box = precrop fractions.
import os
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
R="/home/user/Pooyanfp/"; I=R+"out/v12/img/"; O=R+"public/v12/img/"; os.makedirs(O,exist_ok=True)
W,H=1215,2160
SPEC={  # name: (source, mode, box)
 "shah1901":("shah1901.jpg","tall:0.50",None), "shahmon":("shahmon.jpg","tall:0.50",None), "shahabd":("shahabd.jpg","tall:0.50",(0,0.04,1,0.8)),
 "cheraghgaz":("cheraghgaz.jpg","tall:0.55",None), "lalezar":("lalezar.jpg","tall:0.55",(0.04,0.04,0.96,0.96)), "aladoleh":("aladoleh.jpg","tall:0.50",(0.04,0.04,0.96,0.96)),
 "tehArc":("tehArc.jpg","tall:0.62",(0.04,0.04,0.96,0.96)), "cheraghbargh":("cheraghbargh.jpg","tall:0.70",None),
 "serpH":("serpH.jpg","tall:0.45",None), "serpEng":("serpEng.jpg","tall:0.50",None), "serpTulip":("serpTulip.jpg","tall:0.42",None),
 "shahcarT":("shahcar.jpg","tall:0.52",(0,0.12,1,1)),
 "btvB":("btv12.jpg","tall:0.72",(0.15,0.53,0.87,0.915)), "btvMan":("btv12.jpg","tall:0.50",(0.60,0.60,0.88,0.92)),
 "doc_shahcar":("shahcar.jpg","doc",None), "doc_shah1902":("shah1902.jpg","doc",None), "doc_shahvf":("shahvf.jpg","doc",None),
 "doc_btv":("btv12.jpg","doc",(0.02,0.02,0.98,0.98)),
}
for name,(src,mode,box) in SPEC.items():
    im=Image.open(I+src).convert("RGB")
    if box: im=im.crop((int(box[0]*im.width),int(box[1]*im.height),int(box[2]*im.width),int(box[3]*im.height)))
    if mode=="doc":
        if im.width>1100: im=im.resize((1100,int(1100*im.height/im.width)),Image.LANCZOS)
        im.save(O+name+".jpg",quality=92); print(name,"doc",im.size); continue
    cx=float(mode.split(":")[1]); cw=min(im.width,int(im.height*3/4)); ch=int(cw*4/3) if cw<im.height*3/4 else im.height
    x=int(cx*im.width-cw/2); x=min(max(0,x),im.width-cw); y=(im.height-ch)//2
    win=im.crop((x,y,x+cw,y+ch))
    fg=win.resize((W,int(W*4/3)),Image.LANCZOS)
    bg=win.resize((W,int(W*win.height/win.width))).resize((W,H)).filter(ImageFilter.GaussianBlur(45)); bg=ImageEnhance.Brightness(bg).enhance(0.38)
    fh=fg.height; y0=(H-fh)//2
    m=Image.new("L",(W,fh),255); dm=ImageDraw.Draw(m)
    for yy in range(170):
        a=int(255*(yy/170)**1.3); dm.line([(0,yy),(W,yy)],fill=a); dm.line([(0,fh-1-yy),(W,fh-1-yy)],fill=a)
    bg.paste(fg,(0,y0),m)
    bg.filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2)).save(O+name+".jpg",quality=92); print(name,"tall",win.size)
