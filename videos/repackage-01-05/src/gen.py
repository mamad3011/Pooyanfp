import json,os
D='/home/user/Pooyanfp/out/th2/'
CSS='''@font-face{font-family:Osw;src:url(file:///home/user/Pooyanfp/public/fonts/Oswald.ttf)}
body{margin:0;width:1280px;height:720px;background:#0d0a0c;position:relative;overflow:hidden}
.face{position:absolute;left:0;top:0;width:760px;height:720px;background-repeat:no-repeat;filter:contrast(1.15) brightness(1.06) saturate(1.05)}
.face:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(13,10,12,0) 48%,rgba(13,10,12,.8) 76%,#0d0a0c 92%),radial-gradient(ellipse at 45% 40%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 100%)}
.doc{position:absolute;right:36px;top:282px;width:540px;height:390px;overflow:hidden;transform:rotate(4deg);box-shadow:0 30px 70px rgba(0,0,0,.9);border:3px solid #efe6d2;background:#ece3cf}
.doc img{position:absolute;left:0;top:0;width:540px;filter:sepia(.15) contrast(1.25)}
.ring{position:absolute;border:8px solid #e2382f;border-radius:50%;transform:rotate(-4deg)}
.big{position:absolute;right:46px;top:34px;text-align:right;font:700 118px/0.92 Osw;color:#fff;text-shadow:0 8px 30px #000}
.big span{color:#e2382f}
.stamp{position:absolute;font:700 40px Osw;letter-spacing:7px;color:#e2382f;border:5px solid #e2382f;padding:0 14px;transform:rotate(-8deg);background:rgba(13,10,12,.45);z-index:3}
'''
T={
# video 01
'v01-t1':dict(face='adams.jpg',bg='-439px -304px/1510px auto',doc='doc-treaty.jpg',ring=(95,165,175,70),big='7 YEARS<br><span>LATER</span>'),
'v01-t2':dict(face='george3.jpg',bg='-217px -211px/1110px auto',doc='doc-decl.jpg',ring=(300,-8,250,70),big='HE SAID<br><span>NO.</span>'),
'v01-t3':dict(face='adams.jpg',bg='-439px -304px/1510px auto',doc='doc-decl.jpg',ring=(300,-8,250,70),big='HE SAID<br><span>JULY 2</span>'),
# video 05
'v05-t1':dict(face='mcnamara.jpg',bg='-431px -129px/1562px auto',doc='doc-sd1b.jpg',ring=(0,66,285,95),big='2 WIRES<br><span>AWAY</span>'),
'v05-t2':dict(face='w1color.jpg',bg='-60px -40px/880px auto',doc='switch2.jpg',ring=(120,150,300,200),big='IT WAS<br><span>ARMED</span>',stamp=('SECRET','right:70px;top:255px')),
'v05-t3':dict(face='w1color.jpg',bg='-60px -40px/880px auto',doc='doc-sd1b.jpg',ring=(0,66,285,95),big='SECRET<br><span>TILL 2014</span>'),
}
for k,t in T.items():
  r=t['ring'];st=''
  if 'stamp' in t: st=f'<div class="stamp" style="{t["stamp"][1]}">{t["stamp"][0]}</div>'
  h=f'''<html><head><style>{CSS}</style></head><body><div class="face" style="background-image:url(file://{D}{t['face']});background-position:{t['bg'].split('/')[0]};background-size:{t['bg'].split('/')[1]}"></div>
<div class="doc"><img src="file://{D}{t['doc']}"><div class="ring" style="left:{r[0]}px;top:{r[1]}px;width:{r[2]}px;height:{r[3]}px"></div></div>{st}
<div class="big">{t['big']}</div></body></html>'''
  open(D+k+'.html','w').write(h)
print(list(T))
