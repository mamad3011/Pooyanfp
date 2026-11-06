// Black Garage carousel c02: همه‌ی زانتیاها (1080x1350). node tools/ig-carousel-c02.mjs
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const R='/home/user/Pooyanfp/', F='file://'+R+'public/fonts/', I='file://'+R+'out/c02/img/', OUT=R+'out/c02/slides/';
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
const top=(n)=>`<div class="top"><span>فنی · <b>XANTIA</b></span><span style="direction:ltr">${n}/9</span></div>`;
const foot=(n)=>`<div class="foot"><span>@BLACKGARAGE.MEDIA</span><span>${n<9?'ورق بزن ←':''}</span></div>`;
const slide=(n,{img,pos='center',cr,big,h,p})=>`${img?`<div class="img" style="background-image:url(${I}${img});background-position:${pos}"></div><div class="fade"></div>`:''}
${top(n)}${cr?`<div class="cr">${cr}</div>`:''}
<div class="txt">${big?`<div class="big" style="font-size:${big[1]||210}px;margin-bottom:10px;text-align:right">${big[0]}</div>`:''}<div class="bar"></div><h1>${h}</h1>${p?`<p>${p}</p>`:''}</div>${foot(n)}`;
const S=[
`<div class="img" style="height:1350px;background-image:url(${I}ptwo.jpg);background-position:center 60%"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,12,.75) 0%,rgba(11,11,12,.1) 30%,rgba(11,11,12,.2) 55%,rgba(11,11,12,.85) 75%,#0B0B0C 90%)"></div>${top(1)}
<div style="position:absolute;top:150px;left:0;right:0;text-align:center" class="big"><span style="font-size:230px">XANTIA</span></div>
<div class="txt" style="bottom:140px;text-align:center"><div class="bar" style="margin:0 auto 34px"></div><h1 style="font-size:100px;line-height:1.2">همه‌ی <span class="r">زانتیاها</span></h1>
<p style="font-size:42px">از ژنو ۱۹۹۳ تا جاده مخصوص ۱۳۸۹، تو ۹ اسلاید</p></div>${foot(1)}`,
slide(2,{img:'x1.jpg',pos:'center 55%',cr:'FILM: CITROËN · 1996 AD',big:['X1 · 1993'],h:'ژنو، مارس ۱۹۹۳',p:'طرح اولیه از برتونه بود و دنیل آبرامسونِ سیتروئن کاملش کرد. شکلش سدانه، ولی در واقع هاچ‌بکه.'}),
slide(3,{img:'s23.jpg',pos:'center 40%',cr:'ARCHIVE: km77.com',big:['N2 + <span class="r">OIL</span>'],h:'فنر نداشت، کره داشت',p:'کره‌های فلزی، نصفش گاز نیتروژن، نصفش روغن. یه پمپ فشار می‌داد و ماشین ارتفاعش رو خودش تنظیم می‌کرد. تیپ‌های بالا «هیدرکتیو» داشتن: نرم تو جاده، سفت تو پیچ.'}),
slide(4,{img:'m3.jpg',pos:'center 45%',cr:'ARCHIVE: km77.com',big:['ACTIVA'],h:'۱۹۹۵: ماشینی که کج نمی‌شد',p:'دو جک هیدرولیک روی میل‌موج‌گیرها، با کامپیوتر. قبل از اینکه بدنه غلت بخوره، صافش می‌کرد. بیشتر از ۱۸ هزار تا ساخته شد.'}),
slide(5,{img:'s22.jpg',pos:'center 50%',cr:'ARCHIVE: km77.com',big:['85 <span class="r">KM/H</span>'],h:'۱۹۹۹: رکورد تست گوزن',p:'مجله‌ی سوئدی Teknikens Värld. رکوردی که ۲۵ سال ماند، تا پورشه‌ی 718 Cayman GT4 RS در ۲۰۲۴.'}),
slide(6,{img:'v6.jpg',pos:'center 50%',cr:'FILM: CITROËN · VIDEOCITRO',big:['V6 · <span class="r">3.0</span>'],h:'پادشاه خانواده',p:'از ۱۹۹۷ موتور شش‌سیلندر سه‌لیتری. کنارش استیشن (Break) و توربودیزل هم بود، و همون سال‌ها صورتش عوض شد: فاز ۲.'}),
slide(7,{img:'m5.jpg',pos:'center 45%',cr:'FILM: BLACK GARAGE · PLATE BLURRED',big:['X2 · <span class="r">IRAN</span>'],h:'سایپا، ۱۳۸۰ تا ۱۳۸۹',p:'همون فاز ۲: سوپرلوکس ۱۸۰۰ (XU7، حدود ۱۱۰ اسب)؛ X و SX دو لیتری (XU10، حدود ۱۳۵ اسب، ۵ دنده).'}),
`${top(8)}<div style="position:absolute;top:230px;left:0;right:0;text-align:center" class="big"><span style="font-size:190px">1,326,259</span></div>
<div style="position:absolute;top:470px;left:0;right:0;text-align:center;font-family:Os;letter-spacing:6px;font-size:30px;color:#9b9a9e;direction:ltr">XANTIA · 1993–2010 · WITH IRAN</div>
<div class="txt"><div class="bar"></div><h1>یک میلیون و سیصد هزار</h1><p>این‌قدر زانتیا ساخته شد، با تولید ایران (Stellantis).<br>مهر ۱۳۸۹ قطعه‌هاش دیگه از فرانسه نرسید و خط ایران خوابید.</p></div>${foot(8)}`,
`<div class="img" style="height:1350px;background-image:url(${I}pfor.jpg);background-position:center 50%;filter:brightness(.45)"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,12,0) 30%,rgba(11,11,12,.92) 62%,#0B0B0C 100%)"></div>${top(9)}
<div class="txt" style="text-align:center;bottom:200px"><div class="bar" style="margin:0 auto 34px"></div><h1 style="font-size:90px">تو کدومش رو داشتی؟</h1>
<p>سوپرلوکس، X یا SX؟ تو کامنت بنویس 👇<br>ذخیره‌ش کن برای وقتی که خواستی بخری</p></div>${foot(9)}`,
];
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(let i=0;i<S.length;i++){fs.writeFileSync(OUT+'t.html',`<meta charset="utf-8"><style>${css}</style>${S[i]}`);await pg.goto('file://'+OUT+'t.html');await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(300);await pg.screenshot({path:`${OUT}${i+1}.png`});}
await b.close();
