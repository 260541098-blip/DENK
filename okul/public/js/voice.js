import {tts} from './common.js'
export function setupVoice(get){
 const field=get('form').querySelector('input,textarea'),mic=get('mic'),audio=get('sound'),status=get('status')
 const state={mode:'idle',level:()=>0}
 let ctx,capture,stream,timer,revision=0,active=false,enabled=true
 const headers=()=>{try{return {'x-denk-session':sessionStorage.getItem('es_tab_session')||''}}catch{return {}}}
 function mode(name,msg=''){
   state.mode=name
   status.textContent=msg
   mic.setAttribute('aria-pressed',String(name==='listening'))
   mic.setAttribute('aria-label',name==='listening'?'Kaydı bitir':'Sesli soru sor')
   get('chat').dataset.mode=name
 }
 function unlock(){
   tts.unlock()
   if(!window.AudioContext)return
   ctx??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function release(){
   clearTimeout(timer)
   if(capture){capture.port.onmessage=null;capture.disconnect();capture=null}
   stream?.getTracks().forEach(t=>t.stop());stream=null
 }
 function stop(){
   revision++
   release()
   if(active)tts.stop()
   active=false
   mode('idle')
 }
 function toggle(){
   enabled=!enabled
   audio.setAttribute('aria-pressed',String(enabled))
   audio.textContent=enabled?'Ses açık':'Ses kapalı'
   if(!enabled&&['speaking','preparing'].includes(state.mode))stop()
   else if(enabled)unlock()
 }
 audio.onclick=toggle
 get('stop').onclick=stop
 async function speak(text,manual=false){
   if(!manual&&!enabled)return
   stop();unlock()
   const id=revision
   mode('preparing','Ses hazırlanıyor…')
   const lang=document.documentElement.lang||'tr'
   active=true
   const finish=(msg='')=>{if(id===revision){active=false;mode('idle',msg)}}
   tts.speak(text,{
     lang,voice:'dfki',
     onstart:()=>{if(id===revision)mode('speaking','Konuşuyorum')},
     onend:()=>finish(),oncancel:()=>finish(),
     onerror:()=>finish('Ses oynatılamadı. Bağlantını kontrol edip yeniden dene.')
   })
 }
 async function transcribe(id,offline,raw){
         const reader=offline.createBufferSource()
         reader.buffer=raw;reader.connect(offline.destination);reader.start()
         const data=(await offline.startRendering()).getChannelData(0)
         if(id!==revision)return
         const pcm=Int16Array.from(data,n=>Math.round(Math.max(-1,Math.min(1,n))*32767))
         const r=await fetch('/api/listen',{method:'POST',headers:{...headers(),'Content-Type':'application/octet-stream'},body:pcm,signal:AbortSignal.timeout(23000)})
         const result=await r.json()
         if(id!==revision)return
         if(!result.text)throw Error()
         field.value=result.text.slice(0,500)
         mode('idle')
         get('form').requestSubmit()
 }
 function audioFile(id){
   const file=document.createElement('input')
   file.type='file';file.accept='audio/*';file.setAttribute('capture','user')
   file.onchange=async()=>{
     const item=file.files[0]
     if(!item||id!==revision)return
     if(item.size>6*1024*1024){mode('idle','En fazla 20 saniyelik kısa bir kayıt seç.');return}
     try{
       const raw=await ctx.decodeAudioData(await item.arrayBuffer())
       if(id!==revision)return
       if(raw.duration>21){mode('idle','20 saniyeden kısa bir kayıt seç.');return}
       mode('recognizing','Soruyu yazıya çeviriyorum…')
       await transcribe(id,new OfflineAudioContext(1,Math.ceil(raw.duration*16000),16000),raw)
     }catch{if(id===revision)mode('idle','Kayıt anlaşılamadı. WAV veya MP3 biçiminde kısa bir ses kaydı dene.')}
   }
   file.click()
 }
 async function listen(){
   if(state.mode==='listening'){finish();return}
   if(['recognizing','thinking','permission'].includes(state.mode))return
   stop();unlock()
   const id=revision
   if(!navigator.mediaDevices?.getUserMedia||!ctx?.audioWorklet){
     if(ctx){mode('idle','Canlı mikrofon için HTTPS gerekir. Kısa bir ses kaydı seçebilirsin.');audioFile(id)}
     else mode('idle','Tarayıcın sesli girişi desteklemiyor.')
     return
   }
   mode('permission','Mikrofon izni bekleniyor…')
   try{
     const input=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})
     if(id!==revision){input.getTracks().forEach(t=>t.stop());return}
     stream=input
     await ctx.audioWorklet.addModule('/js/pcm.js')
     if(id!==revision)return
     capture=new AudioWorkletNode(ctx,'pcm-input',{numberOfOutputs:0})
     ctx.createMediaStreamSource(stream).connect(capture)
     const chunks=[]
     let length=0,voiced=0,silence=0
     mode('listening','Dinliyorum… Bitirmek için mikrofona dokun.')
     capture.port.onmessage=({data})=>{
       if(id!==revision||!capture)return
       chunks.push(data);length+=data.length
       let energy=0
       for(const v of data)energy+=v*v
       if(Math.sqrt(energy/data.length)>.016){voiced+=data.length;silence=0}else silence+=data.length
       if(voiced>ctx.sampleRate*.25&&silence>ctx.sampleRate*1.35)finish()
     }
     finish=async()=>{
       if(!capture)return
       release()
       mode('recognizing','Soruyu yazıya çeviriyorum…')
       try{
         if(length<ctx.sampleRate*.3)throw Error()
         const offline=new OfflineAudioContext(1,Math.ceil(length*16000/ctx.sampleRate),16000)
         const raw=offline.createBuffer(1,length,ctx.sampleRate)
         chunks.forEach((v,i)=>raw.copyToChannel(v,0,i*v.length))
         await transcribe(id,offline,raw)
       }catch{if(id===revision)mode('idle','Soru anlaşılmadı. Tekrar söyleyebilir veya yazabilirsin.')}
     }
     timer=setTimeout(()=>finish(),20000)
   }catch(e){
     if(id!==revision)return
     release()
     mode('idle',e.name==='NotAllowedError'?'Mikrofon iznini açıp tekrar dene.':'Mikrofon açılamadı. Cihaz ayarlarını kontrol et.')
   }
 }
 let finish=()=>{}
 mic.onclick=listen
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {state,stop,speak,mode,unlock}
}
