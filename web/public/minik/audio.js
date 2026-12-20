import {reader} from '/js/speech.js'
import {translate,tabLanguage} from '/js/i18n.js'
const locale=tabLanguage()
export const soundPath='/minik/sound'+(['ar','en','de','fr'].includes(locale)?'-'+locale:'')+'.json'
let pack,context,playing,seq=0,button
const notice=text=>{document.getElementById('notice').textContent=text}
export function stop(){
 seq++
 if(button){button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Tekrar dinle');button=null}
 if(playing){playing.onended=null;try{playing.stop()}catch{}playing=null}
 reader.stop()
 notice('')
}
export function prime(){
 try{
   context??=new AudioContext()
   if(context.state==='suspended')context.resume().catch(()=>{})
 }catch{}
}
export function preload(){
 if(!pack)pack=fetch(soundPath).then(async r=>{
  if(!r.ok)throw Error()
  if(window.caches&&navigator.serviceWorker&&!navigator.serviceWorker.controller){
   try{await (await caches.open('esit-sinif-shell-v67')).put(soundPath,r.clone())}catch{}
  }
  const data=await r.json()
  if(document.documentElement.dataset.saver==='on')window.dispatchEvent(new Event('mini-sound'))
  return data
 }).catch(()=>{pack=null;return null})
 return pack
}
export async function speak(lines,el){
 stop();prime()
 const id=seq
 button=el
 button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Sesi durdur')
 const fallback=()=>{
  if(id!==seq)return
  window.dispatchEvent(new Event('mini-silent'))
  const text=lines.map(x=>x[0]==='@'?document.getElementById('extra')?.textContent:translate(x,locale)).join(' ')
  const done=()=>{if(id===seq)stop()}
  reader.speak(text,{lang:locale,rate:.88,onend:done,oncancel:done,onerror:()=>{
    if(id===seq){stop();notice('Ses açılamadı. Tekrar dinlemek için hoparlöre dokun.')}
  }})
 }
 try{
  const sounds=await preload()
  if(!sounds||!context)throw Error()
  if(id!==seq)return
  const audio=await Promise.all(lines.map(line=>context.decodeAudioData(Uint8Array.from(atob(sounds[line]),x=>x.charCodeAt(0)).buffer)))
  if(context.state!=='running')await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(reject,1300))])
  function next(){
   if(id!==seq)return
   playing=null
   if(!audio.length){stop();return}
   const source=context.createBufferSource()
   source.buffer=audio.shift()
   source.connect(context.destination);source.onended=next
   playing=source;source.start()
  }
  next()
 }catch{fallback()}
}
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
