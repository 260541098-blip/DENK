// CHROMIUM_PATH optional. NO3=1 checks the low graphics path.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8231/'
;(async()=>{
 const no=!!process.env.NO3
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:[no?'--disable-webgl':'--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:820,height:1040},deviceScaleFactor:.75,serviceWorkers:'block'})
 p.setDefaultTimeout(18000)
 const errors=[]
 p.on('pageerror',e=>{if(!no||!/WebGL/i.test(e.message))errors.push(e.message)})
 await p.route('**/denk-sync',r=>r.abort())
 await p.goto(url+'?yeni=1',{waitUntil:'networkidle'})
 const ids=await p.evaluate(async()=> (await import('/js/anlatim-katalog.js')).ANLATIMLAR.map(a=>a.id))
 assert(ids.length>=4)
 for(const id of ids){
  await p.evaluate(async id=>{
   const {anlatimPlayer,wireAnlatim}=await import('/js/anlatim-oynat.js')
   const host=document.querySelector('main')
   host.innerHTML=anlatimPlayer(id)
   wireAnlatim(host)
   host.querySelector('iframe').scrollIntoView()
  },id)
  const frame=p.frameLocator('.anim-frame')
  const selected=()=>p.locator('[data-anim-mode][aria-pressed="true"]').getAttribute('data-anim-mode')
  if(!no){
   await frame.locator('#sahne3d canvas').first().waitFor()
   assert.equal(await selected(),'3b')
   await frame.locator('#baslatBtn').click()
   await frame.locator('#baslatKatman').waitFor({state:'detached'})
   await p.locator('[data-anim-mode="2b"]').click()
  }
  await frame.locator('#sahne').waitFor()
  assert.equal(await selected(),'2b')
  if(!no){
   await p.locator('[data-anim-mode="3b"]').click()
   await frame.locator('#sahne3d canvas').first().waitFor()
   assert.equal(await selected(),'3b')
  }
  console.log('PASS',id,no?'fallback':'play + 2b + 3b')
 }
 for(const diagram of ['fotosentez','generic']){
  await p.evaluate(async diagram=>{
   const {mountStepDiagram}=await import('/js/step-diagram.js')
   const host=document.querySelector('main')
   window.lesson=mountStepDiagram(host,{diagram,steps:Array.from({length:diagram==='generic'?8:4},(_,i)=>({title:'Adım '+(i+1),text:'Örnek açıklama',desc:'Sahne '+(i+1)}))})
  },diagram)
  const model=p.locator('.dg-model')
  if(no)await p.locator('.dg-unavailable').waitFor()
  else{
   await model.waitFor()
   await model.scrollIntoViewIfNeeded()
   const b=await model.boundingBox()
   assert(b.width>0&&b.height>0)
   const x=b.x+b.width/2,y=b.y+b.height/2
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+115,y+25,{steps:4});await p.mouse.up()
   await p.click('[data-view="reset"]')
  }
  await p.click('[data-dg=play]')
  await p.click('[data-dg=next]')
  assert.equal(await p.locator('.step-card h3').innerText(),'Adım 2')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.dg),'next')
  if(!no){
   await p.click('[data-view="2b"]')
   await p.locator('.dg-svg').waitFor()
   await p.click('[data-view="3b"]')
   await model.waitFor()
   assert.equal(await model.getAttribute('aria-label'),'Sahne 2')
  }
  await p.evaluate(()=>window.lesson.destroy())
  assert.equal(await model.count(),0)
  console.log('PASS',diagram,no?'fallback':'3b')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
