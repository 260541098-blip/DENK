const fs=require('fs'), path=require('path'),{chromium}=require("playwright"),{pathToFileURL}=require("url")
const data=require('./metin.json')
const out=path.resolve('../../sunum/MEKA-Genclik-Denk')
const svg=(s)=>fs.readFileSync('node_modules/@phosphor-icons/core/assets/duotone/'+s+'-duotone.svg','utf8')
function doc(k){
const solution=!!k
const art='art/'+(k&&fs.existsSync('art/birlikte.png')?'birlikte':'engeller')+'.png'
return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
@import url("node_modules/@fontsource-variable/dm-sans/wght.css");
@import url("node_modules/@fontsource-variable/plus-jakarta-sans/wght.css");
*{box-sizing:border-box}
:root {--c:${k?'#037564':'#c73a21'};--ink:#142243;--tint:${k?'#eaf7f2':'#fff1e9'};--border:${k?'#c9e9df':'#f8d9ca'};--head:'Plus Jakarta Sans Variable';--copy:'DM Sans Variable'}
body{margin:0;color:var(--ink);background:white;font-family:var(--copy);width:1920px;height:1080px;padding:0 78px;overflow:hidden;-webkit-font-smoothing:antialiased}
header{height:267px;display:flex;justify-content:center;flex-direction:column;position:relative}
header .art{position:absolute;bottom:14px;right:20px;width:567px;height:228px;object-fit:contain;object-position:center bottom;mix-blend-mode:multiply;mask-image:linear-gradient(to right,transparent,black 2%,black 98%,transparent)}
.brand{display:flex;gap:24px;align-items:center;height:52px;font-weight:610;font-size:32px;letter-spacing:-1.1px}
.brand strong{font-weight:820;display:flex;align-items:center;gap:10px;font-size:43px;letter-spacing:-2.6px}
.brand img{width:55px;margin-left:-3px}
.brand i{width:2px;background:#bdc3cf;height:33px}
.brand span{font-size:23px;font-weight:850;color:var(--c);letter-spacing:3.6px;padding-top:2px}
h1{font-family:var(--head);font-size:94px;letter-spacing:-4px;word-spacing:3px;font-weight:810;line-height:1.15;margin:23px 0 5px -4px}
h1 b{color:var(--c);font-weight:810}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:21px 22px}
article{padding:23px 28px 22px;background:var(--tint);height:300px;min-width:0;border-radius:34px;border:2px solid var(--border)}
.top{display:flex;align-items:center;justify-content:space-between;color:var(--c);height:61px}
.top svg{width:61px;height:61px;position:relative;left:-3px}
.top span{font:730 29px var(--copy);font-variant-numeric:tabular-nums;letter-spacing:-1px;align-self:flex-start;padding-top:3px}
h2{font-size:36px;font-family:var(--head);font-weight:790;letter-spacing:-1.1px;margin:13px 0 12px;line-height:1.16;white-space:nowrap}
p{font-size:29px;color:#263852;font-weight:485;line-height:1.255;letter-spacing:-.42px;margin:0;text-wrap:pretty}
footer{margin-top:24px;display:flex;gap:28px;align-items:center;background:#142243;border-radius:30px;padding:0 35px;color:white;height:118px;font-size:35px;font-weight:550;letter-spacing:-.8px}
footer strong{white-space:nowrap;display:flex;align-items:center;color:#ffcc5f;letter-spacing:-1.4px;gap:16px;font-size:36px;font-weight:750}
footer svg{width:54px;height:54px}
footer em{background:#53617c;width:2px;flex:0 0 2px;height:50px}
</style></head>
<body>
<header><div class="brand"><strong><img src="../../web/public/book.svg">Denk</strong><i></i>MEKA Gençlik<i></i><span>${k?'ÇÖZÜMLER':'PROBLEMLER'}</span></div>
<h1>${k?'Denk <b>neyi değiştiriyor?</b>':'Kim <b>dışarıda</b> kalıyor?'}</h1><img class="art" src="${art}"></header>
<main>${data[k].map(([icon,title,body],i)=>`<article><div class="top">${svg(icon)}<span>0${i+1}</span></div><h2>${title}</h2><p>${body}</p></article>`).join('')}</main>
<footer><strong>${svg(k?'path':'chats-circle')}${k?'Yapay Zekâ Mentörü':'Bireysel destek'}</strong><em></em><span>${k?'Yanlış ve boş yanıtlara göre öğrenciye özel tekrar planı hazırlıyor.':'Aynı soruyu yanlış yapan iki öğrenci aynı desteğe mi ihtiyaç duyar?'}</span></footer>
</body></html>`
}
async function go(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{let page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2})
 for(let i=0;i<2;i++){
 const file='slide'+i+'.html'
 fs.writeFileSync(file,doc(i))
 await page.goto(pathToFileURL(path.resolve(file)).href)
 await page.evaluate(async()=>{await document.fonts.ready; await Promise.all(Array.from(document.images,m=>m.decode()))})
 console.log(i,await page.evaluate(()=>{let dist=e=>e.getBoundingClientRect();return {stats:Array.from(document.querySelectorAll('article')).map(el=>[Math.round(dist(el).bottom-dist(el.querySelector('p')).bottom),el.querySelector('h2').scrollWidth-el.querySelector('h2').clientWidth]),footer:dist(document.querySelector('footer span')).height}}))
 if(process.argv.includes('out'))await page.screenshot({path:path.join(out, ['01-Problemler-4K.png','02-Cozumler-4K.png'][i])})
 await page.screenshot({path:'slide'+i+'.png',scale:'css'})
 }
 }finally{await browser.close()}
}
go()
