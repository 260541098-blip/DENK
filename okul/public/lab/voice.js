import {reader,paced} from '/js/speech.js'
import {translate,loadPack} from '../js/i18n.js'
// The recordings are per experiment and requested only after pressing Listen.
let current,context,reading,voices=new Map()
export function quiet(){
 const old=reading
 reading=null
 if(old)old.setAttribute('aria-pressed','false')
 if(current){current.onended=null;current.stop();current=null}
 reader.stop()
}
async function sounds(id){
 const path='/lab/sesler/'+id+'.json'
 const r=await fetch(path)
 if(!r.ok)throw Error()
 if(window.caches&&!navigator.serviceWorker?.controller){
  try{await (await caches.open('esit-sinif-shell-v67')).put(path,r.clone())}catch{}
 }
 return r.json()
}
export async function play(id,lines,btn,notice){
 const was=btn===reading
 quiet()
 if(was)return
 reading=btn
 btn.setAttribute('aria-pressed','true')
 notice.textContent=''
 let rate=1
 try{rate=Math.max(.6,Math.min(1.6,Number(JSON.parse(localStorage.getItem('es_a11y')||'{}')?.rate)||1))}catch{}
 const done=()=>{if(reading===btn)quiet()}
 const failure=()=>{if(reading===btn){done();notice.textContent='Ses açılamadı. İlk dinleme için internete bağlan veya cihazına Türkçe ses ekle.'}}
 const token=Symbol()
 btn.playId=token
 const active=()=>reading===btn&&btn.playId===token
 try{
  const lang=document.documentElement.lang
  if(lang!=='tr'){
   await loadPack()
   if(!active())return
   reader.speak(lines.map(line=>translate(line,lang)).join('. '),{lang,rate,onend:done,oncancel:done,onerror:failure})
   return
  }
  context??=new AudioContext()
  if(context.state!=='running')await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(reject,1600))])
  if(!voices.has(id))voices.set(id,sounds(id).catch(e=>{voices.delete(id);throw e}))
  const clips=await voices.get(id)
  const queue=await Promise.all(lines.map(text=>context.decodeAudioData(Uint8Array.from(atob(clips[text]),c=>c.charCodeAt(0)).buffer)))
  function next(){
   if(!active())return
   current=null
   if(!queue.length)return done()
   current=context.createBufferSource()
   current.buffer=paced(context,queue.shift(),rate)
   current.connect(context.destination)
   current.onended=next;current.start()
  }
  next()
 }catch{
  if(!active())return
  reader.speak(lines.join('. '),{lang:'tr',rate,onend:done,oncancel:done,onerror:failure})
 }
}
window.addEventListener('pagehide',quiet)
