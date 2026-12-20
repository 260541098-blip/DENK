import {api,esc,icon,getPrefs,getTabToken,tts} from './common.js'
import {cover,picture,describe} from './oer-art.js'
import {editor} from './oer-editor.js'

const teacher=document.body.classList.contains('ogretmen'),student=document.body.classList.contains('ogrenci')
const role=teacher?'teacher':student?'student':'parent'
const endpoint='/api/'+role+'/oer'
const dialog=document.createElement('dialog')
dialog.id='oer'
dialog.dataset.skipLang=''
dialog.setAttribute('aria-labelledby','ol-title')
document.body.append(dialog)
const $=s=>dialog.querySelector(s)
const demo=!!document.querySelector('script[src*="denk-demo"]')
const onlineLink=(url,label)=>!/^https:\/\//i.test(url)&&!url.startsWith(location.origin+'/ogrenci.html?')?esc(label):`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
const markup=(lang,s)=>`<p lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">${esc(s)}</p>`
const savedKey=()=>student&&sessionStorage.getItem('es_student')?'denk.oer.saved.'+sessionStorage.getItem('es_student'):''
const savedList=()=>{try{return JSON.parse(localStorage.getItem(savedKey()))||{}}catch{return {}}}
const bytes=s=>new Blob([s]).size
const pretty=n=>n<1024?n+' B':(n/1024).toFixed(1)+' KB'
const fold=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i')
const cLink=c=>c.url||location.origin+'/ogrenci.html?kitap='+encodeURIComponent(c.id)
const reusable=c=>c.license.includes('SA')
const audioURL=(c,l)=>'/oer/'+c.audio[l][0]
const licenseNote=c=>t('Kaynağı ve lisansı belirt, yaptığın değişiklikleri açıkla.'+(reusable(c)?' Uyarlamayı aynı lisansla paylaş.':''),'اذكر المصدر والرخصة والتعديلات.'+(reusable(c)?' شارك التعديل بالرخصة نفسها.':''))
const attrs=c=>[c.sourceTitle+' · '+c.author,cLink(c),c.license+' · '+c.licenseUrl,c.editor+(c.changes?' · '+c.changes:''),licenseNote(c)].join('\n')
const fields=c=>[c.tr[0],c.grade+'. sınıf · '+c.subject,c.tr[1]]
const light=c=>[...fields(c),c.simple,c.tr[3],attrs(c)].join('\n\n')
const asText=c=>[...fields(c),c.tr[2],c.simple,c.ar?.[2],c.tr[5],describe(c),c.tr[3],'____________________','Yanıt · '+c.tr[4],attrs(c)].filter(Boolean).join('\n\n')
let response=''
const sheet=c=>{
 const d=ar&&c.ar?.[3]?c.ar:c.tr
 return [d[0],info(c),d[1],d[2],d[3],response||'______________________',d===c.tr?d[5]+' kavramına kendi örneğini ver.':'اكتب مثالك الخاص على '+d[5]+'.','______________________',attrs(c)].join('\n\n')
}
function download(c,kind){
 const text=kind==='sheet'?sheet(c):kind==='light'?light(c):asText(c)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.download='Denk-'+c.id+'-'+kind+'.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const subjectAr={'Türkçe':'التركية','Matematik':'الرياضيات','Fen Bilimleri':'العلوم'}
const subject=c=>ar&&subjectAr[c.subject]||c.subject
const info=c=>[ar?'الصف '+c.grade:c.grade+'. sınıf',subject(c),c.ar?'TR + AR':'TR'].join(' · ')
let catalog=[],all=[],shown,filters,ar=false,opener=null,revision=0,stop=()=>{},partial=false,mode='read'
const t=(tr,a)=>ar?a:tr
const title=c=>ar&&c.ar?.[0]||c.tr[0]
const button=(action,label,primary=false)=>`<button type="button" class="btn ${primary?'btn-primary':'btn-quiet'}" data-ol="${action}">${label}</button>`
const row=(s)=>`<div class="ol-line">${s}</div>`
const options=(list,v)=>list.map(([val,label])=>`<option value="${esc(val)}" ${String(v)===String(val)?'selected':''}>${esc(label)}</option>`).join('')
const select=(name,label,list,val)=>`<label>${label}<select id="ol-${name}">${options(list,val)}</select></label>`
const setBody=html=>{stop();const b=$('.ol-body');b.innerHTML=html;b.scrollTop=0}
function announce(message){const out=$('.ol-status');if(out)out.textContent=message}
async function openLibrary(trigger,id){
 if(dialog.open)return
 const seq=++revision
 opener=trigger
 filters={grade:'',subject:'',view:'',query:''}
 ar=document.body.dataset.bridge==='ar'
 dialog.lang=document.documentElement.lang;dialog.dir=ar?'rtl':'ltr'
 dialog.innerHTML=`<header>${icon('book',24)}<h2 id="ol-title">${t('Denk Açık Kütüphane','مكتبة Denk المفتوحة')}</h2><button type="button" class="btn btn-quiet" data-ol="close" aria-label="${t('Kapat','إغلاق')}" autofocus>${icon('close',22)}</button></header><div class="ol-body"><p role="status">…</p></div>`
 dialog.showModal()
 const [base,cls]=await Promise.all([fetch('/oer-data.json').then(r=>r.json()).catch(()=>null),api(endpoint)])
 if(seq!==revision||!dialog.open)return
 catalog=(base||[]).map((c,figure)=>({...c,figure,editor:'Denk',changes:'Türkçe ve Arapçaya uyarlandı. Örnek, soru ve şema eklendi.'}))
 partial=!base||cls.status!==200
 const records=cls.data?.items||[]
 const map=new Map([...records,...catalog].map(c=>[c.id,c]))
 if(student){
  const saved=savedList()
  let changed=false
  for(const c of Object.values(saved)){
   if(!c?.id||map.has(c.id))continue
   if(c.added&&cls.status===200){delete saved[c.id];changed=true}
   else map.set(c.id,c)
  }
  if(changed)try{localStorage.setItem(savedKey(),JSON.stringify(saved))}catch{}
 }
 all=[...map.values()]
 if(id&&map.has(id))read(map.get(id))
 else{list();if(id)announce(t('Bu kaynak artık listede yok.','هذا المورد غير موجود.'))}
}
function list(msg=''){
 shown=null
 const subjects=[...new Set(all.map(c=>c.subject))]
 setBody(`<div class="ol-hero"><div><h3 tabindex="-1">${t('Ne öğrenmek istersin?','ماذا تريد أن تتعلّم؟')}</h3><p>${t('Bir ders seç. Oku, dinle ya da kendi kopyanı al.','اختر درسًا واقرأه أو استمع إليه أو نزّل نسختك.')}</p></div>
 ${teacher?button('new',icon('doc',20)+' Materyal hazırla',true):'<div class="ol-stack" aria-hidden="true">'+[0,6,11].map(n=>catalog[n]?cover(catalog[n]):'').join('')+'</div>'}</div>
 <label class="ol-query"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="ol-query" type="search" aria-label="${t('Kitaplıkta ara','ابحث في المكتبة')}" placeholder="${t('Kitaplıkta ara','ابحث هنا')}" value="${esc(filters.query)}"></label>
 <div class="ol-filters">
 ${select('grade',t('Sınıf','الصف'),[['',t('Tüm sınıflar','الكل')],...Array.from({length:8},(_,i)=>[i+1,ar?i+1:(i+1)+'. sınıf'])],filters.grade)}
 ${select('subject',t('Ders','المادة'),[['',t('Tüm dersler','الكل')],...subjects.map(s=>[s,subject({subject:s})])],filters.subject)}
 ${select('view',t('Göster','العرض'),[['',t('Tümü','الكل')],['ar',t('İki dilli','ثنائي اللغة')],['class',t('Öğretmenden','من المعلم')],...(student?[['saved',t('Kaydettiklerim','المحفوظة')]]:[])],filters.view)}
 </div>
 <div class="ol-line ol-meter"><p role="status" id="ol-count"></p><button type="button" class="ol-link" data-ol="clear">${t('Temizle','مسح')}</button></div>
 <p class="ol-status" role="status">${esc(msg)}</p>
 ${partial?`<p>${t('Bağlantı sınırlı. Yalnızca erişilebilen materyaller görünüyor.','الاتصال محدود. تظهر المواد المتاحة فقط.')}</p>`:''}
 <div class="ol-grid"></div>
 <p class="hint">${t('Materyalleri uyarlayabilir ve paylaşabilirsin. Her derste kaynağı ve lisans koşullarını incele.','يمكنك تعديل الموارد ومشاركتها. راجع المصدر وشروط الرخصة في كل درس.')}</p>`)
 for(const k of ['grade','subject','view','query'])$('#ol-'+k).oninput=e=>{filters[k]=e.target.value;results()}
 results()
}
function results(){
 const saved=savedList()
 const {grade,subject:sub,view,query}=filters
 const hits=all.filter(c=>(!grade||c.grade===+grade)&&(!sub||c.subject===sub)&&
  (!view||view==='class'&&c.added||view==='saved'&&Object.hasOwn(saved,c.id)||view==='ar'&&c.ar)&&
  fold([c.author,c.editor,c.subject,subject(c),...c.tr,...(c.ar||[])].join(' ')).includes(fold(query.trim())))
 $('#ol-count').textContent=hits.length+t(' materyal',' مادة')
 $('.ol-grid').innerHTML=hits.map(c=>`<button type="button" data-read="${esc(c.id)}">${cover(c)}<span><small>${esc(info(c))}</small><b dir="auto">${esc(title(c))}</b><small>${saved[c.id]?'✓ '+t('Kaydedildi','محفوظ')+' · ':''}${esc(c.license)}</small></span></button>`).join('')||`<p>${t('Burada henüz materyal yok. Başka bir seçim dene.','لا توجد مواد. جرّب اختيارًا آخر.')}</p>`
}
function metadata(c){
 const entries=[
  [t('Özgün eser','الأصل'),onlineLink(cLink(c),c.sourceTitle)],
  [t('Hazırlayan','المؤلف'),esc(c.author)],
  [t('Lisans','الرخصة'),onlineLink(c.licenseUrl,c.license)],
  [t('Uyarlama','التعديل'),esc(c.editor)+(c.changes?' · '+esc(ar&&!c.added?'تم إعداد النص بالتركية والعربية وإضافة مثال وسؤال ورسم.':c.changes):'')],
  [t('Dil','اللغة'),c.ar?'Türkçe · العربية':'Türkçe'],
  [t('Dosya','الملف'),'TXT · '+pretty(bytes(asText(c)))],
  [t('Çevrimdışı','دون اتصال'),t('Metni indirerek okuyabilirsin.','نزّل النص لقراءته دون اتصال.')],
  [t('Erişilebilirlik','إمكانية الوصول'),t('Kolay okuma, ses, şema açıklaması ve yazı ayarları.','قراءة سهلة وصوت ووصف للرسم وإعدادات النص.')]
 ]
 return `<details class="ol-info"><summary>${t('Kaynak ve kullanım bilgileri','المصدر وشروط الاستخدام')}</summary><dl>${entries.map(([k,v])=>`<dt>${k}</dt><dd dir="auto">${v}</dd>`).join('')}</dl><p>${licenseNote(c)}</p>${c.added?'<p>'+t('Lisans beyanı materyali paylaşan öğretmene aittir.','حدّد المعلم رخصة المشاركة.')+'</p>':''}</details>`
}
function read(c,msg=''){
 response='';shown=c;mode=ar&&c.ar?'dual':'read'
 const formats=[['read','Ders metni','نص الدرس'],['easy','Kolay okuma','قراءة سهلة'],['listen','Sesli ders','درس صوتي'],['dual','Türkçe + العربية','العربية + Türkçe'],['sheet','Çalışma kâğıdı','ورقة عمل'],['card','Kavram kartı','بطاقة المفهوم'],['visual','Şema ve açıklama','الرسم والوصف'],['light','Düşük veri','بيانات أقل']].filter(([k])=>k!=='dual'||c.ar)
 setBody(`<div class="ol-line ol-meter"><button class="ol-link" type="button" data-ol="list">${t('Tüm kaynaklar','جميع الموارد')}</button>
 ${teacher&&!c.added?button('adapt','Uyarla'):''}${teacher&&c.mine?button('remove','Listeden kaldır'):''}</div>
 <div class="ol-heading">${cover(c)}<div><small>${esc(info(c))}</small><h3 tabindex="-1" dir="auto">${esc(title(c))}</h3></div></div>
 <p class="ol-goal" dir="auto">${esc(ar&&c.ar?.[1]||c.tr[1])}</p>
 ${select('mode',t('Nasıl çalışalım?','كيف ندرس؟'),formats.map(v=>[v[0],v[ar?2:1]]),mode)}
 <div id="ol-content"></div><p class="ol-status" role="status">${esc(msg)}</p>
 <div class="ol-line">${student?button('save',saveLabel(c),true):''}${button('download',icon('doc',18)+t('Metni indir','تنزيل النص'))}</div>
 ${metadata(c)}`)
 $('#ol-mode').onchange=e=>{mode=e.target.value;stop();renderMode()}
 renderMode();$('h3').focus({preventScroll:true})
}
function saveLabel(c){return savedList()[c.id]?t('Kaydı kaldır','إلغاء الحفظ'):t('Cihaza kaydet','حفظ على الجهاز')}
function renderMode(){
 const c=shown,[ttl,goal,body,q,a,term]=c.tr
 const block=$('#ol-content'),lang=ar&&c.ar?.[3]?'ar':'tr'
 const question=(prompt,answer)=>`<p dir="auto"><b>${esc(prompt)}</b></p><details><summary>${t('Yanıtı gör','إظهار الإجابة')}</summary><p dir="auto">${esc(answer)}</p></details>`
 const listen=l=>button('sound-'+l,icon('sound',18)+(l==='ar'?'العربية':'Türkçe')+(c.audio?' · '+pretty(c.audio[l][1]):''))
 const content={
  read:()=>markup(lang,c[lang][2])+question(c[lang][3],c[lang][4]),
  easy:()=>`<div class="ol-easy" dir="auto">${c.simple.split(/\n+|(?<=[.!?])\s+/).map(x=>`<p>${esc(x)}</p>`).join('')}</div>`,
  dual:()=>`<div class="ol-dual" translate="no">${markup('tr',body)}${markup('ar',c.ar[2])}</div>${question(ar&&c.ar[3]||q,ar&&c.ar[4]||a)}`,
  listen:()=>row(listen('tr')+(c.ar?listen('ar'):'')+button('stop',t('Durdur','إيقاف')))+`<div id="ol-transcript">${markup(ar&&c.ar?'ar':'tr',ar&&c.ar?c.ar[2]:body)}</div>`,
  card:()=>`<div class="ol-card" translate="no"><strong lang="tr">${esc(term)}</strong>${c.ar?.[5]?markup('ar',c.ar[5]):''}<details><summary>${t('Kartı çevir','اقلب البطاقة')}</summary>${markup('tr',c.simple)}</details></div>`,
  visual:()=>picture(c,ar,esc),
  sheet:()=>markup(lang,c[lang][3])+`<label>${t('Yanıtını dene','جرّب الإجابة')}<textarea rows="3" maxlength="900" dir="auto">${esc(response)}</textarea></label><details><summary>${t('Yanıtı karşılaştır','قارن الإجابة')}</summary>${markup(lang,c[lang][4])}</details>`+button('sheet',t('Düzenlenebilir kâğıdı indir','نزّل ورقة قابلة للتعديل')),
  light:()=>markup('tr',c.simple)+button('light',t('Küçük metni indir','تنزيل نص صغير')+' · '+pretty(bytes(light(c))))
 }
 block.innerHTML=content[mode]()
 if(mode==='sheet')block.querySelector('textarea').oninput=e=>response=e.target.value
}


// A quick first play may precede service worker activation on a slow network.
async function recording(c,l){
 const path=audioURL(c,l)
 const direct=!navigator.serviceWorker?.controller
 const res=await fetch(path)
 if(res.ok&&direct&&window.caches&&/^\/oer\/(tr|ar)\d+\.mp3$/.test(path)){
  try{
   const shell=await caches.open('esit-sinif-shell-v67')
   await shell.put(path,res.clone())
  }catch{}
 }
 return res
}
async function play(btn,l,c){
 stop();tts.stop();tts.unlock()
 const text=c.audio?[c[l][0],c[l][2],c[l][3]].join('. '):c[l][2]+(c[l][3]?' '+c[l][3]:'')
 $('#ol-transcript').innerHTML=markup(l,text)
 let active=true,audio,url
 const finish=stop=()=>{
  active=false;audio?.pause()
  if(url)URL.revokeObjectURL(url)
  tts.stop()
  btn.setAttribute('aria-pressed','false');stop=()=>{}
 }
 const fail=()=>{if(active){finish();announce(t('Ses açılamadı. Bu dil için cihaz sesi veya bağlantı gerekiyor.','تعذّر تشغيل الصوت. تحقّق من الاتصال أو صوت الجهاز.'))}}
 btn.setAttribute('aria-pressed','true')
 announce('')
 try{
  const res=c.audio?await recording(c,l):!demo?await fetch('/api/'+role+'/esitlik',{method:'POST',headers:{'Content-Type':'application/json','x-denk-session':getTabToken()},body:JSON.stringify({action:'speak',lang:l,text})}):null
  if(!res?.ok)throw Error()
  const blob=await res.blob()
  if(!active)return
  url=URL.createObjectURL(blob);audio=new Audio(url);audio.playbackRate=getPrefs().rate||1;audio.onended=finish;audio.onerror=fail
  await audio.play()
 }catch{
  if(!active)return
  tts.speak(text,{lang:l,onend:()=>{if(active)finish()},oncancel:finish,onerror:fail})
 }
}
function save(c,b){
 const key=savedKey()
 if(!key)return announce(t('Önce öğrenci hesabını aç.','سجّل دخولك أولاً.'))
 try{
  const saved=savedList(),remove=!!saved[c.id]
  if(remove)delete saved[c.id];else saved[c.id]=c
  localStorage.setItem(key,JSON.stringify(saved))
  b.textContent=saveLabel(c)
  announce(remove?t('Kaydettiklerinden kaldırıldı.','أزيل من المحفوظات.'):t('Metin bu cihazda Kaydettiklerim bölümünde.','النص محفوظ على هذا الجهاز.'))
 }catch{announce(t('Cihazda yer yok. Metin dosyasını indirebilirsin.','تعذّر الحفظ. يمكنك تنزيل الملف.'))}
}
dialog.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const a=b.dataset.ol,c=shown
 if(b.dataset.read)return read(all.find(x=>x.id===b.dataset.read))
 if(a==='close')dialog.close()
 if(a==='clear'){filters={grade:'',subject:'',view:'',query:''};list();$('#ol-query').focus()}
 if(a==='list'){const id=c.id;list();[...dialog.querySelectorAll('[data-read]')].find(b=>b.dataset.read===id)?.focus()}
 if(a==='save')save(c,b)
 if(['sheet','light','download'].includes(a))download(c,a)
 if(a?.startsWith('sound-'))play(b,a.slice(-2),c)
 if(a==='stop')stop()
 if(teacher&&(a==='adapt'||a==='new')){
  setBody('')
  editor($('.ol-body'),catalog,a==='adapt'?{...c,visual:describe(c)}:null,entry=>{
   all.unshift(entry);filters={grade:'',subject:'',view:'',query:''};read(entry,'Öğretmen onayıyla sınıf kitaplığına eklendi.')
  },()=>c?read(c):list())
  $('h3').focus()
 }
 if(a==='remove'&&teacher&&c?.mine){
  b.outerHTML=button('confirm','Kaldırmayı onayla')+button('keep','Vazgeç')
  $('[data-ol=keep]').focus()
 }
 if(a==='keep')read(c)
 if(a==='confirm'&&teacher&&c?.mine){
  b.disabled=true
  const r=await api(endpoint,{method:'POST',body:{action:'remove',id:c.id}})
  if(!b.isConnected)return
  if(r.status===200){all=all.filter(x=>x.id!==c.id);list('Sınıf listesinden kaldırıldı. Kaydedilen ders ilk bağlantıda kaldırılır. İndirilmiş dosyalar korunur.')}
  else{b.disabled=false;announce('Kaldırılamadı. Tekrar deneyin.')}
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-oer]')
 if(b){e.preventDefault();openLibrary(b)}
})
dialog.onclose=()=>{response='';revision++;stop();dialog.replaceChildren();if(opener?.isConnected)opener.focus()}
window.addEventListener('pagehide',()=>stop())
if(student){
 const id=new URLSearchParams(location.search).get('kitap')
 if(id&&/^class-[a-f0-9-]{36}$/.test(id))openLibrary(null,id)
}

