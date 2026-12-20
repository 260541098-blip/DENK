const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8966/'
;(async()=>{
 const no=!!process.env.NO3
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:[no?'--disable-webgl':'--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1100,height:950},reducedMotion:'reduce',serviceWorkers:'block'})
 p.setDefaultTimeout(15000)
 let errors=[]
 p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 await p.route('**/denk-sync',r=>r.abort())
 const save=async(sel,name)=>{if(!process.env.PICS)return
  const loc=p.locator(sel)
  await loc.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await p.waitForTimeout(300)
  await loc.screenshot({path:name+'.png'})
 }
 await p.goto(url+'?yeni=1',{waitUntil:'networkidle'})
 await p.click('[data-role=student]')
 await p.locator('[data-quick-role=student]').first().click()
 await p.waitForSelector('.next-up')
 await p.goto(url+'ogrenci.html#deney')
 await p.locator('.quick-measure summary').click()
 await p.waitForSelector('#lab-save')
 for(const id of ['fotosentez','mevsim','basinc']){
  await p.locator('[data-lab="'+id+'"]').click()
  if(!no){
   await p.locator('#apparatus canvas').waitFor()
   await save('.measure-lab',id)
   await p.focus('#apparatus canvas');await p.keyboard.press('ArrowRight')
   await p.click('#model-reset')
  }else await p.waitForSelector('#model-status:has-text("açılamadı")')
  assert.equal(await p.locator('.measure-lab svg.dg-svg').count(),0)
  const el=await p.locator('#apparatus canvas').elementHandles()
  for(const inp of await p.locator('.measure-lab input').all()){
   await inp.focus();await inp.press('End');await inp.press('Home')
   assert(await inp.evaluate(i=>document.activeElement===i))
  }
  if(id==='basinc'){await p.press('[data-p=force]','End');assert.match(await p.innerText('#measurement'),/100 Pa/)}
  if(id==='mevsim'){await p.press('[data-p=tilt]','End');await p.click('[data-date=dec21]');assert.match(await p.innerText('#measurement'),/Aralık/)}
  if(id==='fotosentez')assert.match(await p.innerText('#measurement'),/0 oksijen/)
  if(!no){assert(await el[0].evaluate(c=>c.isConnected));await save('#apparatus',id+'2')}
  if(!no&&url.startsWith('http://127.')){
   const prev=await p.innerText('#tr-h')
   await p.click('#lab-save')
   await p.waitForFunction(prev=>document.getElementById('tr-h').innerText!==prev,prev)
  }
  console.log('PASS',id)
 }
 await p.setViewportSize({width:390,height:844})
 await save('.measure-lab','phone')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.goto(url+'lab/',{waitUntil:'networkidle'})
 const list=await p.locator('.item').evaluateAll(els=>els.map(a=>new URL('/lab/#rehber/'+a.dataset.table,location.href).href))
 assert.equal(list.length,12)
 const route=async u=>{await p.goto(u);await p.waitForSelector('[data-choice]')}
 for(const [i,u] of list.entries()){
  await route(u)
  await p.waitForFunction(s=>document.querySelector('#back')?.getAttribute('href')==='#liste'&&location.hash===s,new URL(u).hash)
  const id=u.split('#rehber/')[1]
  const ready=no?'main[data-mode=text] #fallback:not(:empty)':'#visual canvas'
  await p.waitForSelector(ready)
  assert.equal(await p.locator('[data-mode=flat]').count(),0)
  if(!no&&i===0)await save('.bench','intro')
  await p.locator('[data-choice]').first().click()
  await p.locator('#check').waitFor()
  if(!no){
    await p.waitForSelector('#visual canvas')
    await p.press('#visual canvas','ArrowRight');await p.click('#reset-camera')
  }
  const sol=await p.evaluate(async id=>{
   const {lessons}=await import('/lab/lessons.js')
   const d=lessons[id]
   let states=[{}]
   for(const [k,c] of Object.entries(d.controls))states=states.flatMap(o=>c.values.map(v=>({...o,[k]:v})))
   return states.find(d.hit)
  },id)
  for(const [k,v] of Object.entries(sol))await p.selectOption('#'+k,''+v)
  if(!no)await save('#visual',id+'-guided')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id)
  await p.click('#check');await p.locator('[data-choice]').first().waitFor()
  console.log('PASS',id,no?'text':'3B')
  await p.click('#back');await p.locator('.item').first().waitFor()
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
