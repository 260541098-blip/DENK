import {api,esc,icon} from './common.js'
const endpoint='/api/teacher/future'
const kinds={time:'Zaman planı istiyor',tech:'Teknik görev istiyor',return:'Derse dönmek istiyor'}
const date=at=>new Date(at).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})
export async function participation(box,list,reload){
 const host=box.querySelector('.fp-host')
 const result=await api(endpoint)
 if(!host.isConnected)return
 if(result.status!==200){host.textContent='Katılım kayıtları yüklenemedi. Bağlantıyı kontrol edip yenileyin.';return}
 const rows=result.data.rows
 const help=r=>list.find(s=>s.studentNo===r.studentNo)?.helpPending||0
 const quiet=r=>r.recent===0
 const waiting=r=>r.request||help(r)
 const unseen=r=>!r.technical||!(r.experiment+r.labs)
 const filters=[['Herkes',()=>true],['Destek bekleyen',waiting],['Son 7 gün kaydı yok',quiet],['Son 7 günde bir gün etkin',r=>r.recent===1],['Teknik görev veya deney eksik',unseen]]
 let filter=0
 function row(r,i){
  const gap=r.gap===null?'Henüz kayıt yok':!r.gap?'Bugün etkin':r.gap+' gün önce etkin'
  const mark=(kind,label)=>`<button type="button" data-mark="${kind}" aria-pressed="${r.today.includes(kind)}" class="btn btn-quiet">${r.today.includes(kind)?'✓ ':''}${label}</button>`
  return `<article data-row="${i}"><div class="fp-person"><strong>${esc(r.name)}</strong><span>${gap}</span></div>
   <div class="fp-numbers"><span>Son 7 gün <b>${r.recent} gün</b></span><span>Önceki 7 gün <b>${r.prior} gün</b></span><span>Teknik görev <b>${r.technical} gün</b></span><span>Deney <b>${r.experiment} gün</b></span><span>Sanal ölçüm <b>${r.labs}</b></span><span>Meslek görevi <b>${r.missions}</b></span></div>
   ${help(r)?`<a href="#gelen">${help(r)} okunmamış öğrenci mesajı</a>`:''}
   ${r.request?`<p class="fp-note">${kinds[r.request.kind]} · ${date(r.request.at)} <button class="fp-link" data-mark="resolved">Destek verdim</button></p>`:''}
   <div class="fp-line"><span>Bugünkü görev</span>${mark('tech','Teknik görev')}${mark('lab','Deney')}
   ${r.invite?`<span>5 dk önerildi · ${date(r.invite)}</span>`:`<button data-mark="invite" class="btn btn-secondary">5 dk öner</button>`}</div>
   ${r.returned?`<span>Öneriden sonra kısa ders tamamladı · ${date(r.returned)}</span>`:''}
  </article>`
 }
 function draw(message='',focus=''){
  const count=rows.filter(r=>r.technical).length,lab=rows.filter(r=>r.experiment+r.labs).length
  host.innerHTML=`<h3 tabindex="-1">Eşit katılım</h3><p>Son 14 günde ${rows.length} öğrenciden <b>${count} kişi</b> teknik görev aldı, <b>${lab} kişi</b> deney yaptı veya ölçüm kaydetti.</p>
   <p class="hint">Önce sıra gelmeyenlere görev teklif edin. Gün içinde bir görevi tekrar seçerek işareti kaldırabilirsiniz.</p>
   <details><summary>Bu bilgiler nasıl okunur?</summary><p>Etkin günler teslim, biten video, alıştırma, kısa ders, yeni meslek görevi, ölçüm ve sınıf görevlerinden hesaplanır. Kayıt olmaması devamsızlık anlamına gelmez. Teknik görev ve deney günlerini siz işaretlersiniz. Sanal ölçümler ayrıca sayılır. Kişisel özellik tahmini yapılmaz.</p><p>“5 dk öner” seçtiğinizde öğrencinin Esnek ders ekranında kısa bir başlangıç önerisi görünür. Öğrenci ilk kısa dersi tamamlayınca burada görebilirsiniz.</p></details>
   <div class="fp-line fp-filters">${filters.map(([title,test],i)=>`<button data-filter="${i}" class="btn btn-quiet" aria-pressed="${filter===i}">${title} (${rows.filter(test).length})</button>`).join('')}<button data-reload class="fp-link">Yenile</button></div>
   <div role="status" tabindex="-1">${esc(message)}</div>
   ${rows.map((r,i)=>filters[filter][1](r)?row(r,i):'').join('')||'<p>Bu grupta öğrenci yok.</p>'}`
  if(focus)(host.querySelector(focus)||host.querySelector('[role=status]')).focus({preventScroll:true})
 }
 draw()
 let busy=false
 host.onclick=async e=>{
  const btn=e.target.closest('button')
  if(!btn||busy)return
  if(btn.hasAttribute('data-reload')){reload();return}
  if(btn.dataset.filter){filter=+btn.dataset.filter;draw('',`[data-filter="${filter}"]`);return}
  const action=btn.dataset.mark
  if(!action)return
  const i=+btn.closest('article').dataset.row,r=rows[i],mark=['tech','lab'].includes(action)
  busy=true;btn.disabled=true
  const res=await api(endpoint,{method:'POST',body:{studentNo:r.studentNo,action:mark?'mark':action,kind:action,value:!r.today.includes(action),at:r.request?.at}})
  busy=false
  if(res.status===200)Object.assign(r,res.data)
  draw(res.status===200?r.name+' için kayıt güncellendi.':'Kaydedilemedi. Listeyi yenileyip tekrar deneyin.',`[data-row="${i}"] [data-mark="${action}"]`)
 }
}
const familyActions=[
 ['share','Ev işlerini paylaşalım','Çalışma sırasında bir ev işini siz üstlenin. Kız ve oğlan çocuklarına aynı çalışma fırsatını verin.'],
 ['time','Cihaz için sıra ayıralım','Ortak cihaz için herkesin söz hakkı olsun. Çocuğunuzun seçtiği saatte en az 5 dakikayı ona bırakın.'],
 ['try','Teknik görevi sen dene','Birlikte bir meslek seçin. Kontrolleri çocuğunuza bırakın. “İlk denemende ne fark ettin?” diye sorun.']
]
export function familyCard(no){
 return `<section data-group="f" class="kid-block fp-family fp" data-fchild="${esc(no)}"><h3>Öğrenmeye birlikte zaman açalım</h3>
 <p>Bugün çocuğunuzla bir adım seçin. Seçiminiz onun Esnek ders ekranında görünür.</p>
 <div class="fp-family-choices">${familyActions.map(([id,t,h])=>`<button type="button" data-promise="${id}" aria-pressed="false" disabled><b>${t}</b><span>${h}</span></button>`).join('')}</div>
 <p role="status"></p></section>`
}
export async function wireFamily(kid){
 const el=kid.querySelector('[data-fchild]')
 if(!el||el.dataset.active)return
 el.dataset.active='1'
 async function save(body){
  const buttons=el.querySelectorAll('[data-promise]')
  buttons.forEach(b=>b.disabled=true)
  const r=await api('/api/parent/future',{method:'POST',body:{studentNo:el.dataset.fchild,...body}})
  buttons.forEach(b=>{b.disabled=false;if(r.status===200)b.setAttribute('aria-pressed',String(b.dataset.promise===r.data.promise))})
  el.querySelector('[role=status]').textContent=r.status!==200?'İşlem yapılamadı. Bağlantıyı kontrol edin.':r.data.promise?'✓ Seçim kaydedildi. Kaldırmak için tekrar dokunun.':body.action==='read'?'':'Seçim kaldırıldı.'
 }
 el.onclick=e=>{
  const b=e.target.closest('[data-promise]')
  if(b)save({action:'promise',kind:b.getAttribute('aria-pressed')==='true'?null:b.dataset.promise})
 }
 await save({action:'read'})
}
