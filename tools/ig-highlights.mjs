import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const F='file:///home/user/Pooyanfp/public/fonts/';
const R='#E3262C',C='#F4F1EA';
const ic={
iran:`<circle cx="0" cy="0" r="150" fill="none" stroke="${C}" stroke-width="26"/><circle cx="0" cy="0" r="38" fill="none" stroke="${C}" stroke-width="22"/><path d="M-150 -10 Q0 -60 150 -10" fill="none" stroke="${C}" stroke-width="26"/><path d="M0 38 L0 150" stroke="${C}" stroke-width="26"/><path d="M-10 -150 L10 -150" stroke="${R}" stroke-width="40" stroke-linecap="round"/>`,
rec:`<circle cx="0" cy="25" r="140" fill="none" stroke="${C}" stroke-width="26"/><rect x="-35" y="-160" width="70" height="30" rx="8" fill="${C}"/><path d="M0 -115 L0 -135" stroke="${C}" stroke-width="26"/><path d="M110 -95 L140 -125" stroke="${C}" stroke-width="22" stroke-linecap="round"/><path d="M0 25 L0 -60" stroke="${C}" stroke-width="22" stroke-linecap="round"/><path d="M0 25 L-70 70" stroke="${R}" stroke-width="22" stroke-linecap="round"/><circle r="16" cy="25" fill="${R}"/>`,
name:`<circle cx="-35" cy="-35" r="115" fill="none" stroke="${C}" stroke-width="26"/><path d="M50 50 L150 150" stroke="${R}" stroke-width="44" stroke-linecap="round"/><text x="-35" y="0" text-anchor="middle" font-family="Os" font-style="italic" font-weight="700" font-size="105" fill="${C}" transform="skewX(-10) translate(-6 0)">M3</text>`,
tech:`<g transform="rotate(-45)"><rect x="-26" y="-120" width="52" height="250" rx="26" fill="${C}"/><circle cx="0" cy="-150" r="78" fill="${C}"/><path d="M-28 -240 L-28 -160 L28 -160 L28 -240 Z" fill="#141416"/><circle cx="0" cy="110" r="14" fill="${R}"/></g>`,
};
const items=[['iran','ایرانی‌ها'],['rec','رکوردها'],['name','رمز اسم‌ها'],['tech','فنی'],['about','درباره ما']];
const css=`@font-face{font-family:Vz;src:url(${F}Vazirmatn-Black.ttf)}@font-face{font-family:Vr;src:url(${F}Vazirmatn-Regular.ttf)}@font-face{font-family:Os;src:url(${F}Oswald.ttf)}
body{margin:0;width:1080px;height:1920px;background:radial-gradient(circle at 50% 50%,#1a1a1c,#0B0B0C 60%);overflow:hidden;position:relative}`;
function icon(k,s=1){ if(k==='about') return `<img src="file:///home/user/Pooyanfp/videos/black-garage-profile/black-garage-profile.png" style="width:${560*s}px;height:${560*s}px;border-radius:50%">`;
 return `<svg width="${460*s}" height="${460*s}" viewBox="-230 -230 460 460">${ic[k]}</svg>`;}
import fs from 'fs';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [k,t] of items){
 // cover
 await (async h=>{fs.writeFileSync('/home/user/Pooyanfp/out/hl/t.html',h);await p.goto('file:///home/user/Pooyanfp/out/hl/t.html');await p.evaluate(()=>document.fonts.ready)})(`<style>${css}</style><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${icon(k)}</div>`);
 await p.waitForTimeout(400);await p.screenshot({path:`cover-${k}.png`});
 await p.screenshot({path:`thumb-${k}.png`,clip:{x:140,y:560,width:800,height:800}});
 // placeholder first story
 await (async h=>{fs.writeFileSync('/home/user/Pooyanfp/out/hl/t.html',h);await p.goto('file:///home/user/Pooyanfp/out/hl/t.html');await p.evaluate(()=>document.fonts.ready)})(`<style>${css}</style><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:70px;direction:rtl">${icon(k,.75)}
 <div style="font-family:Vz;font-size:130px;color:${C}">${t}</div><div style="width:220px;height:10px;background:${R};transform:skewX(-15deg)"></div>
 <div style="font-family:Vr;font-size:46px;color:#bbb">به‌زودی اینجا پر می‌شه</div></div>
 <div style="position:absolute;bottom:170px;width:100%;text-align:center;font-family:Os;font-size:40px;letter-spacing:8px;color:#777">@BLACKGARAGE.MEDIA</div>`);
 await p.waitForTimeout(400);await p.screenshot({path:`story-${k}.png`});
}
await b.close();
