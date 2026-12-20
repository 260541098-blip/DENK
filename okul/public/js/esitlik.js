import {translate,loadPack} from './i18n.js'
import {api,esc,tts,icon,getTabToken} from './common.js'
import {arabicCard,audioId} from './arabic-cards.js'
import {readyCard,instructions,courseName} from './card-languages.js'
const modal=document.createElement('dialog')
modal.id='equal-card'
modal.setAttribute('aria-labelledby','equal-heading')
document.body.append(modal)
let version=0,stopVoice=()=>{}
modal.addEventListener('close',()=>{version++;stopVoice()})
function speakButton(button,lang,text,path,notice,recording){
 let active=true,url,audio
 const stop=()=>{
  active=false
  audio?.pause()
  if(url)URL.revokeObjectURL(url)
  tts.stop()
  button.setAttribute('aria-pressed','false')
  button.innerHTML=icon('sound')+'Dinle'
 }
 const fail=()=>{if(active){stop();notice.textContent='Bu dilde ses alınamadı. Metni kaydedebilirsin.'}}
 const browser=()=>tts.speak(text,{lang,onend:()=>{if(active)stop()},oncancel:stop,onerror:fail})
 stopVoice=stop
 button.setAttribute('aria-pressed','true')
 button.innerHTML=icon('close')+'Durdur'
 tts.unlock()
 if(!recording&&lang==='tr')return browser()
 const request=recording?fetch('/dil/ses/'+recording+'.mp3'):fetch(path,{method:'POST',headers:{'Content-Type':'application/json','x-denk-session':getTabToken()},body:JSON.stringify({action:'speak',lang,text})})
 request
 .then(r=>{if(!r.ok)throw Error();return r.blob()})
 .then(blob=>{
  if(!active)return
  url=URL.createObjectURL(blob)
  audio=new Audio(url)
  audio.onended=()=>{if(active)stop()}
  return audio.play()
 }).catch(()=>{if(active)browser()})
}
document.addEventListener('click',async e=>{
 const opener=e.target.closest('[data-equal]')
 if(!opener||modal.open)return
 const role=opener.dataset.equal,path='/api/'+role+'/esitlik'
 const post=body=>api(path,{method:'POST',body})
 const id=++version
 modal.innerHTML=`<header><h2 id="equal-heading">Yapay zekâ ile eşit erişim</h2><button type="button" class="btn btn-quiet" aria-label="Kapat" autofocus>${icon('close')}</button></header><div class="eq-content">Ders kartları açılıyor…</div>`
 const $=selector=>modal.querySelector(selector)
 $('header button').onclick=()=>modal.close()
 modal.showModal()
 let cards,profile
 try{
  const [list,r]=await Promise.all([fetch('/esitlik.json').then(r=>r.json()),post({action:'suggest',child:opener.dataset.child}),document.documentElement.lang==='tr'?null:loadPack()])
  cards=list;profile=r.data||{}
 }catch{if(id===version)$('.eq-content').textContent='Kartlara ulaşılamadı. Okul ağına bağlanıp tekrar deneyin.';return}
 if(id!==version)return
 const labels={student:'Bana farklı anlat',teacher:'Ders taslağı hazırla',parent:'Ev etkinliği hazırla'}
 $('.eq-content').innerHTML=`<div class="eq-grid">
 <label>Sınıf<select class="input" id="eq-grade"></select></label>
 <label>Ders<select class="input" id="eq-lesson"></select></label>
 <label>Konu<select class="input" id="eq-topic"></select></label>
 </div><div class="eq-note"><p id="eq-why" class="hint"></p><button type="button" class="link-btn" id="eq-remember" hidden>Sınıfım olarak kaydet</button><button type="button" class="link-btn" id="eq-reset" hidden>Öneriye dön</button></div>
 <div class="equal-options"><label>Dil ve ses<select class="input" id="eq-lang"><option value="tr">Türkçe</option><option value="en">English</option><option value="ar">العربية</option><option value="de">Deutsch</option><option value="fr">Français</option></select></label>
 <label>Anlatım<select class="input" id="eq-mode"><option value="simple">Sade anlatım</option><option value="words">Kavram ve örnek</option><option value="oral">Sözlü etkinlik</option></select></label>
 <button type="button" class="btn btn-primary" id="eq-go">${icon('live')}${labels[role]}</button></div>
 <p role="status" id="eq-status"></p><article></article><footer></footer>`
 const grade=$('#eq-grade'),lesson=$('#eq-lesson'),topic=$('#eq-topic'),mode=$('#eq-mode'),lang=$('#eq-lang'),go=$('#eq-go'),status=$('#eq-status'),save=$('#eq-remember')
 const ui=document.documentElement.lang
 lang.value=ui
 if(!lang.value)lang.value='tr'
 const local=(s)=>translate(s,ui)
 if(role==='parent')mode.value='oral'
 let revision=0,timer
 const fill=(el,items,preferred)=>{
  el.replaceChildren(...items.map(([v,t])=>new Option(t,v)))
  if(items.some(([v])=>v===preferred))el.value=preferred
 }
 const rows=()=>cards.map((c,i)=>({...c,i})).filter(c=>c.grade===+grade.value)
 const picks=()=> (profile.suggestions||[]).filter(r=>cards[r.index]?.grade===+grade.value)
 function subjects(){
  const lessons=[...new Set(rows().map(c=>c.lesson))].sort((a,b)=>a.localeCompare(b,'tr'))
  fill(lesson,lessons.map(l=>[l,l]),cards[picks()[0]?.index]?.lesson||profile.lesson)
  topics()
 }
 function topics(){
  const rec=picks().find(r=>cards[r.index].lesson===lesson.value)
  fill(topic,rows().filter(c=>c.lesson===lesson.value).map(c=>[c.i,c.topic]),rec?.index)
  update()
 }
 function explain(){
  const rec=picks().find(r=>r.index===+topic.value)
  const why=$('#eq-why')
  save.hidden=role!=='student'||profile.grade===+grade.value
  $('#eq-reset').hidden=profile.index==null||+topic.value===profile.index
  if(rec){
   const reason=[rec.wrong&&rec.wrong+' yanlış',rec.blank&&rec.blank+' boş',rec.partial&&rec.partial+' kısmen doğru'].filter(Boolean).join(' · ')
   why.textContent=role==='teacher'?({ar:'مراجعة مقترحة لعدد من الطلاب يبلغ '+rec.people,en:'Suggested review for '+rec.people+' students',de:'Wiederholung für '+rec.people+' Lernende',fr:'Révision proposée pour '+rec.people+' élèves',tr:rec.people+' öğrenci için tekrar önerisi'})[ui]:'Tekrar önerisi · '+reason
  }else why.textContent=!save.hidden?'Başka bir sınıfa göz atıyorsun.':profile.grade?'Serbest çalışma':'Sınıf ve ders seçerek başla.'
 }
 function display(v,ai){
  stopVoice()
  const c=cards[topic.value],l=lang.value
  const [title,explanation,example,question]=v
  const prompt=instructions[l][mode.value==='oral'?2:role==='teacher'?4:role==='parent'?3:mode.selectedIndex]
  const lines=[explanation,example,prompt,question]
  const dir=l==='ar'?'rtl':'ltr'
  $('article').innerHTML=`<div lang="${l}" dir="${dir}"><h3>${esc(title)}</h3>
   ${role==='teacher'?`<textarea aria-label="${esc(local('Düzenlenebilir taslak'))}"  class="input" rows="6" maxlength="1550">${esc(lines.join('\n\n'))}</textarea>`:lines.map(t=>`<p>${esc(t)}</p>`).join('')}
   </div>${l!=='tr'||ai&&!c.practice?`<details><summary>Türkçe kartı göster</summary><p lang="tr" dir="ltr">${esc(c.fact)} ${esc(c.example)} ${esc(c.ask)}</p></details>`:''}`
  const full=()=>title+'\n\n'+($('textarea')?.value??lines.join('\n\n'))
  $('footer').innerHTML=`<button type="button" class="btn btn-quiet" id="eq-play" aria-pressed="false">${icon('sound')}Dinle</button><button type="button" class="btn btn-secondary" id="eq-save">Çevrimdışı kaydet</button>`
  $('#eq-play').onclick=()=>{
   const on=$('#eq-play').getAttribute('aria-pressed')==='true'
   stopVoice()
   if(!on){
    const recorded=l==='ar'&&!ai&&v===arabicCard(c)&&(!$('textarea')||$('textarea').value===lines.join('\n\n'))
    speakButton($('#eq-play'),l,full(),path,status,recorded?audioId(c):null)
   }
  }
  if($('textarea'))$('textarea').oninput=()=>stopVoice()
  $('#eq-save').onclick=()=>{
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob(['\ufeff'+full()+'\n\nDenk • '+(ai?'AI':({tr:'Ders kartı',ar:'بطاقة درس',en:'Lesson card',fr:'Fiche de cours',de:'Lernkarte'})[l])],{type:'text/plain;charset=utf-8'}))
   link.download='Denk - '+c.grade+' - '+courseName(c.lesson,l)+' - '+l+'.txt'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  }
 }
 async function generate(){
  clearTimeout(timer)
  const current=++revision
  go.disabled=true
  if($('textarea'))$('textarea').readOnly=true
  status.textContent='Yerel yapay zekâ kartı hazırlıyor…'
  const {data}=await post({index:Number(topic.value),mode:mode.value,lang:lang.value})
  if(id!==version||current!==revision)return
  go.disabled=false
  if(data?.result){
   const r=data.result
   display([r.title,r.explanation,r.example,r.question],true)
   status.textContent='Yapay zekâ taslağı · Bilgileri kontrol edin.'
  }else{
   if($('textarea'))$('textarea').readOnly=false
   status.textContent='Hazır kart açık. Yerel model bağlanamadı.'
  }
 }
 function update(){
  clearTimeout(timer);revision++;stopVoice();explain()
  for(const field of [grade,lesson,topic]){
   const ar=lang.value==='ar'
   field.dir=ar?'rtl':'ltr';field.lang=lang.value
   for(const o of field.options){
    o.dataset.src??=o.text
    const title=courseName(o.dataset.src,lang.value)
    if(o.text!==title)o.text=title
   }
  }
  const card=cards[topic.value],ready=readyCard(card,lang.value)
  $('article').replaceChildren();$('footer').replaceChildren()
  go.disabled=false
  if(ready){
   display(ready,false)
   status.textContent=card.practice?'Hazır alıştırma · Konuya özel anlatım için yapay zekâyı kullanın.':'Hazır ders kartı'
  }else status.textContent='Seçilen dilde kart hazırlanıyor…'
  if(card.practice&&lang.value==='tr'){
   timer=setTimeout(()=>{if(id===version)generate()},600)
   if($('textarea'))$('textarea').oninput=()=>{clearTimeout(timer);stopVoice()}
  }
 }
 function reset(){
  fill(grade,Array.from({length:8},(_,i)=>[i+1,(i+1)+'. sınıf']),profile.grade)
  subjects()
 }
 save.onclick=async()=>{
  save.disabled=true
  const r=await post({action:'grade',grade:+grade.value})
  save.disabled=false
  if(id!==version)return
  if(r.status!==200){status.textContent='Sınıf kaydedilemedi.';return}
  profile=r.data;reset()
 }
 $('#eq-reset').onclick=reset
 grade.onchange=subjects;lesson.onchange=topics
 topic.onchange=mode.onchange=lang.onchange=update
 go.onclick=generate
 reset()
})
