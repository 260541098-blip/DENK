import {translate} from '/js/i18n.js'
import '/js/learning-look.js'
import {symbol} from '/js/study-look.js'
import {offlinePost,selectLearner,registerOfflineSw} from '/js/offline.js'
import {esc} from '/js/common.js'
import {lessons} from './lessons.js'
import {guide,describe,quiz,generic} from './guide.js'
import {badge,preview} from './badges.js'
import {play,quiet} from './voice.js'

const $=s=>document.querySelector(s)
const root=$('main')
const old=JSON.parse($('#katalog').textContent)
const owner=()=>{try{return sessionStorage.getItem('es_student')||''}catch{return ''}}
const pupil=owner()
const storageKey='denk.lab7.'+encodeURIComponent(pupil)
const store=(key,data)=>{try{if(pupil&&pupil===owner())localStorage.setItem(storageKey+key,JSON.stringify(data))}catch{}}
const get=key=>{try{if(pupil&&pupil===owner())return JSON.parse(localStorage.getItem(storageKey+key))}catch{}}
const all=Object.entries(lessons).map(([id,d])=>{
 const prev=old.find(v=>v.id===id)
 return {id,d,old:prev,subject:prev?.ders||'Fen Bilimleri',grades:prev?.sinif||[8]}
})
// The shared standalone view keeps this tab’s colours and scene in sync.
if(pupil)selectLearner(pupil)
if(pupil)registerOfflineSw()
else if(navigator.serviceWorker){
 // Standalone visitors only need the lab. Avoid preloading the school demo.
 navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active?.postMessage({type:'denk:prepare-lab'})).catch(()=>{})
}
const modes={depth:'3B',text:'Sesli metin'}
let mode=get('.mode')==='text'?'text':'depth'
if(document.documentElement.classList.contains('audioDesc'))mode='text'
if(document.documentElement.dataset.saver==='on')mode='text'
let transientFallback=false
let release=()=>{},previous='',filters={q:'',subject:'',grade:'',level:''}
const fold=t=>t.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i')
const select=(id,label,options,value)=>`<label>${label}<select id="${id}">${options.map(([v,n])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`
const historyFor=id=>{
 const h=get('.'+id)
 return Array.isArray(h)?h.filter(o=>o&&typeof o.summary==='string'&&Number.isFinite(o.when)).slice(0,12):[]
}
async function openStored(a){
 const stored=await window.caches?.match(a.href).catch(()=>null)
 if(stored)location.assign(a.href)
 else location.hash='rehber/'+a.dataset.table
}
function home(){
 document.title='Sanal Laboratuvar · Denk'
 $('#back').href='/ogrenci.html#deney'
 $('#back').textContent='Deney odasına dön'
 root.innerHTML=`<section class="intro"><div><h1 tabindex="-1">Sanal Laboratuvar</h1>
 <p>Bir deney seç. Masadaki nesneleri tutup sürükle.</p></div><div class="bookart" aria-hidden="true">${badge('miknatis')}${badge('elektrik-devresi')}${badge('fotosentez')}</div></section>
 <div class="filters"><label>Konu<input type="search" id="q" placeholder="Deney ara" value="${esc(filters.q)}"></label>
 ${select('subject','Ders',[['','Hepsi'],['Fen Bilimleri','Fen Bilimleri'],['Matematik','Matematik']],filters.subject)}
 ${select('grade','Sınıf',[['','Hepsi'],...Array.from({length:8},(_,i)=>[i+1,(i+1)+'. sınıf'])],filters.grade)}
 ${select('level','Kademe',[['','Hepsi'],['ilkokul','İlkokul'],['ortaokul','Ortaokul']],filters.level)}</div>
 <div class="bar"><span role="status" id="num"></span><button class="link" id="clear">Temizle</button></div>
 <div class="items"></div>`
 function results(){
  const list=all.filter(({id,d,old:o,subject,grades})=>
   (!filters.subject||subject===filters.subject)&&grades.some(g=>(!filters.grade||g===+filters.grade)&&(!filters.level||(filters.level==='ilkokul'?g<=4:g>4)))&&
   fold([d.title,d.goal,subject,o?.baslik,...(o?.kazanimlar||[]).flatMap(k=>[k.kod,k.metin])].flatMap(t=>[t,translate(t)]).join(' ')).includes(fold(filters.q.trim())))
  $('#num').textContent=list.length+' deney'
  $('.items').innerHTML=list.map(({id,d,grades,subject})=>`<a href="/lab/deneyler/${id}.html" data-table="${id}" class="item">
    ${preview(id)}<div><small>${subject} · ${grades.join(', ')}. sınıf</small>
    <h2>${d.title}</h2><p>${d.goal}</p>${historyFor(id).length?'<strong>✓ Denedin</strong>':''}</div></a>`).join('')||'<p>Bu seçimle deney bulamadım. Filtreleri temizleyip tekrar deneyebilirsin.</p>'
 }
 for(const key of Object.keys(filters))$('#'+key).oninput=e=>{filters[key]=e.target.value;results()}
 $('#clear').onclick=()=>{for(const k of Object.keys(filters))filters[k]=$('#'+k).value='';results();$('#q').focus()}
 results()
 $('.items').onclick=e=>{
  const a=e.target.closest('a[data-table]')
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return
  if(document.documentElement.dataset.saver==='on'){e.preventDefault();location.hash='rehber/'+a.dataset.table}
  else if(!navigator.onLine){
   e.preventDefault()
   openStored(a)
  }
 }
}
function experiment({id,d,old:o,grades,subject}){
 previous=id
 document.title=d.title+' · Denk'
 $('#back').href='#liste';$('#back').textContent='Tüm deneyler'
 const free=o?'/lab/'+o.dosya:'/ogrenci.html#deney/'+id
 root.innerHTML=`<div class="title"><div><small>${subject} · ${grades.join(', ')}. sınıf</small><h1 tabindex="-1">${d.title}</h1></div>
 <div class="modes" role="group" aria-label="Deney görünümü">${Object.entries(modes).map(([k,v])=>`<button data-mode="${k}">${v}</button>`).join('')}</div></div>
 <section class="bench" aria-label="Deney masası">
 <div class="view"><div id="visual" class="${['mevsimler','basinc','fotosentez','ay-evreleri'].includes(id)?'deep':'studio'}"></div>
 <div class="orbit"><a class="primary" href="${free}">Serbest deneyi aç</a><button id="motion-switch" type="button" hidden>Hareketi durdur</button><button id="reset-camera" type="button">Görünümü sıfırla</button></div>
 <p id="fallback" role="status"></p>
 <div class="reading"><button type="button" id="play" aria-pressed="false">${symbol('listen')} <span>Dinle</span><span>Durdur</span></button>
 <p id="spoken" role="status"></p>
 <div id="state" aria-live="polite" aria-atomic="true"></div></div></div>
 <div class="task"><div class="steps" aria-hidden="true"><span>Tahmin</span><span>Dene</span><span>Sonuç</span></div>
 <div id="work"></div></div></section>
 <footer><div class="bar"><a href="${free}">Serbest deneyi aç</a><button class="link" id="start">Baştan başla</button></div>
 <details><summary>Deney notlarım</summary><div id="log"></div></details>
 <details><summary>Bu deney hakkında</summary><p>${d.goal} Model, konuyu incelemek için sadeleştirildi.</p>
 ${(o?.kazanimlar||[]).map(k=>`<p>${esc(k.kod)} · ${esc(k.metin)}</p>`).join('')}
 <p>Yapay zekâ rehberi, sorundaki sözcükleri bu deneyin örnekleriyle cihazında karşılaştırır. Ayarlarına en yakın doğru düzeneği bulup sırayla ipucu verir. Sorun kaydedilmez.</p>
 <p>İlk dinlemede bu deneyin Türkçe sesleri indirilir. Sonuçlar tek birer soruya dayanır. Tekrar yaparak farklı örnekler de deneyebilirsin.</p></details></footer>`
 let s={...d.start},hints=guide(d,translate),pre,tries=0,help=0,spoken=[],dead=false,ticket=0,model
 const target=$('#visual'),work=$('#work')
 function clean(){ticket++;model?.destroy();model=null;target.replaceChildren()}
 release=()=>{dead=true;clean();quiet()}
 function fallback(){
  if(dead)return
  transientFallback=true;mode='text';setMode()
  $('#fallback').textContent='3B görüntü açılamadı. Kontrolleri kullanarak sonucu okuyabilir veya dinleyebilirsin.'
 }
 async function setMode(){
  clean()
  const stamp=ticket
  const toggle=$('#motion-switch')
  toggle.hidden=true
  $('#fallback').textContent=''
  root.dataset.mode=mode
  for(const b of document.querySelectorAll('button[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
  if(mode==='depth'){
   try{
    target.textContent='3B hazırlanıyor…'
    const measure=['mevsimler','basinc','fotosentez'].includes(id)
    const lib=await (measure?import('./measure.js'):import('./depth.js'))
    if(stamp!==ticket)return
    target.replaceChildren()
    if(measure){
     model=lib.mountMeasure(target,id==='mevsimler'?'mevsim':id,parameters(),()=>{if(stamp===ticket)fallback()})
    }else model=lib.mount(target,id,s)
    if(model.canPause){
     toggle.hidden=false
     toggle.textContent='Hareketi durdur'
     toggle.onclick=()=>{toggle.textContent=model.toggleMotion()?'Hareketi durdur':'Hareketi başlat'}
    }
    if(navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.active?.postMessage({type:'denk:lab-3d'})).catch(()=>{})
    target.querySelector('canvas').addEventListener('webglcontextlost',()=>{if(stamp===ticket)fallback()},{once:true})
   }catch{if(stamp===ticket)fallback()}
  }
 }
 for(const b of document.querySelectorAll('button[data-mode]'))b.onclick=()=>{
  if(mode===b.dataset.mode)return
  transientFallback=false;mode=b.dataset.mode;store('.mode',mode);setMode()
 }
 $('#reset-camera').onclick=()=>model?.reset()
 function parameters(){
  if(id==='mevsimler')return {...s,tilt:23.5*s.tilt}
  if(id==='fotosentez')return {...s,rate:s.light*.24,dist:28}
  return s
 }
 function observation(){
  const reading=[describe(d,s),d.observe(s)]
  $('#state').innerHTML=`<p>${reading[0]}</p><strong>${reading[1]}</strong>`
  if(mode==='depth'&&model)try{model.update(parameters())}catch{fallback()}
 }
 function say(lines){quiet();spoken=lines;$('#spoken').textContent=''}
 $('#play').onclick=e=>play(id,spoken,e.currentTarget,$('#spoken'))
 function step(n,html){
  root.toggleAttribute('data-predict',n===0)
  document.querySelectorAll('.steps span').forEach((el,i)=>el.classList.toggle('chosen',i===Math.min(n,2)))
  work.innerHTML=html
  const h=work.querySelector('h2')
  if(h&&n>0)h.focus()
 }
 function log(){
  const rows=historyFor(id)
  $('#log').innerHTML=rows.length?rows.map(row=>`<p><time>${new Date(row.when).toLocaleDateString('tr-TR')}</time> · ${esc(row.summary)}</p>`).join(''):'<p>'+ (pupil?'Deneyi tamamladığında sonuçların bu cihazda burada görünür.':'Notlarını bu cihazda saklamak için öğrenci hesabından gir.')+'</p>'
 }
 function question(first){
  const q=first?d.pre:d.post
  say([...(first?[d.title]:[generic[3],d.observe(s)]),...quiz(q)])
  step(first?0:2,`<p class="small">${first?'Önce tahmin et':'Hedefe ulaştın! Şimdi düşün.'}</p>
  <h2 tabindex="-1">${q[0]}</h2><div class="answers">${q[1].map((x,i)=>`<button data-choice="${i}">${x}</button>`).join('')}</div>${first?'<p class="small">Tahmininden sonra düzeneği kendin değiştirebilirsin.</p>':''}`)
  for(const b of work.querySelectorAll('[data-choice]'))b.onclick=()=>{
   const value=+b.dataset.choice
   if(first){pre=value;setup()}else result(value)
  }
 }
 function setup(){
  observation()
  step(1,`<h2 tabindex="-1">${d.goal}</h2>
  <div class="knobs">${Object.entries(d.controls).map(([k,c])=>select(k,c.label,c.values.map((v,i)=>[v,c.names[i]]),s[k])).join('')}</div>
  <div class="actions"><button id="check" class="primary">Kontrol et</button><button id="tip">İpucu al</button></div>
  <div role="status" id="reply"></div>
  <details id="ask"><summary>Yapay zekâ rehberine sor</summary>
  <form><label>Ne sormak istersin?<input type="text" maxlength="150" autocomplete="off" placeholder="${Object.values(d.controls)[0].label} neden önemli?"></label><button>Sor</button></form></details>`)
  const announce=()=>say([d.goal,describe(d,s),d.observe(s)])
  announce()
  for(const key of Object.keys(d.controls))$('#'+key).onchange=e=>{
   s[key]=Number(e.target.value)
   $('#reply').replaceChildren()
   observation();announce()
  }
  function advise(q=''){
   if(d.hit(s)&&!q){$('#reply').textContent='Hedefe ulaştın! Kontrol et düğmesine bas.';say([generic[3]]);return}
   help++
   const lines=hints(s,q)
   $('#reply').innerHTML='<strong>Deney rehberi</strong><p>'+lines.join(' ')+'</p>'
   say(lines)
  }
  $('#tip').onclick=()=>advise()
  $('#check').onclick=()=>{tries++;if(d.hit(s))question(false);else advise()}
  $('#ask form').onsubmit=e=>{e.preventDefault();advise($('#ask input').value);$('#ask input').value=''}
 }
 async function result(post){
  const before=pre===d.pre[2],after=post===d.post[2]
  const lines=[generic[before?5:6],d.pre[0],'Doğru yanıt. '+d.pre[1][d.pre[2]],generic[after?7:8],d.post[0],'Doğru yanıt. '+d.post[1][d.post[2]],d.fact]
  say(lines)
  const feedback=(name,q,index)=>`<p><b>${name} · ${index===q[2]?'Doğru':'Tekrar bak'}</b><br>${q[0]}<br>Seçimin · ${q[1][index]}${index!==q[2]?'<br>Doğru yanıt · '+q[1][q[2]]:''}</p>`
  step(3,`<h2 tabindex="-1">${after?(before?'İki soruda da doğru bildin!':'Son soruyu doğru bildin!'):'Bir kez daha keşfedelim'}</h2>
   <p>${d.fact}</p>${feedback('Önce',d.pre,pre)}${feedback('Sonra',d.post,post)}
   <small>${tries} deneme · ${help} ipucu</small>
   <p id="saved" role="status"></p><div class="actions"><button id="again" class="primary">Tekrar dene</button><button id="print">Yazdır</button></div>`)
  $('#again').onclick=restart
  $('#print').onclick=()=>window.print()
  const summary=[d.title,'Önce '+(before?'doğru':'yanlış'),'Sonra '+(after?'doğru':'yanlış'),tries+' deneme',help+' ipucu',modes[mode],d.observe(s)].join(' · ')
  if(pupil&&pupil===owner()){
   store('.'+id,[{when:Date.now(),summary},...historyFor(id)].slice(0,12))
   log()
   const msg=$('#saved')
   msg.textContent=historyFor(id)[0]?.summary===summary?'Bu cihazdaki deney notlarına eklendi.':''
   const r=await offlinePost('/api/student/lab/trial',{lab:'rehber-'+id,summary},'Deney sonucu')
   if(!dead&&msg.isConnected)msg.textContent=r.queued?'Bağlantı gelince ölçüm kayıtlarına eklenecek.':r.status===201?'Ölçüm kayıtlarına eklendi.':msg.textContent+' Ölçüm kayıtlarına gönderilemedi.'
  }else $('#saved').textContent='Misafir olarak denedin. Sonucunu yazdırabilirsin.'
 }
 function restart(){
  tries=help=0;hints=guide(d,translate);s={...d.start}
  intro();work.querySelector('h2').focus()
 }
 $('#start').onclick=restart
 function intro(){
  if(transientFallback){mode='depth';transientFallback=false}
  root.dataset.mode=mode
  $('#state').replaceChildren()
  $('#fallback').textContent=''
  question(true)
  setMode()
 }
 intro();log()
}
function router(){
 root.removeAttribute('data-predict')
 release();release=()=>{}
 root.removeAttribute('data-mode')
 const path=location.hash.slice(1)
 const bench=all.find(x=>x.id===path)
 if(bench&&!navigator.onLine&&document.documentElement.dataset.saver!=='on'){
   const hash=location.hash
   window.caches?.match('/lab/'+bench.old.dosya,{ignoreVary:true}).then(stored=>{
     if(stored&&location.hash===hash)location.replace('/lab/'+bench.old.dosya)
   }).catch(()=>{})
 }
 if(bench&&navigator.onLine&&document.documentElement.dataset.saver!=='on'){
   location.replace('/lab/'+bench.old.dosya)
   return
 }
 const selected=bench||all.find(x=>'rehber/'+x.id===path)
 if(selected)experiment(selected);else home()
 const focus=!selected&&previous?$('.item[data-table="'+previous+'"]'):null
 if(focus)focus.focus()
 else{$('h1').focus({preventScroll:true});window.scrollTo(0,0)}
}
$('.skip').onclick=e=>{e.preventDefault();root.focus()}
window.addEventListener('hashchange',router)
router()

