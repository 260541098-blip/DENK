// node tests/neural.cjs http://127.0.0.1:8231/
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/denk-sync',r=>r.abort())
  p.on('response',r=>{if(r.url().includes('/neural/')&&!r.ok())console.log('voice asset',r.status(),r.url())})
  await p.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{value:undefined})
    window.trace=[]
    window.Worker=class extends Worker{
      constructor(...args){
       super(...args)
       this.addEventListener('message',({data})=>{if(data.error)trace.push('error')})
      }
      postMessage(m,...rest){
        if(m.lang)trace.push(m.neural?'piper':'basic')
        return super.postMessage(m,...rest)
      }
    }
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      const samples=this.buffer.getChannelData(0)
      trace.push([this.buffer.sampleRate,Math.round(this.buffer.duration*100)/100,Math.max(...samples.slice(0,45000))])
      return start.apply(this,args)
    }
  })
  await p.goto(process.argv[2]+'kriz.html',{waitUntil:'networkidle'})
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  for(const offline of [false,true]){
    if(offline){await p.context().setOffline(true);await p.reload({waitUntil:'domcontentloaded'})}
    await p.mouse.click(2,2)
    const result=await p.evaluate(async offline=>{
      const {reader}=await import('/js/speech.js')
      const speak=(text,rate)=>new Promise(resolve=>{
        const timer=setTimeout(()=>resolve('timeout'),48000)
        const cb=(kind)=>{clearTimeout(timer);resolve(kind)}
        reader.speak(text,{lang:'tr',rate,onend:()=>cb('ok'),onerror:()=>cb('error'),oncancel:()=>cb('cancel')})
      })
      const warm=await speak('Bugün dersimiz fen.',1.3)
      const status=await speak(offline?'Kırmızı kutunun içinde iki tane elma var.':'Bugün bir deney yapalım. Birlikte öğrenelim.',1.05)
      const cancel=speak('İkinci ölçümün sonucuna tekrar bakalım.',1)
      reader.stop()
      return {warm,status,stopped:await cancel,trace}
    },offline)
    console.log(offline?'offline':'online',result)
    assert.equal(result.warm,'ok')
    assert.equal(result.status,'ok')
    assert.equal(result.stopped,'cancel')
    assert(result.trace.includes('piper')&&!result.trace.includes('basic')&&!result.trace.includes('error'))
    assert(result.trace.filter(Array.isArray).length===(offline?2:3))
    assert(result.trace.filter(Array.isArray).every(row=>row[2]>.005))
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
