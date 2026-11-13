# vertical doc stills for V09 Shorts: crisp crop of the real NARA page over a dark blurred copy, red marker on one line
import subprocess
R='/home/user/Pooyanfp'
def mk(name, src, crop, hls, cy=960):
    x0,y0,x1,y1=crop
    hl=''.join(f'<div style="position:absolute;left:{(a-x0)/(x1-x0)*100:.2f}%;top:{(b-y0)/(y1-y0)*100:.2f}%;width:{(c-a)/(x1-x0)*100:.2f}%;height:{(d-b)/(y1-y0)*100:.2f}%;background:rgba(226,56,47,.32);mix-blend-mode:multiply;border-bottom:5px solid #e2382f"></div>' for a,b,c,d in hls)
    W=1275;H=1650
    cw=(x1-x0)*W; ch=(y1-y0)*H; scale=1040/cw
    h=f'''<html><body style="margin:0;width:1080px;height:1920px;overflow:hidden;background:#0b0b0d;position:relative">
<img src="file://{R}/public/v09/img/{src}.jpg" style="position:absolute;left:-200px;top:-100px;width:1480px;filter:blur(14px) brightness(.35) sepia(.4)">
<div style="position:absolute;left:20px;top:{cy-ch*scale/2:.0f}px;width:1040px;height:{ch*scale:.0f}px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.9);transform:rotate(-1.2deg)">
<img src="file://{R}/public/v09/img/{src}.jpg" style="position:absolute;left:{-x0*W*scale:.0f}px;top:{-y0*H*scale:.0f}px;width:{W*scale:.0f}px;filter:sepia(.25) contrast(1.2)">{hl}</div></body></html>'''
    open(f'{R}/out/v09sh/{name}.html','w').write(h)
    return name
names=[mk('sh_plan','nara002',(0.05,0.0,0.97,0.34),[(0.27,0.275,0.70,0.30)]),
 mk('sh_gas1','nara096',(0.1,0.0,0.97,0.17),[(0.17,0.035,0.93,0.07)]),
 mk('sh_gas2','nara096',(0.1,0.0,0.97,0.17),[(0.17,0.07,0.93,0.085)]),
 mk('sh_gas3','nara096',(0.1,0.0,0.97,0.17),[(0.45,0.103,0.93,0.12)]),
 # Short 2 · page 7 of the Joint Estimate (nara012): para. 31
 mk('sh_p7a','nara012',(0.08,0.12,0.97,0.31),[(0.15,0.199,0.93,0.231)], 700),
 mk('sh_p7b','nara012',(0.08,0.12,0.97,0.31),[(0.17,0.231,0.93,0.262)], 700),
 mk('sh_p7','nara012',(0.08,0.12,0.97,0.31),[], 700)]
js="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});for(const n of "+str(names).replace("'",'"')+"){await p.goto('file://"+R+"/out/v09sh/'+n+'.html');await p.waitForTimeout(400);await p.screenshot({path:'"+R+"/public/v09/sh/'+n+'.jpg',type:'jpeg',quality:90});}await b.close()})()"
subprocess.run(['node','-e',js],check=True,cwd=R)
print(names)
