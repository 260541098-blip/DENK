// Run: node tests/workbench.cjs <base URL> [experiment ids...]
// Project real positions, dispatch single-finger events and check student-visible outcomes.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=(process.argv[2]||'http://127.0.0.1:8231').replace(/\/?$/,'/')
const all=['kup-acinimi','carpma-tabaklari','denklem-terazisi','kaldirac','mevsimler','ay-evreleri','basinc','fotosentez','hal-degisimi','miknatis','isik-golge','elektrik-devresi']
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:405,height:900},hasTouch:true,serviceWorkers:'block'})
 const c=await p.context().newCDPSession(p)
 p.setDefaultTimeout(50000)
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 const measure=async()=> (await p.innerText('#olcumler')).replace(/\s+/g,' ')
 const test=async text=>{const s=await measure();assert(s.includes(text),text+' not found in '+s)}
 const check=async re=>{await p.waitForTimeout(190);assert.match(await measure(),re)}
 const project=(...xyz)=>p.evaluate(xyz=>W.ekran(new W.THREE.Vector3(...xyz)).toArray(),xyz)
 const point=project
 const tap=async pos=>p.touchscreen.tap(...await pos)
 const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
 const drag=async(start,end)=>{
   const [x,y]=await start,[X,Y]=await end
   await touch('touchStart',x,y)
   assert.equal(await p.locator('#sahne').evaluate(n=>n.style.cursor),'grabbing')
   for(let i=1;i<=4;i++)await touch('touchMove',x+(X-x)*i/4,y+(Y-y)*i/4)
   await touch('touchEnd')
   await p.waitForTimeout(330)
 }
 const move=async (from,to)=>{
   if(to)await drag(project(...from),project(...to))
   else await tap(project(...from))
   await p.waitForTimeout(220)
   return measure()
 }
 for(const id of process.argv.length>3?process.argv.slice(3):all)try{
  assert(all.includes(id))
  await p.emulateMedia({reducedMotion:all.indexOf(id)<4?'reduce':'no-preference'})
  await p.goto(base+'lab/deneyler/'+id+'.html',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.LAB_HAZIR)
  await p.waitForTimeout(560)
  await p.locator('.sahne-kutu').scrollIntoViewIfNeeded()
  assert.equal(await p.locator('.anlik strong').count(),2)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  assert.equal(await p.getAttribute('#rotateLab','aria-pressed'),'false')
  const shot=async(s='')=>process.env.PICS&&p.screenshot({path:'screen-'+id+s+'.jpg',quality:83})
  await shot()
  if(id==='kup-acinimi'){
   const [x,y]=await project(0,.1,1.8)
   await drag([x,y],[x,y-180])
   await test('Küp oluştu')
   await shot('fold')
   let [u,v]=await project(0,.68,-.6)
   await drag([u,v],[u-180,v])
   await test('0°')
   await test('Açık (düz) açınım')
   await p.touchscreen.tap(x,y)
   await p.waitForFunction(()=>document.querySelector('#olcumler').innerText.includes('Küp oluştu'))
   for(let n=2;n<=8;n++){
     await p.locator('[aria-label="Açınım '+n+'"]').click()
     await p.getByText('📦 Katla',{exact:true}).click()
     await p.waitForFunction(()=>document.querySelector('#olcumler').innerText.includes('90°'))
     await test([2,4,6].includes(n)?'Küp oluşmadı':'Küp oluştu')
   }
  }else if(id==='carpma-tabaklari'){
   const basket=await project(0,.5,2.9)
   const a=await project(-4.4,.12,0),d=await project(2.2,.12,0)
   await drag(basket,a)
   await test('1 × 1 = 1')
   await drag(await project(-4.4,.33,0),d)
   await p.touchscreen.tap(...a)
   await test('2 × 1 = 2')
   await drag(await project(2.2,.33,0),basket)
   await test('1 × 1 = 1')
   await shot('filled')
  }else if(id==='denklem-terazisi'){
   await drag(await project(-1.3,.5,2.6),await project(2.4,1.4,0))
   await test('2x + 3 ≠ x + 11')
   await p.waitForTimeout(700)
   await drag(await project(1.9,1.26,-.45),await project(-2.4,1.7,0))
   await test('3x + 3 ≠ 11')
   await shot('changed')
   await drag(await project(1.3,.32,2.6),await project(-2.4,1.08,0))
   await test('3x + 4 ≠ 11')
   await p.getByText('↶ Geri al',{exact:true}).click()
   await test('3x + 3 ≠ 11')
  }else if(id==='kaldirac'){
   const beam=async x=>p.evaluate(x=>{const pivot=W.grup.children.find(o=>o.children.some(m=>m.geometry?.parameters?.width===6));return W.ekran(pivot.localToWorld(new W.THREE.Vector3(x,.14,0))).toArray()},x)
   await drag(await project(-1.9,.15,2.3),await beam(2.5))
   await test('100 N')
   await test('25,0 cm')
   await shot('weight')
   await drag(await project(0,.4,0),await project(-1,.4,0))
   await test('17,0 cm')
   await shot('shift')
   await drag(await project(-1,.4,0),await project(-1.4,.4,0))
   await test('Dengede')
   await test('3.900 N·cm Kuvvet × kuvvet kolu 3.900 N·cm')
  }
  if(id==='mevsimler'){
    const coord=d=>{const a=(d-80)*2*Math.PI/365.25;return point(11*Math.cos(a),0,-11*Math.sin(a))}
    await drag(coord(30),coord(172));await check(/21 Haziran.*Yaz/)
    await tap(coord(355));await check(/21 Aralık.*Kış/)
    await p.locator('.etk',{hasText:'21 Mart'}).tap({force:true});await check(/21 Mart/)
    await tap(coord(172));await tap(coord(172));await check(/Mevsim farkı yok.*12 sa 0 dk/)
  }
  if(id==='ay-evreleri'){
    await drag(point(-4.374,0,4.107),point(6,0,0));await check(/Dolunay.*%100/)
    await tap(point(0,0,6));await check(/İlk dördün.*%50/)
    await tap(point(-6,0,0));await check(/Yeni ay.*%0/)
    await tap(point(0,0,-6));await check(/Son dördün.*%50/)
  }
  if(id==='basinc'){
    await drag(point(-2.31,.39,2.91),point(0,2,0));await check(/20 N.*10,0 Pa/)
    await tap(point(-.77,.39,2.91));await check(/40 N.*20,0 Pa/)
    const a=await point(0,1.55,0)
    await drag(a,[a[0]+75,a[1]]);await check(/40 N.*4,0 m².*10,0 Pa/)
    await drag(point(0,2.75,0),point(-.77,.39,2.91));await check(/20 N.*5,0 Pa/)
  }
  if(id==='fotosentez'){
    await drag(point(-2.51,.2,0),point(-1.36,.2,0));await check(/10 cm.*43 kabarcık/)
    const a=await point(2.88,1.76,.56)
    await drag(a,[a[0],a[1]-60]);await check(/45 °C/)
    await tap(point(-.61,.11,.66));await check(/\b0 kabarcık/)
    await tap(point(-.61,.11,.66));await check(/70%/)
  }
  if(id==='hal-degisimi'){
  assert.match(await move([.65,.25,1.12]),/Isınıyor/)
  assert.match(await move([-.4,1.4,.16],[2.1,1.4,.16]),/Altlıkta/)
  assert.match(await move([1.98,1,.16],[0,1,.16]),/Isınıyor/)
  }
  if(id==='miknatis'){
  assert.match(await move([-2.2,1.05,1.6],[-4.65,1.05,-1.15]),/[1-6] cisim/)
  assert.match(await move([-4.65,1.05,-1.15],[-4.5,1.05,2.4]),/[1-6] \/ 6/)
  }
  if(id==='isik-golge'){
  assert.match(await move([.5,1.7,0]),/Tahta/)
  const result=await move([.5,1.7,0],[-2,1.7,0])
   // Finger coordinates round to device pixels. Compare with the measured distances.
   const [,near,far,shadow,ratio]=result.match(/(\d+) cm Cisim – perde (\d+) cm Gölge boyu ([\d,]+) cm Gölge \/ cisim ([\d,]+) kat/).map(s=>Number(s.replace(',','.')))
   assert(near<22 && near+far===100 && ratio>4)
   assert(Math.abs(near-100/ratio)<=.55 && Math.abs(shadow-ratio*9)<=.1,result)
  }
  if(id==='elektrik-devresi'){
  assert.match(await move([-4.8,.26,2.45],[-3,.26,-.8]),/1,5 V/)
  for(const i of [2,4,5,6])await move([-4.8+i*1.2,.25,2.45])
  assert.match(await move([1.2,.33,-2.4]),/Kapalı.*%98/)
  assert.match(await move([1.2,.33,-2.4]),/Açık.*%0/)
  }
  console.log('PASS',id,await measure())
 }catch(e){console.error('FAIL',id,e);errors.push(id)}
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
