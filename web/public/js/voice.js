// The public demo has no audio upload endpoint. Use on-device recognition only.
import {tts} from './common.js'
export function setupVoice(get){
 const form=get('form'),field=form.querySelector('input,textarea'),mic=get('mic'),audio=get('sound'),status=get('status')
 const state={mode:'idle',level:()=>0}
 let active=false,enabled=true,rec,timer
 function mode(name,msg=''){
   state.mode=name
   status.textContent=msg
   mic.setAttribute('aria-pressed',String(name==='listening'))
   mic.setAttribute('aria-label',name==='listening'?'Kaydı bitir':'Sesli soru sor')
   get('chat').dataset.mode=name
 }
 function release(){
   clearTimeout(timer)
   if(rec){
     const previous=rec
     rec=null
     previous.abort()
   }
 }
 function stop(){
   release()
   if(active)tts.stop()
   active=false
   mode('idle')
 }
 audio.onclick=()=>{
   enabled=!enabled
   audio.setAttribute('aria-pressed',String(enabled))
   audio.textContent=enabled?'Ses açık':'Ses kapalı'
   if(!enabled&&active)stop()
   if(enabled)tts.unlock()
 }
 get('stop').onclick=stop
 function speak(text,manual=false){
   if(!manual&&!enabled)return
   stop()
   mode('preparing','Ses hazırlanıyor…')
   active=true
   const finish=(msg='')=>{active=false;mode('idle',msg)}
   tts.speak(text,{
     onstart:()=>mode('speaking','Konuşuyorum'),
     onend:()=>finish(),oncancel:()=>finish(),
     onerror:()=>finish('Ses oynatılamadı. Bağlantını kontrol edip yeniden dene.')
   })
 }
 function unavailable(){
   release()
   field.focus()
   mode('idle','Bu cihazda yerel ses tanıma hazır değil. Klavyenin mikrofonunu kullanabilir veya sorunu yazabilirsin.')
 }
 mic.onclick=async()=>{
   if(rec&&state.mode==='listening'){rec.stop();mode('recognizing','Soruyu yazıya çeviriyorum…');return}
   if(rec||state.mode==='thinking')return
   stop()
   tts.stop()
   tts.unlock()
   const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
   if(!Recognition||!('processLocally' in Recognition.prototype))return unavailable()
   try{
     const local=rec=new Recognition()
     local.processLocally=true
     local.lang=({tr:'tr-TR',ar:'ar-SA',fr:'fr-FR',de:'de-DE',en:'en-US'})[document.documentElement.lang]||'tr-TR'
     mode('permission','Mikrofon izni bekleniyor…')
     if(Recognition.available){
       const result=await Recognition.available({langs:[local.lang],processLocally:true})
       if(rec!==local)return
       if(result!=='available')return unavailable()
     }
     local.onstart=()=>{
       if(rec!==local)return
       mode('listening','Dinliyorum… Bitirmek için mikrofona dokun.')
       timer=setTimeout(()=>{if(rec===local)stop()},20000)
     }
     local.onresult=e=>{
       const text=e.results[0]?.[0]?.transcript?.trim()
       if(rec!==local||!text)return
       release()
       mode('idle')
       field.value=text.slice(0,500)
       form.requestSubmit()
     }
     local.onerror=e=>{
       if(rec!==local)return
       if(e.error==='language-not-supported'||e.error==='service-not-allowed')return unavailable()
       release()
       mode('idle',e.error==='not-allowed'?'Mikrofon iznini açıp tekrar dene.':'Soru anlaşılmadı. Tekrar söyleyebilir veya yazabilirsin.')
     }
     local.onend=()=>{if(rec===local){clearTimeout(timer);rec=null;mode('idle','Soru anlaşılmadı. Tekrar söyleyebilir veya yazabilirsin.')}}
     local.start()
   }catch{unavailable()}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {state,stop,speak,mode,unlock:tts.unlock}
}
