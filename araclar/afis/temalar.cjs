const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
process.chdir(__dirname);
const data = require('./metin.json');
const publicDir='../../web/public', out=path.resolve('../../sunum/MEKA-Genclik-Denk-Temalar');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync('proofs',{recursive:true});
const latin=fs.readFileSync(publicDir+'/css/app.css','utf8').split(':root')[0].replaceAll('../fonts',publicDir+'/fonts')
const svg=id=>fs.readFileSync('node_modules/@phosphor-icons/core/assets/duotone/'+id+'-duotone.svg','utf8')
const names=['Gokyuzu','Orman','Gun-Batimi','Leylak','Okyanus','Yildizlar']
const fn=(t,k)=>`0${t+1}-${names[t]}/0${k+1}-${k?'Cozumler':'Problemler'}-${names[t]}-4K.png`
let landscape,presets;
function design(t,k){
const [name,bg,end,ink,sub,a,deep,soft,vivid] = presets[t],night=t===5
const vars={ink:night?'#f5f6ff':ink,sub:night?'#d6e0f6':sub,bg,end,soft,deep,accent:a,card:vivid,'bar':night?'#141b45':ink,emphasis:night?a:'#ffdc82'}
return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
${latin}
*{box-sizing:border-box;margin:0}
:root{${Object.entries(vars).map(([x,y])=>'--'+x+':'+y+';').join('')}--x:94px;--top:84px;--edge:color-mix(in srgb,var(--ink) 14%,transparent);}
body{position:relative;width:1920px;height:1080px;background:linear-gradient(var(--bg),var(--end));color:var(--ink);font-family:Lexend,sans-serif;overflow:hidden;isolation:isolate}
.scene{position:absolute;inset:var(--top) 0 0 0;z-index:-1}
.scene svg{width:100%;height:100%}
header{padding:0 var(--x);height:var(--top);background:color-mix(in srgb,var(--card) 78%,var(--bg));border-bottom:2px solid var(--edge);display:flex;align-items:center;justify-content:space-between;font-weight:500}
.brand{display:flex;gap:24px;align-items:center;font-size:30px;letter-spacing:-1.2px}
.brand b{font-size:42px;display:flex;gap:11px;align-items:center;letter-spacing:-2.3px;font-weight:600}
.brand b img{width:55px;margin-left:-3px}
.brand i,footer i{display:block;flex:0 0 2px;height:33px;background:currentColor;opacity:.28}
header .type{font-size:26px;letter-spacing:3.6px;font-weight:600;color:var(--accent)}
h1{height:171px;display:flex;align-items:center;justify-content:center;font-size:85px;letter-spacing:-4.8px;font-weight:600;line-height:1.16;padding-bottom:6px}
h1 strong{font-weight:600;color:var(--accent)}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin:0 var(--x)}
article{height:296px;min-width:0;border-radius:32px;padding:23px 26px;background:var(--card);border:2px solid color-mix(in srgb,#fff 38%,transparent);box-shadow:0 6px 0 color-mix(in srgb,var(--deep) 55%,transparent),0 10px 24px #14235512}
.top{display:flex;align-items:center;justify-content:space-between;color:var(--accent);height:58px}
.top svg{width:59px;height:59px;position:relative;left:-3px}
.top span{font-size:27px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-1px;align-self:flex-start}
h2{font-size:34px;font-weight:600;letter-spacing:-1.55px;margin:13px 0 11px;line-height:1.18;white-space:nowrap}
p{font-size:27px;color:color-mix(in srgb,var(--ink) 55%,var(--sub));line-height:1.29;letter-spacing:-.68px;text-wrap:pretty}
footer{display:flex;justify-content:center;align-items:center;gap:25px;margin:29px var(--x) 0;background:var(--bar);border:2px solid var(--edge);border-radius:29px;padding:0 12px;color:white;height:111px;font-size:31px;font-weight:400;letter-spacing:-1.15px}
footer strong{display:flex;align-items:center;gap:13px;font-size:33px;letter-spacing:-1.45px;font-weight:600;color:var(--emphasis);white-space:nowrap}
footer svg{width:52px;height:52px}
footer i{height:44px}
${fs.readFileSync('temalar.css','utf8')}
</style></head><body class="theme${t} page${k}">
<div class="scene">${landscape(t)}</div>
<header><div class="brand"><b><img src="${publicDir}/book.svg">Denk</b><i></i>MEKA Gençlik</div><div class="type">${k?'ÇÖZÜMLER':'PROBLEMLER'}</div></header>
<h1><span>${k?'Denk <strong>neyi değiştiriyor?</strong>':'Kim <strong>dışarıda</strong> kalıyor?'}</span></h1>
<main>${data[k].map(([id,title,text],i)=>`<article><div class="top">${svg(id)}<span>0${i+1}</span></div><h2>${title}</h2><p>${text}</p></article>`).join('')}</main>
<footer><strong>${svg(k?'path':'chats-circle')}${k?'Yapay Zekâ Mentörü':'Bireysel destek'}</strong><i></i><span>${k?'Yanlış ve boş yanıtlara göre öğrenciye özel tekrar planı hazırlıyor.':'Aynı soruyu yanlış yapan iki öğrenci aynı desteğe mi ihtiyaç duyar?'}</span></footer>
</body></html>`
}
async function main(){
 const ss=fs.readFileSync(publicDir+'/js/color-art.js','utf8')
 ;({landscape,presets}=await import('data:text/javascript;base64,'+Buffer.from(ss).toString('base64')))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const prod=process.argv.includes('out')
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:prod?2:1})
 async function show(s){fs.writeFileSync('current.html',s);await page.goto(pathToFileURL(path.resolve('current.html')).href);await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()))})}
 for(let t=0;t<6;t++){
 for(let k=0;k<2;k++){
 if(!prod && process.argv[2] && !process.argv[2].includes(t+''+k)) continue
 await show(design(t,k))
 const stats=await page.evaluate(()=>{
 let b=el=>el.getBoundingClientRect()
 const cards=Array.from(document.querySelectorAll('article')),space=cards.map(e=>Math.round(b(e).bottom-b(e.querySelector('p')).bottom))
 return {space,h2:Math.max(...cards.map(e=>e.querySelector('h2').scrollWidth-e.querySelector('h2').clientWidth)),footerH:Math.ceil(b(document.querySelector('footer span')).height),width:Math.round(b(document.querySelector('h1 span')).width),font:document.fonts.check('600 30px Lexend','ÖĞRENİM Türkçe') }
 })
 console.log(t,k,JSON.stringify(stats))
 if(prod){
 if(Math.min(...stats.space)<18||stats.h2>0||stats.footerH>55||!stats.font)throw Error('Taşma ya da yazı tipi hatası')
 const file=path.join(out,fn(t,k))
 fs.mkdirSync(path.dirname(file),{recursive:true})
 await page.screenshot({path:file})
 }
 await page.screenshot({path:'proofs/'+t+k+'.png',scale:'css'})
 }}
 }finally{await browser.close()}
}
main()
