// node tests/audio.cjs http://127.0.0.1:8231/ [offline] · Playwright Chromium
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const offlineMode=process.argv[3]==='offline'
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
 try{
 const p=await b.newPage({serviceWorkers:offlineMode?'allow':'block'})
 await p.route("**/denk-sync",r=>r.abort())
 p.on("pageerror",e=>console.log("ERROR",e))
 p.on("console",m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
 await p.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{value:undefined})})
 await p.goto(new URL(offlineMode?'kriz.html':'/',process.argv[2]).href,{waitUntil:'networkidle'})
 await p.mouse.click(10,200)
 if(offlineMode){
   await p.evaluate(()=>navigator.serviceWorker.ready)
   await p.waitForFunction(()=>navigator.serviceWorker.controller)
 }
 for(const offline of offlineMode?[false,true]:[false]){
 if(offline){await p.context().setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.mouse.click(10,200)}
 const rows=await p.evaluate(async(useCommon)=>{
 const r=useCommon?(await import('/js/common.js')).tts:(await import('/js/speech.js')).reader
 const old=AudioBufferSourceNode.prototype.start
 const played=[]
 AudioBufferSourceNode.prototype.start=function(...args){
   const meter=this.context.createAnalyser()
   this.connect(meter)
   const samples=new Float32Array(meter.fftSize)
   const row={state:this.context.state,duration:this.buffer.duration,max:0,ended:false}
   played.push(row)
   const t=setInterval(()=>{meter.getFloatTimeDomainData(samples);row.max=Math.max(row.max,...samples)},25)
   this.addEventListener('ended',()=>{clearInterval(t);row.ended=true})
   return old.apply(this,args)
 }
 for(const [lang,text] of [['tr','Merhaba. Sesli okuma hazır.'],['tr','Bugün dersimiz fen.'],['ar','مرحبا يا صديقي'],['en','Hello my friend.'],['de','Guten Tag!'],['fr','Bonjour les enfants.'],['ku','Silav']]){
  const result=await new Promise(resolve=>{
   const timer=setTimeout(()=>resolve('timeout'),18000)
   const finish=event=>{clearTimeout(timer);resolve(event)}
   r.speak(text,{lang,rate:1.4,onend:()=>finish('ok'),onerror:()=>finish('fail')})
  })
  if(result!=='ok')return {lang,result,played}
  played.at(-1).lang=lang
 }
 await new Promise(resolve=>setTimeout(resolve,50))
 return played
 },!offlineMode)
 console.log(offline?'offline':'online',JSON.stringify(rows))
 assert.equal(rows.length,7)
 assert(rows.every(r=>r.state==='running'&&r.max>.001&&r.ended))
 }
 }finally{await b.close()}
})()
