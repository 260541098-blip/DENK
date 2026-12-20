import {reader} from './speech.js'
import {applyLook,bookLook,illustration,symbol} from './study-look.js'
import {lessons,plan} from './lessons.js'
import {stored,create,restore,unlock,add,snapshot,sync,codeText,token} from './kriz-store.js'
const $=id=>document.getElementById(id)
const view=$('view'), teacher=new URLSearchParams(location.search).get('rol')==='ogretmen'
const params=new URLSearchParams(location.search)
const gradeHint=Number(params.get('sinif'))
const goBack=teacher?'/ogretmen.html':params.get('rol')==='ogrenci'?'/ogrenci.html':'/'
$('back').href=$('exit').href=goBack
$('read').setAttribute('aria-label','Okuma ayarları')
const help=['Konuyu birlikte tekrar edebilir miyiz?','Bağlantım sık sık kesiliyor.','Ödev için ek süreye ihtiyacım var.','Benimle iletişime geçebilir misiniz?']
const replies=['Çalışmanı gördüm. Emeğine sağlık!','Gerekçeyi okuyup soruyu yeniden dene.','Bir sonraki derste birlikte tekrar edelim.','Ek süre kullanabilirsin. Hazır olduğunda devam et.','İletişim isteğini gördüm. Sana okul kanalından ulaşacağım.']
const art=`<svg class="art" aria-hidden="true" viewBox="0 0 155 135"><path fill="#c9c2fa" d="M15 86a62 55 0 1 0 124 0a62 55 0 1 0-124 0"/><path fill="#ffc55b" d="M22 31l5 10 11 3-11 4-5 11-4-11-12-4 12-3zM134 7l4 9 10 4-10 3-4 10-3-10-10-3 10-4z"/><g stroke="#3c356c" stroke-width="3" stroke-linejoin="round"><path fill="#ffcb79" d="M43 47C33 28 60 9 69 34Q82 31 92 35C106 9 132 31 118 50Q134 95 83 97Q29 96 43 47Z"/><path fill="#fff2d7" d="M66 76q10-25 29-5l1 11-28 1Z" stroke="none"/><path d="M61 58v4m40-4v4M77 69q3 7 7 0z" fill="#3c356c" stroke-linecap="round"/><path fill="#725be1" d="M77 125Q56 112 23 114L17 71Q47 67 77 82Z"/><path fill="#35b99f" d="M77 125Q104 111 134 114l6-43q-32-5-63 11Z"/><path fill="#ffcb79" d="M34 88c-26-21-29 22 0 13q8-6 0-13M124 88c26-21 29 22 0 13q-8-6 0-13"/></g><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M45 87l17 5M45 96l17 5m32-9 18-6m-18 15 18-6"/></svg>`
let book=null,screen='',busy=null,confirmed=false,networkError='',answering=null
let look,delay,checkAt=0
function stylePage(){
  look=bookLook(book&&!teacher?book.key:'')
  applyLook(look)
}
const friend=()=>illustration(look,art)
const online=()=>navigator.onLine!==false
const stamp=at=>new Date(at).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function warn(msg=''){
  $('alert').textContent=msg
  if(msg)$('alert').scrollIntoView({block:'nearest'})
}
function render(name,content,focus=true){
  screen=name;warn()
  reader.stop()
  view.dataset.screen=name
  view.innerHTML=content
  for(const summary of view.querySelectorAll('details>summary')){
    const id=summary.parentElement.id;const icon=symbol(id==='create-box'?'new':id==='restore-box'?'restore':id)
    if(icon)summary.insertAdjacentHTML('afterbegin','<span class="topic-icon">'+icon+'</span>')
  }
  const h=view.querySelector('h1')
  if(h&&focus){h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0)}
  $('lock').hidden=!book
  $('role').textContent=(teacher?'Öğretmen':'Kriz modu')+(book?' · Defter '+(teacher ? book.key : snapshot(book).tutor).slice(-4):'')
  status()
}
function status(){
  const n=book&&!teacher?snapshot(book).pending.length:0
  const set=(id,value)=>{const el=$(id);if(el&&el.textContent!==value)el.textContent=value}
  const text=!online()?'Çevrimdışı':networkError?'Bağlantı bekleniyor':!book?'Çevrimiçi':busy&&(!confirmed||n)?'Eşitleniyor':confirmed?'Eşitlendi':'Bu cihazda'
  set('net',text+(n?' · '+n+' bekliyor':''))
  $('net').classList.toggle('off',!!n||!online()||!!networkError)
  if($('transfer'))$('transfer').textContent=n?'Kayıtlar bu cihazda. Bu ekran açıkken bağlantı gelince otomatik gönderilir.':networkError||(!confirmed?'Bağlantı kurulduğunda geçmişin güncellenir.':'')
  if($('sync'))$('sync').disabled=!!busy
  set('saved',n?'Yanıtın cihazında. Gönderim bekliyor.':'Yanıtın defterine teslim edildi.')
}
const dateField=(n,id='absence')=>`<label>Kaç gün ara?<input id="${id}" required type="number" inputmode="numeric" min="0" max="365" value="${n}"></label>`
const pinField=(id,label)=>`<label>${label}<input id="${id}" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" placeholder="6 rakam" minlength="6" maxlength="6" required></label>`
const keyField=(id,label)=>`<label>${label}<input id="${id}" type="text" spellcheck="false" autocomplete="off" autocapitalize="characters" maxlength="36" placeholder="24 harf ve rakam" required></label>`
function form(id,fn){
  $(id).onsubmit=async e=>{
    e.preventDefault()
    const button=e.currentTarget.querySelector('button')
    button.disabled=true
    try{warn();await fn()}catch(e){warn(e.message)}
    finally{button.disabled=false}
  }
}
addEventListener('pageshow',()=>stylePage())
addEventListener('storage',e=>{if(e.key?.startsWith('denk-colors-v1:')||e.key?.startsWith('denk-skin-v1:')||e.key?.startsWith('denk-pet-v1:')){
  stylePage()
  const companion=view.querySelector('.companion')
  if(companion)companion.outerHTML=friend()
}})
function enter(next){
  book=next;stylePage();networkError='';confirmed=false;answering=null
  dashboard();refresh()
}
function start(focus=true){
  clearTimeout(delay);book=null;stylePage();busy=null;confirmed=false;networkError='';answering=null
  if(teacher){
    render('entry',`<section class="hero">${friend()}<h1>Kriz sınıfı</h1><p>Öğrencinin kısa derslerini, yanıtlarını ve yardım isteklerini buradan takip et.</p></section>
    <form id="pair" class="panel">${keyField('code','Öğretmen kodu')}<p>Öğrenci kendi defterinde “Öğretmenime ulaş” bölümünden bu kodu paylaşabilir.</p>
    <button id="join" class="primary">Defteri aç</button></form><p class="muted">Kodu sadece öğretmen kullanmalı. Kodla bu defteri görebilir, ödev verebilir ve yanıt yazabilirsin. İşin bitince defteri kilitle.</p>`,focus)
    form('pair',async()=>enter(await restore($('code').value)))
    return
  }
  const found=stored()
  render('entry',`<section class="hero welcome">${friend()}<h1>${found?'Hoş geldin!':'Hadi başlayalım!'}</h1>
  <p>5 dakikada bir ders. İnternetsiz de çalışır.</p></section>
  ${found?`<form id="local" class="panel">${pinField('local-pin','Defter numaran')}<div class="actions"><button class="primary" id="unlock">Defterimi aç</button></div></form>`:''}
  <details id="create-box" ${found?'':'open'}><summary>Yeni defter aç</summary>
  <form id="new"><div class="grid"><label>Sınıfın<select id="grade">${Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'. sınıf</option>').join('')}</select></label>${dateField(0)}</div>
  ${pinField('pin','Bir defter numarası seç')}
  <p class="muted">Bu 6 rakamı unutma.</p>
  <div class="actions"><button class="primary" id="start">Derslerimi hazırla</button></div></form></details>
  <details id="restore-box"><summary>Başka cihazdan devam et</summary>
  <form id="recover"><p>İnternete bağlan. Kişisel kodunla son gönderdiğin dersleri ve planını geri alabilirsin.</p>${keyField('recovery','Kişisel geri yükleme kodun')}${pinField('new-pin','Bu cihaz için defter numarası')}<div class="actions"><button class="primary" id="restore">Geri yükle</button></div></form></details>
  <p class="muted privacy">Bu defterdeki yanıtların, planın ve sınıfın adın olmadan kaydedilir. Ortak cihazda işin bitince defterini kilitle.</p>`,focus)
  if(found)form('local',()=>enter(unlock($('local-pin').value)))
  if(Number.isInteger(gradeHint)&&gradeHint>=1&&gradeHint<=8)$('grade').value=gradeHint
  form('new',()=>{
    const grade=+$('grade').value
    let priority=0
    try{const x=JSON.parse(sessionStorage.getItem('denk.start')||'null')
      if(x?.owner===sessionStorage.getItem('es_student')&&x?.grade===grade)priority=x.mask||0
    }catch{}
    enter(create($('pin').value,grade,+$('absence').value,priority))
  })
  form('recover',async()=>enter(await restore($('recovery').value,$('new-pin').value)))
}
function data(){
  const s=snapshot(book),events=s.history.slice().sort((a,b)=>a.at-b.at)
  const last=type=>events.filter(e=>e.type===type).at(-1)
  const answers=events.filter(e=>e.type==='answer')
  const setting=last('plan')||{absence:0,priorities:0}
  const all=lessons.filter(l=>l.grade===s.grade)
  const priority=all.slice(0,3).filter((l,i)=>setting.priorities&(1<<i)).map(l=>l.subject)
  const answered=new Set(answers.map(e=>e.lesson))
  const recent=answers.at(-1)
  const gap=recent?Math.max(0,Math.floor((Date.now()-recent.at)/86400000)):0
  const days=setting.at>=recent?.at?setting.absence:Math.min(365,Math.max(gap,setting.absence))
  const schedule=plan(s.grade,days,answers.slice().reverse(),priority)
  const tasks=events.filter(e=>e.type==='task'&&!answers.some(a=>a.lesson===e.lesson&&a.at>=e.at))
  const current=events.filter(e=>e.type==='open'||e.type==='answer').at(-1)
  const draft=current?.type==='open'?current:null
  const next=draft?.lesson??tasks[0]?.lesson??schedule[0].ids[0]
  return {...s,all,last,schedule,answers,answered,events,days,tasks,draft,next,setting}
}
const action=(id,text)=>`<button data-lesson="${id}">${text}</button>`
function history(s){
  const rows=s.events.filter(e=>['task','answer','help','reply'].includes(e.type)).reverse()
  return rows.map(e=>{
    const l=lessons[e.lesson]
    const heading={task:'Öğretmen ödevi',help:'Yardım isteği',reply:'Öğretmen yanıtı',answer:'Teslim'}[e.type]
    const desc=e.type==='help'?help[e.choice]:e.type==='reply'?replies[e.choice]:e.type==='task'?l.title:
      `${l.title} · ${l.question}<p>Yanıt · ${l.choices[e.choice]} · ${e.choice===l.correct?'Doğru':'Tekrar çalış'}</p>`
    const waiting=!teacher&&s.pending.some(x=>x.id===e.id)
    return `<article class="item"><small>${stamp(e.at)} · ${waiting?'Gönderim bekliyor':heading}</small><p>${desc}</p></article>`
  }).join('')||'<p>Henüz teslim veya mesaj yok.</p>'
}
function schedule(s){
  return `<details id="plan"><summary>${teacher?'3 günlük telafi planı':'3 günlük planım'}</summary>
    <p>${s.days} gün ara · Son yanıtlar ve öncelikli derslere göre cihazda güncellenir.</p>
    ${s.schedule.map((d,i)=>`<div class="item"><h3>${i+1}. gün · ${d.minutes} dakika</h3><p>${d.reason}</p>
      ${d.ids.map(id=>teacher?'<p>'+lessons[id].title+'</p>':action(id,lessons[id].title)).join('')}</div>`).join('')}
    ${teacher?'':`<form id="replan">${dateField(s.days,'days')}<div class="actions"><button>Planımı güncelle</button></div></form>`}
  </details>`
}
const syncPanel=()=>'<p id="transfer" class="muted"></p><div class="actions"><button id="sync">Şimdi eşitle</button></div>'
function dashboard(focus=true){
  const s=data()
  if(teacher){
    render('home',`<section class="hero"><h1>${s.grade}. sınıf · Kriz defteri</h1>
    <p>${s.answered.size} / 6 kısa ders teslim edildi. ${s.tasks.length} açık görev var.</p>
    <progress value="${s.answered.size}" max="6" aria-label="Teslim edilen kısa dersler"></progress></section>
    <section class="panel"><h2>İletişim ve ödev</h2>
    ${s.last('help')?`<p class="tag">Son istek · ${help[s.last('help').choice]}</p>`:''}
    <p id="sent" role="status"></p><form id="feedback">${select('reply','Öğrenciye geri bildirim',replies)}<div class="actions"><button class="primary" id="reply-send">Yanıt gönder</button></div></form>
    <details id="assign-box"><summary>Kısa ödev ver</summary><form id="assign">${select('task','Ders seç',s.all.map(l=>l.title))}<div class="actions"><button id="assign-send">Ödevi gönder</button></div></form></details>
    </section>${schedule(s)}<section class="panel"><h2>Teslimler ve mesajlar</h2>${history(s)}</section>${syncPanel()}`,focus)
    form('feedback',()=>teacherSend({type:'reply',choice:+$('reply').value}))
    form('assign',()=>teacherSend({type:'task',lesson:s.all[+$('task').value].id}))
  }else{
    const lesson=lessons[s.next],reply=s.last('reply')
    render('home',`<section class="hero">${friend()}<p class="eyebrow">${s.grade}. sınıf · ${lesson.subject} · 5 dk</p>
    <h1>${s.draft?'Kaldığın yerden devam et':s.tasks.length?'Öğretmeninden görev':'Bugünün kısa dersi'}</h1>
    <h2>${lesson.title}</h2><p>${s.draft?'Son seçimin bu defterde saklanıyor.':s.tasks.length?'Öğretmenin bu dersi önerdi.':s.schedule[0].reason}</p>
    <button class="primary" id="lesson" data-lesson="${s.next}">${s.draft?'Devam et':'Derse başla'}</button></section>
    ${reply?`<section class="panel"><h2>Öğretmeninden</h2><p>${replies[reply.choice]}</p><small>${stamp(reply.at)}</small></section>`:''}
    <div class="track"><p>${s.answered.size} / 6 kısa ders tamamlandı</p><progress max="6" value="${s.answered.size}" aria-label="Tamamlanan kısa dersler"></progress></div>
    ${schedule(s)}
    <details id="library"><summary>Dersler ve ödevlerim</summary>
    ${s.all.map(l=>`<div class="item">${action(l.id,l.title)}<p>${l.subject} · ${s.tasks.some(t=>t.lesson===l.id)?'Öğretmen ödevi':s.answered.has(l.id)?'Tamamlandı':'5 dakika'}</p></div>`).join('')}</details>
    <details id="contact"><summary>Öğretmenimden yardım iste</summary>
    <p>Bu kodu yalnızca öğretmenine ver. Böylece defterini görebilir.</p>
    <code id="teacher-code">${codeText(s.tutor)}</code><button data-copy="teacher-code">Öğretmen kodunu kopyala</button>
    <form id="ask">${select('help','Ders için nasıl bir destek istiyorsun?',help)}
    <p>Öğretmenin eşitlemeden sonra isteğini görebilir. Bu bir acil yardım hattı değildir.</p>
    <button class="primary" id="help-send">Yardım iste</button></form></details>
    <details id="past"><summary>Eğitim geçmişim</summary><div id="timeline">${history(s)}</div></details>
    <details id="codes"><summary>Kişisel kodum</summary>
    <p>Bu kodla defterini başka cihazda açabilirsin. Güvenli bir yere yaz ve kimseyle paylaşma.</p>
    <code id="restore-code">${codeText(book.key)}</code><button data-copy="restore-code">Kişisel kodu kopyala</button>
    <p>Yeni cihazda “Başka cihazdan devam et”i seç. Yalnızca eşitlenen kayıtlar geri gelir.</p></details>
    ${syncPanel()}`,focus)
    form('replan',()=>{add(book,{type:'plan',absence:+$('days').value,priorities:s.setting.priorities});dashboard();$('plan').open=true;refresh()})
    form('ask',()=>{add(book,{type:'help',choice:+$('help').value});dashboard();$('past').open=true;$('past').querySelector('summary').focus();refresh()})
  }
  $('sync').onclick=()=>refresh(true)
}
function select(id,title,options){
  return `<label>${title}<select id="${id}" aria-describedby="${id}-full">${options.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select></label><p class="muted" id="${id}-full" role="status">${options[0]}</p>`
}
function updateOption(input){
  const desc=$(input.id+'-full')
  if(desc)desc.textContent=input.selectedOptions[0].textContent
}
view.addEventListener('change',e=>{if(e.target.tagName==='SELECT')updateOption(e.target)})
function study(id){
  const l=lessons[id],s=data()
  if(!l||l.grade!==s.grade)return
  const choice=s.draft?.lesson===id?s.draft.choice:-1
  if(s.draft?.lesson!==id)add(book,{type:'open',lesson:id,choice:-1})
  answering={id,choice}
  render('lesson',`<section class="hero"><p class="eyebrow">${l.subject} · 5 dakika</p><h1>${l.title}</h1><p>${l.body}</p>
  <button id="speak">Sesli oku</button><p id="voice" role="status"></p></section>
  <section class="panel"><h2 id="question">${l.question}</h2><div class="choices" role="group" aria-labelledby="question">
    ${l.choices.map((c,i)=>`<button data-choice="${i}" aria-pressed="${i===choice}"><span>${'ABC'[i]}</span>${c}</button>`).join('')}
  </div><div class="actions"><button id="submit" class="primary" ${choice<0?'disabled':''}>Yanıtımı gönder</button>
  <button data-home>Sonra devam et</button></div></section>`)
  $('speak').onclick=()=>{
    const b=$('speak')
    if(b.getAttribute('aria-pressed')==='true'){reader.stop();return}
    const reset=()=>b.setAttribute('aria-pressed','false')
    $('voice').textContent=''
    b.setAttribute('aria-pressed','true')
    const text=[...view.querySelectorAll('.hero h1,.hero p:not(.eyebrow):not(#voice),#question,[data-choice]')].map(el=>el.innerText).join('. ')
    reader.speak(text,{rate:.9,onend:reset,oncancel:reset,onerror:()=>{
      reset();if($('voice'))$('voice').textContent='Ses açılamadı. Metni okuyabilirsin.'
    }})
  }
  refresh()
}
function submit(){
  const {id,choice}=answering,l=lessons[id]
  if(choice<0)return
  add(book,{type:'answer',lesson:id,choice})
  answering=null
  render('result',`<section class="hero"><h1>${l.correct===choice?'Doğru yanıt!':'Birlikte bakalım'}</h1>
  <p>Senin seçimin · ${l.choices[choice]}</p><h2>Doğru yanıt · ${l.choices[l.correct]}</h2><p>${l.why}</p></section>
  <p id="saved" role="status"></p><div class="actions"><button class="primary" data-home>Planıma dön</button>${action(id,'Tekrar dene')}</div>`)
  refresh()
}
function updateHome(){
  if(screen!=='home')return
  const open=[...view.querySelectorAll('details[open]')].map(x=>x.id).filter(Boolean)
  const vals=[...view.querySelectorAll('select,input')].map(x=>[x.id,x.value])
  const active=document.activeElement,focus=active.id,top=window.scrollY
  const lessonButton=active.dataset.lesson, box=active.closest('details')?.id
  const copying=active.dataset.copy
  const summ=active.matches('summary')?active.parentElement.id:''
  dashboard(false)
  for(const id of open)if($(id))$(id).open=true
  for(const [id,val] of vals)if($(id)&&(id!=='days'||id===focus)){$(id).value=val;updateOption($(id))}
  if(summ)$(summ)?.querySelector('summary')?.focus({preventScroll:true})
  else if(focus)$(focus)?.focus({preventScroll:true})
  else if(lessonButton)(box?$(box):view)?.querySelector('[data-lesson="'+lessonButton+'"]')?.focus({preventScroll:true})
  else if(copying)view.querySelector('[data-copy="'+copying+'"]')?.focus({preventScroll:true})
  window.scrollTo(0,top)
}
async function teacherSend(e){
  const target=book
  if($('sent'))$('sent').textContent=''
  if(busy)await busy
  if(book!==target)return
  await refresh(true,add(book,e))
}
async function refresh(manual=false,item){
  if(!book)return
  clearTimeout(delay)
  if(busy)return busy
  if(!online()){status();if(manual)warn('Çevrimdışısın. Tekrar bağlanınca yeniden dene.');return}
  const target=book
  busy=(async()=>{
    try{
      const pending=snapshot(target).pending?.length;const before=snapshot(target).history.map(e=>e.id).join()
      await sync(target,item)
      if(target!==book)return
      confirmed=true;networkError=''
      const after=snapshot(target)
      if(before!==after.history.map(e=>e.id).join())updateHome()
      else if(pending!==after.pending?.length&&$('timeline'))$('timeline').innerHTML=history(data())
      if(!teacher&&after.pending.length)setTimeout(refresh,150)
      if(manual)warn()
      if(item&&$('sent'))$('sent').textContent=item.type==='reply'?'Yanıtın öğrenciye gönderildi.':'Ödev öğrencinin planına eklendi.'
    }catch(e){
      if(target===book){
        networkError=e.message
        if(manual)warn(networkError)
      }
    }finally{
      if(target===book){busy=null;status()}
    }
  })()
  status()
  return busy
}
view.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b)return
  try{
    if(b.hasAttribute('data-home'))dashboard()
    if(b.dataset.lesson)study(+b.dataset.lesson)
    if(b.dataset.choice){
      const choice=+b.dataset.choice
      if(choice===answering.choice)return
      add(book,{type:'open',lesson:answering.id,choice})
      answering.choice=choice
      view.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
      $('submit').disabled=false
      status();clearTimeout(delay);delay=setTimeout(()=>refresh(),450)
    }
    if(b.id==='submit')submit()
    if(b.dataset.copy){
      try{await navigator.clipboard.writeText($(b.dataset.copy).innerText);b.textContent='Kopyalandı'}
      catch{warn('Kodun üzerine basılı tutup seçerek kopyalayabilirsin.')}
    }
  }catch(e){warn(e.message)}
})
$('lock').onclick=()=>start()
$('read').onclick=()=>{$('reading').hidden=!$('reading').hidden;$('read').setAttribute('aria-expanded',String(!$('reading').hidden))}
for(const [id,cls] of [['contrast','hc'],['spacing','spacing'],['larger','text']]){
  const h=document.documentElement
  const check=()=>cls==='text'?!!h.dataset.text:h.classList.contains(cls)
  $(id).setAttribute('aria-pressed',String(check()))
  $(id).onclick=()=>{
    if(cls==='text'){if(check())delete h.dataset.text;else h.dataset.text='4'}
    else h.classList.toggle(cls)
    $(id).setAttribute('aria-pressed',String(check()))
  }
}
async function install(){
  $('install').disabled=true
  const info=$('install-state')
  info.textContent='Kısa dersler kontrol ediliyor…'
  try{
    if(!navigator.serviceWorker||!window.caches)throw Error()
    await navigator.serviceWorker.register('/sw.js').catch(()=>null)
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>setTimeout(resolve,15000))])
    if(!reg?.active)throw Error()
    const name=(await caches.keys()).find(k=>k==='esit-sinif-shell-v67')
    if(!name)throw Error()
    const store=await caches.open(name)
    for(const file of ['/js/speech.js','/vendor/voice/worker.js','/vendor/voice/espeak-ng.js','/vendor/voice/espeak-ng.data','/kriz.html','/js/kriz.js','/js/lessons.js','/js/kriz-store.js','/css/kriz.css','/js/a11y-boot.js','/js/study-look.js','/css/study-look.css','/js/skin-art.js','/js/color-art.js']){
      const hit=await store.match(file,{ignoreVary:true})
      if(!hit?.ok||!(await hit.arrayBuffer()).byteLength)throw Error()
    }
    const test=token()
    localStorage.setItem('denk.prepare',test)
    if(localStorage.getItem('denk.prepare')!==test)throw Error()
    localStorage.removeItem('denk.prepare')
    info.textContent='Dersler bu tarayıcıda hazır. İnternetsiz açmak için sayfayı yer imlerine ekle.'
    $('install').textContent='İndirmeyi kontrol et'
  }catch{
    info.textContent='Çevrimdışı açılış doğrulanamadı. Bağlantıyı, boş alanı ve tarayıcı izinlerini kontrol et. Okul ağında internet olmasa da yerel sunucu açıkken çalışabilirsin.'
  }finally{$('install').disabled=false}
}
$('install').onclick=install
addEventListener('online',()=>{status();refresh()})
addEventListener('offline',status)
addEventListener('pageshow',e=>{if(e.persisted)start()})
addEventListener('storage',e=>{
  if(book&&!teacher&&e.key?.startsWith('denk.continuity.1.'+book.key)){
    status();if(screen==='home')updateHome()
  }
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
setInterval(()=>{
  if(!book||document.hidden||!online())return
  const slow=document.documentElement.dataset.saver==='on'&&!teacher&&!snapshot(book).pending.length
  if(!slow||Date.now()-checkAt>=30000){checkAt=Date.now();refresh()}
},8000)
start(false)
if(!teacher)install()
else $('install').hidden=true
