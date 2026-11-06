// Black Garage carousel: رمز اسم پژو (1080x1350). node tools/ig-carousel-c01.mjs
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const R='/home/user/Pooyanfp/', F='file://'+R+'public/fonts/', I='file://'+R+'out/car/img/', OUT=R+'out/car/slides/';
fs.mkdirSync(OUT,{recursive:true});
const css=`@font-face{font-family:Vz;src:url(${F}Vazirmatn-Black.ttf)}@font-face{font-family:Vb;src:url(${F}Vazirmatn-Bold.ttf)}@font-face{font-family:Vr;src:url(${F}Vazirmatn-Regular.ttf)}@font-face{font-family:Os;src:url(${F}Oswald.ttf)}
*{box-sizing:border-box}body{margin:0;width:1080px;height:1350px;background:#0B0B0C;overflow:hidden;position:relative;color:#F4F1EA;direction:rtl;font-family:Vr}
.img{position:absolute;left:0;top:0;width:1080px;height:860px;background-size:cover}
.fade{position:absolute;left:0;top:0;width:1080px;height:870px;background:linear-gradient(180deg,rgba(11,11,12,.8) 0%,rgba(11,11,12,0) 18%,rgba(11,11,12,0) 55%,#0B0B0C 100%)}
.top{position:absolute;top:56px;right:64px;left:64px;display:flex;justify-content:space-between;align-items:center;font-family:Os;letter-spacing:6px;font-size:28px;color:#F4F1EA;text-shadow:0 2px 12px #000}
.top b{color:#E3262C}
.big{font-family:Os;font-style:italic;font-weight:700;line-height:.9;direction:ltr;text-shadow:0 6px 30px rgba(0,0,0,.6)}
.r{color:#E3262C}
.txt{position:absolute;right:64px;left:64px;bottom:110px}
h1{font-family:Vz;font-size:78px;line-height:1.25;margin:0 0 24px}
p{font-size:40px;line-height:1.7;margin:0;color:#e4e0d8}
.bar{width:140px;height:10px;background:#E3262C;transform:skewX(-15deg);margin:0 0 30px}
.cr{position:absolute;left:64px;top:822px;font-family:Os;font-size:20px;color:rgba(244,241,234,.55);direction:ltr;letter-spacing:1px}
.foot{position:absolute;bottom:44px;left:64px;right:64px;display:flex;justify-content:space-between;font-family:Os;font-size:24px;letter-spacing:5px;color:#77767a;direction:ltr}`;
const top=(n)=>`<div class="top"><span>رمز اسم‌ها · <b>PEUGEOT</b></span><span style="direction:ltr">${n}/8</span></div>`;
const foot=(n)=>`<div class="foot"><span>@BLACKGARAGE.MEDIA</span><span>${n<8?'ورق بزن ←':''}</span></div>`;
const slide=(n,{img,pos='center',cr,big,h,p})=>`${img?`<div class="img" style="background-image:url(${I}${img});background-position:${pos}"></div><div class="fade"></div>`:''}
${top(n)}${cr?`<div class="cr">${cr}</div>`:''}
<div class="txt">${big?`<div class="big" style="font-size:${big[1]||210}px;margin-bottom:10px;text-align:right">${big[0]}</div>`:''}<div class="bar"></div><h1>${h}</h1>${p?`<p>${p}</p>`:''}</div>${foot(n)}`;
const S=[
// 1 cover
`<div class="img" style="height:1350px;background-image:url(file://${R}public/v06/img/photo1.jpg);background-position:30% center"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,12,.55) 0%,rgba(11,11,12,.1) 30%,rgba(11,11,12,.75) 62%,#0B0B0C 85%)"></div>${top(1)}
<div style="position:absolute;top:150px;left:0;right:0;text-align:center" class="big"><span style="font-size:330px">2<span class="r">0</span>6</span></div>
<div class="txt" style="bottom:140px;text-align:center"><div class="bar" style="margin:0 auto 34px"></div><h1 style="font-size:104px;line-height:1.2">چرا وسطش <span class="r">صفره؟</span></h1>
<p style="font-size:42px">رازی که حتی پورشه رو مجبور کرد اسمش رو عوض کنه</p></div><div class="cr" style="top:auto;bottom:96px">Photo: Sonia Sevilla · CC0</div>${foot(1)}`,
slide(2,{img:'p201.jpg',pos:'center 60%',cr:'Peugeot 201 · Alexander Migl · CC BY-SA 4.0',big:['1929'],h:'اولین صفر: پژو ۲۰۱',p:'به روایت خود پژو، قرار بود اسمش «۶۲۹» باشه. ولی شد ۲۰۱ و صفر وسط از همون روز امضای پژو شد.'}),
// 3 decode
`${top(3)}<div style="position:absolute;top:200px;left:0;right:0;display:flex;justify-content:center;gap:70px;direction:ltr">
${[['2','اندازه','کوچیک'],['0','امضای پژو',''],['6','نسل','ششم']].map(([d,a,b],i)=>`<div style="text-align:center;width:250px"><div class="big ${i==1?'r':''}" style="font-size:340px">${d}</div><div style="width:120px;height:8px;margin:26px auto 22px;background:${i==1?'#E3262C':'#3A3A3D'}"></div><div style="font-family:Vz;font-size:50px;direction:rtl">${a}</div><div style="font-size:34px;color:#9b9a9e;direction:rtl">${b}</div></div>`).join('')}</div>
<div class="txt"><div class="bar"></div><h1>رمز سه رقم</h1><p>هر نسل یه شماره بالا می‌رفت: ۲۰۵ ← ۲۰۶ ← ۲۰۷.<br>پارس خودمون هم از خانواده‌ی ۴۰۵ـه.</p></div>${foot(3)}`,
slide(4,{img:'p901a.jpg',pos:'center 55%',cr:'Porsche 911 · 先従隗始 · CC0',big:['9<span class="r">0</span>1'],h:'۱۹۶۳: پورشه به دیوار پژو خورد',p:'پورشه ماشین تازه‌ش رو «۹۰۱» نامید. پژو اعتراض کرد: هر عدد سه‌رقمی با صفر وسط، تو فرانسه مال ماست.'}),
slide(5,{img:'p901b.jpg',pos:'center 40%',cr:'Porsche 911 · 先従隗始 · CC0',big:['9<span class="r">1</span>1'],h:'صفر رفت، «۱» اومد',p:'و معروف‌ترین پورشه‌ی تاریخ این‌طوری اسمش رو گرفت. پژو هنوز هم همین قاعده رو داره.'}),
slide(6,{img:'p2008.jpg',pos:'center 60%',cr:'Peugeot 2008 · Vauxford · CC BY-SA 4.0',big:['2<span class="r">00</span>8'],h:'دو تا صفر یعنی چی؟',p:'از ۱۰۰۷ (سال ۲۰۰۵) پژو برای بدنه‌های متفاوت دو صفر گذاشت. امروز ۲۰۰۸، ۳۰۰۸ و ۵۰۰۸ شاسی‌بلندهای پژوان.'}),
`${top(7)}<div style="position:absolute;top:120px;left:0;right:0;text-align:center" class="big"><span style="font-size:560px" class="r">8</span></div>
<div class="txt"><div class="bar"></div><h1>از ۲۰۱۲ شمارش متوقف شد</h1><p>رقم آخر دیگه بالا نمی‌ره: ۲۰۸ نسل بعد هم ۲۰۸ می‌مونه، ۲۰۹ نمیاد.<br>مدل‌های ارزون‌تر برای بازارهای تازه با «۱» تموم می‌شن، مثل ۳۰۱.</p></div>${foot(7)}`,
`${top(8)}<div style="position:absolute;top:260px;left:0;right:0;text-align:center"><img src="file://${R}videos/black-garage-profile/black-garage-profile.png" style="width:300px;border-radius:50%"></div>
<div class="txt" style="text-align:center;bottom:170px"><div class="bar" style="margin:0 auto 34px"></div><h1 style="font-size:84px">رمز اسم کدوم برند رو بگیم؟</h1>
<p>تو کامنت بنویس 👇<br>ذخیره‌ش کن که یادت بمونه</p></div>${foot(8)}`,
];
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(let i=0;i<S.length;i++){fs.writeFileSync(OUT+'t.html',`<meta charset="utf-8"><style>${css}</style>${S[i]}`);await pg.goto('file://'+OUT+'t.html');await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(300);await pg.screenshot({path:`${OUT}${i+1}.png`});}
await b.close();
