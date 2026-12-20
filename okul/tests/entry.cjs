// node tests/entry.cjs http://127.0.0.1:8231/ [path-to-old-entry.html]
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
  const base=process.argv[2]
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
  try{
    const c=await b.newContext({viewport:{width:632,height:920},reducedMotion:'reduce'})
    const p=await c.newPage(),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/denk-sync',r=>r.abort())
    await p.goto(base,{waitUntil:'networkidle'})
    const check=async lang=>{
      await p.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('#app-language')?.value===l&&document.querySelector('#people')?.offsetWidth>0,lang)
      if(lang==='ar')await p.waitForFunction(()=>/[\u0600-\u06ff]/.test(document.querySelector('#choose-title').innerText))
      const header=p.locator('.intro-pick')
      assert.equal(await p.locator('#entry-ar').count(),0)
      assert.equal(await p.locator('#people [data-role]').count(),3)
      if(lang!=='ar')assert.doesNotMatch(await header.innerText(),/[\u0600-\u06ff]/)
      if(lang==='tr')assert.match(await header.innerText(),/Başlamak için rolünü seç/)
      assert.equal(await p.evaluate(()=>document.documentElement.dir||'ltr'),lang==='ar'?'rtl':'ltr')
    }
    const previous=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):
      (await (await p.request.get(base)).text()).replace('<div id="people"', '<button lang="ar" id="entry-ar">دخول الطالب بالعربية</button><div id="people"')
    assert(previous.includes('id="entry-ar"'))
    await check('tr')
    await p.click('[data-quick-color="5"]')
    await p.evaluate(async html=>{
      const old=await caches.open('esit-sinif-shell-v57')
      await old.put('/',new Response(html,{headers:{'content-type':'text/html;charset=utf-8'}}))
      await old.put('/ogrenci.html',new Response('old student'))
      await navigator.serviceWorker.register('/sw.js')
    },previous)
    await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000})
    const name=await p.evaluate(async()=>{for(const key of await caches.keys()){
      if(key.startsWith('esit-sinif-shell-')&&key!=='esit-sinif-shell-v57'&&await (await caches.open(key)).match('/ogrenci.html'))return key
    }})
    assert(name)
    assert.equal(await p.evaluate(()=>caches.has('esit-sinif-shell-v57')),false)
    const stale=()=>p.evaluate(async([name,html])=>(await caches.open(name)).put('/',new Response(html,{headers:{'content-type':'text/html;charset=utf-8'}})),[name,previous])
    const fresh=()=>p.evaluate(async name=>!(await (await (await caches.open(name)).match('/',{ignoreVary:true})).text()).includes('id="entry-ar"'),name)
    assert(await fresh())
    console.log('PASS migration',name)
    await stale()
    await p.goto(base+'?kontrol=1',{waitUntil:'networkidle'})
    await check('tr')
    assert(await fresh())
    console.log('PASS stale entry replaced')
    for(const l of ['ar','tr','fr','en','de','tr']){
      await p.selectOption('#app-language',l)
      await check(l)
      await p.reload({waitUntil:'networkidle'})
      await check(l)
      console.log('PASS locale + reload',l)
    }
    await p.locator('[data-quick-color="5"][aria-pressed=true]').waitFor()
    await c.setOffline(true)
    await p.reload({waitUntil:'domcontentloaded'})
    await check('tr')
    assert.equal(await p.locator('[data-quick-color="5"]').getAttribute('aria-pressed'),'true')
    console.log('PASS offline, night retained')
    await stale()
    await p.goto(base+'?offline=1',{waitUntil:'domcontentloaded'})
    await check('tr')
    console.log('PASS old markup, current scripts')
    assert.deepEqual(errors,[])
  }finally{await b.close()}
})()
