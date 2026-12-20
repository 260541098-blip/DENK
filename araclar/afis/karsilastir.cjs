const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
const root='../../sunum/MEKA-Genclik-Denk-Temalar'
const names=['Gökyüzü','Orman','Gün Batımı','Leylak','Okyanus','Yıldızlar']
const dirs=fs.readdirSync(root).filter(a=>a.startsWith('0')).sort()
const pair=t=>fs.readdirSync(root+'/'+dirs[t]).filter(n=>n.endsWith('.png')).sort().map(x=>root+'/'+dirs[t]+'/'+x)
const prefix=fs.readFileSync('../../web/public/css/app.css','utf8').split(':root')[0].replaceAll('../fonts','../../web/public/fonts')
async function run(){
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
try{
const page=await browser.newPage({viewport:{width:2000,height:300}})
const html=`<!doctype html><html lang="tr"><meta charset="utf-8"><style>${prefix}
*{box-sizing:border-box}body{margin:0;padding:35px 40px 50px;background:#f4f6fb;font:500 31px Lexend;color:#192952;letter-spacing:-1px} header{display:flex;align-items:center;gap:16px;font-size:41px;font-weight:600;letter-spacing:-2px}header img{width:63px}span{margin-left:auto;font-size:27px;font-weight:400;letter-spacing:-.6px} h2{margin:30px 0 14px;font-size:31px;font-weight:600} h2 b{color:#50608a;margin-right:18px;font-weight:400} main{display:flex;gap:32px}main img{width:944px;height:531px;box-shadow:0 4px 14px #0e264619}</style><body><header><img src="../../web/public/book.svg">Denk · MEKA Gençlik<span>Problem ve çözüm afişleri</span></header>${names.map((name,t)=>`<h2><b>0${t+1}</b>${name}</h2><main>${pair(t).map(p=>'<img src="'+p+'">').join('')}</main>`).join('')}</body></html>`
fs.writeFileSync('kiyas.html',html);await page.goto(pathToFileURL(path.resolve('kiyas.html')).href)
const ok=await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));const list=[...document.querySelectorAll('main img')];return list.length===12&&list.every(e=>e.naturalWidth===3840&&e.naturalHeight===2160)})
if(!ok)throw Error('PNG boyutu / adedi')
await page.screenshot({path:root+'/00-Onizleme.jpg',quality:93,fullPage:true})
console.log("12 png 4K. OK")
}finally{await browser.close()}
}run()
