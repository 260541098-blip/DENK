import {setupVoice} from './voice.js'
import {ask} from './answers.js'
import {matchNeeds, redirectMessage} from './learning.js'
import {openTools,roleOf} from './paths.js'

const root=document.createElement('div')
root.id='guardian'
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-tools],[data-mentor-open]')
 if(!target)return
 document.querySelector('.more-menu')?.removeAttribute('open')
 if(target.dataset.mentorOpen==='teacher')openTools('20')
 else if(target.dataset.mentorOpen==='student')openTools('13')
 else openTools()
})
root.innerHTML=`
 <dialog id="bm-chat" aria-labelledby="bm-name">
 <div class="bm-top"><div><strong id="bm-name">Ders yardımcısı</strong><small>Sesli veya yazılı soru sor</small></div><button aria-label="Kapat" id="bm-close">×</button></div>
 <div id="bm-log" role="log" aria-live="polite"></div>
 <div id="bm-actions"><button id="bm-paths">Atölye</button><button id="bm-guide">Mentör</button><button id="bm-sound" aria-pressed="true">Ses açık</button><button id="bm-reset">Temizle</button></div>
 <div id="bm-line"><span role="status" id="bm-status"></span><button id="bm-stop">Durdur</button></div>
 <form id="bm-form"><button type="button" id="bm-mic" aria-label="Sesli soru sor" aria-pressed="false" title="Sesli soru sor"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/></svg></button><input maxlength="500" autocomplete="off" aria-label="Sorun" placeholder="Bir ders sorusu yaz…" required><button type="submit" aria-label="Gönder">↑</button></form>
 <small class="bm-note">Yanıtlar hatalı olabilir. Kişisel bilgi paylaşma.</small>
 </dialog>`
document.body.append(root)
const get=id=>root.querySelector('#bm-'+id)
const chat=get('chat'),log=get('log'),form=get('form'),field=form.querySelector('input'),send=form.querySelector('[type=submit]')
const voice=setupVoice(get)
let previous={},request
// Yardımcı yalnızca ilgili düğmeden açılır. 3B karakterleri yükleme.
document.addEventListener('click', e=>{
 if(!e.target.closest('[data-ask]') || chat.open)return
 document.querySelector('.more-menu')?.removeAttribute('open')
 voice.unlock()
 chat.showModal()
 field.focus()
 log.scrollTop=log.scrollHeight
})
if(!document.body.classList.contains('ogrenci')){
 const host=document.querySelector('.veli .page-head .actions, .ogretmen .page-head .actions, .index #main > .wrap')
 if(host){
  const button=document.createElement('button')
  button.type='button'
  button.className='btn btn-quiet no-print'
  button.dataset.ask=''
  button.setAttribute('aria-haspopup','dialog')
  button.textContent='Ders yardımcısı'
  if(document.body.classList.contains('index')){
   button.setAttribute('aria-label','Ders yardımcısı')
   button.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M21 11a9 9 0 0 1-13 8l-5 2 1-5A9 9 0 1 1 21 11ZM8 10h8m-8 4h5"/></svg><span>Ders yardımcısı</span>'
   document.getElementById('a11y-open').before(button)
  } else host.append(button)
 }
}
get('close').onclick=()=>chat.close()
get('paths').onclick=()=>{chat.close();openTools()}
get('guide').onclick=()=>{
 chat.close()
 const role=roleOf()
 if(role==='teacher')openTools('20')
 else if(role==='student')location.href='/ogrenci.html#mentor'
 else if(role==='parent')openTools('21')
 else location.href='/?rol=student'
}
if(roleOf()==='parent')get('guide').textContent='Ev etkinliği'
if(roleOf()==='guest'){
 get('paths').hidden=true
 get('guide').textContent='Öğrenci girişi'
}
function message(text,own=false){
 const div=document.createElement('div')
 div.className=own?'bm-message bm-own':'bm-message'
 if(own)div.setAttribute('translate','no')
 div.textContent=text
 log.append(div)
 log.scrollTop=log.scrollHeight
 return div
}
function reset(){
 voice.stop()
 request?.abort();request=null;previous={}
 log.replaceChildren();field.value='';send.disabled=false;get('mic').disabled=false
 message('Merhaba! Mikrofona dokunup sorunu söyle. İstersen yazarak da sorabilirsin.')
 const choices=document.createElement('div')
 choices.className='bm-samples'
 for(const text of ['Gökkuşağı nasıl oluşur?','Kesirleri örnekle anlat','18 × 4']){
   const b=document.createElement('button')
   b.textContent=text
   b.onclick=()=>{if(!request){field.value=b.textContent;form.requestSubmit()}}
   choices.append(b)
 }
 log.append(choices)
}
reset()
get('reset').onclick=()=>{reset();field.focus()}
form.onsubmit=async e=>{
 e.preventDefault()
 const question=field.value.trim()
 if(!question||request)return
 if(roleOf()==='student'){
   const support=matchNeeds(question)
   const requestHelp=support.ids.length && (document.documentElement.lang!=='tr'||/istiyor|zorlan|kucuk|küçük|takip edem|kaçırıyor|kaciriyor|okuyam|büyüt|buyut|basamıyor|karıştırıyor|dağılıyor|duyamıyor|sesli oku|altyazı|yeterli değil/i.test(question.toLocaleLowerCase('tr-TR')))
   if(support.health||requestHelp){
     voice.stop();previous={};field.value=''
     log.querySelector('.bm-samples')?.remove()
     const reply=message(support.health?redirectMessage:'Buna uygun öğrenme ayarlarını birlikte seçebiliriz. Sen onaylayınca uygulanır.')
     const btn=document.createElement('button')
     btn.textContent='Öğrenme profilimi aç'
     btn.onclick=()=>{chat.close();document.dispatchEvent(new CustomEvent('denk:profile',{detail:support}))}
     reply.append(btn);log.scrollTop=log.scrollHeight;btn.focus();voice.speak(reply.firstChild.textContent)
     return
   }
 }
 voice.stop();voice.unlock();voice.mode('thinking')
 get('mic').disabled=true
 log.querySelector('.bm-samples')?.remove()
 field.value='';send.disabled=true
 message(question,true)
 const reply=message('Düşünüyorum…')
 reply.classList.add('bm-wait')
 const controller=new AbortController()
 request=controller
 try{
   const {text:answer,source}=await ask(question,previous,controller.signal)
   const text=answer.replaceAll('Bronz Muhafız','Ders yardımcısı')
   if(controller.signal.aborted)return
   previous={lastQ:question,lastA:text}
   reply.textContent=text
   const meta=document.createElement('small')
   meta.textContent=source
   reply.append(meta)
   const listen=document.createElement('button')
   listen.textContent='Dinle'
   listen.onclick=()=>voice.speak(text,true)
   reply.append(listen)
   voice.mode('idle')
   if(chat.open)voice.speak(text)
 }catch{if(request===controller)voice.mode('idle');reply.textContent='Yanıt alınamadı. Tekrar dene.'}
 finally{
   if(request===controller){
     request=null;reply.classList.remove('bm-wait');send.disabled=false;get('mic').disabled=false
     log.scrollTop=log.scrollHeight
   }
 }
}
chat.onclose=()=>voice.stop()
window.addEventListener('pagehide',reset)
if(document.querySelector('.ogrenci .more-pop')){
 const workshop=document.createElement('button')
 workshop.className='btn btn-quiet'
 workshop.dataset.tools=''
 workshop.textContent='Etkinliklerim'
 document.querySelector('.more-pop').prepend(workshop)
}
