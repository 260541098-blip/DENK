import {icon,esc,toast} from './common.js'
import {offlineGet,offlinePost,cachePut} from './offline.js'
import {lessons,plan} from './lessons.js'
import {labels} from './labels.js'
import {play,stopReading} from './bridge.js'
import {missions,art,people} from './jobs.js'
const path='/api/student/future'
const owner=()=>sessionStorage.getItem('es_student')
const key=id=>'denk.flex.1.'+id
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const isAr=()=>document.body.dataset.bridge==='ar'
const t=(tr,ar)=>isAr()?ar:tr
const name=()=>t('Geleceğimi keşfediyorum','أكتشف مستقبلي')
let pendingFor=''
export function updateInvitation(invite){
 pendingFor=invite?owner():''
 const el=document.querySelector('.fp-start [data-invitation]')
 if(el)el.hidden=pendingFor!==owner()
}
export function flexLink(){
 const state=load(key(owner()))
 const text=state.session?.index>=state.session?.ids?.length?t('Planın tamamlandı','اكتملت خطتك'):state.session? t('Kaldığın yerden devam et','تابع من حيث توقفت'):t('Esnek ders','درس مرن')
 return `<a href="#esnek" class="fp-start" data-skip-lang>${icon('clock',22)} <b>${text}</b> <span>${state.time?esc(state.time)+' · ':''}${t('5, 10 veya 15 dk','5 أو 10 أو 15 دقيقة')}</span><strong data-invitation ${pendingFor===owner()?'':'hidden'}>${t('Öğretmenin 5 dk önerdi','يقترح معلمك خمس دقائق')}</strong></a>`
}
const home=()=>`<a class="fp-link" href="#">${t('Öğrenci paneli','لوحة الطالب')}</a>`
const back=()=>`<div class="fp-line fp-nav">${home()} <a class="fp-link" href="#gelecek">${name()}</a></div>`
const link=()=>`<a href="#esnek" class="fp-link">${t('Esnek ders','درس مرن')}</a>`
function head(text){return `<h2 id="stage-h" tabindex="-1">${esc(text)}</h2>`}
function btn(action,title,primary=false){
 return `<button type="button" class="btn ${primary?'btn-primary':'btn-quiet'}" data-fp="${action}">${title}</button>`
}
const choices=(key,items,selected)=>items.map((v,n)=>`<button type="button" class="btn btn-quiet" data-fp="${key}-${n}" aria-pressed="${selected===n}"><bdi dir="${/^[+0-9]/.test(v)?'ltr':'auto'}">${esc(v)}</bdi></button>`).join('')
export async function future(stage,view,sub){
 const id=owner()
 if(!id)return
 stage.className='stage fp-stage'
 stage.innerHTML='<div class="fp" data-skip-lang aria-busy="true">…</div>'
 const root=stage.firstElementChild,state=load(key(id))
 const $=s=>root.querySelector(s)
 const alive=()=>root.isConnected&&id===owner()
 const r=await offlineGet(path)
 if(!alive())return
 if(r.status!==200&&r.status!==0){root.textContent=r.data?.message||'Tekrar giriş yap.';return}
 let profile=r.data||{},lang,ar,idx,question,waiting=false,results='',finished=false
 if(profile.invite&&state.session?.index>=state.session?.ids?.length)delete state.session
 if(r.status===200)updateInvitation(profile.invite)
 const job=Number(sub)
 const active=view==='gelecek'&&sub!==undefined&&Number.isInteger(job)&&job>=0&&job<people.length
 const d=state.draft?.job===job?state.draft:{job,a:0,b:0}
 const record=()=>{
  try{if(alive())localStorage.setItem(key(id),JSON.stringify(state))}catch{toast(t('Bu cihazda yer açılamadı.','لا توجد مساحة على هذا الجهاز.'))}
 }
 const sync=async(body,patch)=>{
  const res=await offlinePost(path,body,'Esnek ders ve meslekler')
  if(!alive())return false
  if(res.status!==200){toast(t('Kayıt yapılamadı. Tekrar dene.','تعذر الحفظ. حاول مرة أخرى.'));return false}
  profile=res.queued?{...profile,...patch}:res.data
  if(!res.queued)updateInvitation(profile.invite)
  if(res.queued)toast(t('Bağlanınca gönderilecek.','سيتم الإرسال عند الاتصال.'))
  cachePut(path,profile)
  return true
 }
 const allDone=()=>new Set([...(profile.done||[]),...(state.completed||[])])
 const bridge=load('denk.bridge.1.'+id)
 const grade=profile.grade||bridge.school||8
 const messages={time:['Birlikte zaman ayıracağız.','سنخصص وقتًا معًا.'],share:['Ev işlerini paylaşacağız.','سنتقاسم العمل المنزلي.'],try:['Teknik görevde sıra sende.','دورك في المهمة التقنية.']}
 const requests={time:['Zamanımı planlayalım','لننظّم وقتي'],tech:['Teknik görev almak istiyorum','أريد مهمة تقنية'],return:['Derslere dönmek istiyorum','أريد العودة إلى الدراسة']}
 function support(){
  const asked=profile.request?.kind
  return `<details class="fp-help" ${asked?'open':''}><summary>${t('Öğretmenimden destek iste','أطلب مساعدة المعلم')}</summary>
   <p>${t('Seçtiğin mesaj öğretmenine gider. Nedenini anlatman gerekmiyor.','تصل الرسالة التي تختارها إلى المعلم. لا داعي لشرح السبب.')}</p>
   <div class="fp-line">${asked?`<strong>${t('İsteğin','طلبك')} · ${t(...requests[asked])}</strong>${btn('cancel',t('Geri çek','إلغاء'))}`:Object.entries(requests).map(([k,v])=>btn('ask-'+k,t(...v))).join('')}</div></details>`
 }
 function gallery(){
  const done=allDone()
  return `<div class="fp-line fp-nav">${home()}${link()}</div>${head(name())}
  <p>${t('Kadın bilim insanları ve tasarımcılarla tanış. Merak ettiğin bir alanı seç, ilk görevini dene.','تعرّف إلى عالمات ومصممات. اختر مجالاً يثير فضولك وجرّب مهمتك الأولى.')}</p>
  <div class="fp-line"><strong>${t('Tamamladıklarım','أنجزت')} · <bdi dir="ltr">${done.size} / 8</bdi></strong><progress max="8" value="${done.size}" aria-label="${t('Meslek görevleri','المهام')}"></progress></div>
  <div class="fp-jobs">${people.map((p,i)=>`<a href="#gelecek/${i}">${art(i)}<span><b>${esc(p[ar?'ar':'tr'][0])}</b><small dir="ltr">${esc(p.name)}</small></span>${done.has(i)?`<strong aria-label="${t('Tamamlandı','تم')}">✓</strong>`:''}</a>`).join('')}</div>
  ${support()}<a href="#kesfet/stem" class="fp-link">${t('Diğer STEM etkinlikleri','أنشطة علمية أخرى')}</a>`
 }
 function challenge(){
  const p=people[job],m=missions[job],f=p[ar?'ar':'tr']
  const controls=(pos,k)=>`<fieldset><legend>${esc(m[pos][idx])}</legend><div class="fp-line">${choices(k,m[pos+1][idx].split('|'),d[k])}</div></fieldset>`
  const [pass,value]=m[6](d.a,d.b)
  return `<div class="fp-line fp-nav"><a class="fp-link" href="#gelecek">${name()}</a>${link()}</div>
   <div class="fp-intro">${art(job)}<div>${head(f[0])}<b><bdi>${esc(p.name)}</bdi> · ${esc(f[1])}</b></div></div>
   <p>${esc(f[2])} <a class="fp-link" target="_blank" rel="noopener noreferrer" href="${esc(p.url)}">${t('Kaynak','المصدر')}</a></p>
   <section class="fp-board"><h3>${esc(m[0][idx])}</h3><p>${esc(m[1][idx])}</p>
   <div class="fp-model" dir="ltr"><output aria-live="polite">${esc(value)}</output></div>
   ${finished?'':`<div class="fp-pair">${controls(2,'a')}${controls(4,'b')}</div>`}
   <div role="status" tabindex="-1" id="fp-feedback">${finished?'✓ '+t('Görevi tamamladın!','أحسنت! أنجزت المهمة.'):results?esc(m[7][idx]):''}</div>
   <div class="fp-line">${finished?`<a class="btn btn-primary" href="#gelecek">${t('Alanlara dön','العودة إلى المجالات')}</a>${btn('redo',t('Yeniden dene','حاول مجددًا'))}`:btn('check',t('Kontrol et','تحقّق'),true)}</div>
   </section>`
 }
 function notices(){return `   ${profile.invite?`<p class="fp-note">${t('Öğretmenin 5 dakika ile başlamanı önerdi.','يقترح معلمك البدء بخمس دقائق.')}</p>`:''}
   ${profile.promise?`<p class="fp-note">${t('Ailenden','من عائلتك')} · ${t(...messages[profile.promise])}</p>`:''}
`}
 function setup(){
  const minutes=[5,10,15]
  const n=profile.invite?0:state.duration||0
  if(state.selection===undefined||profile.invite&&state.seenInvite!==profile.invite)state.selection=n
  if(profile.invite)state.seenInvite=profile.invite
  return `${back()}${head(t('Esnek ders','درس مرن'))}
   ${notices()}
   <section class="fp-board"><h3>${t('Bugün ne kadar vaktin var?','كم لديك من الوقت اليوم؟')}</h3>
    <div class="fp-line fp-duration">${choices('duration',minutes.map(n=>n+t(' dk',' دقائق')),state.selection)}</div>
    <p>${t('Her kısa ders yaklaşık 5 dakika. Ara verdiğinde yerini bu cihazda saklarız.','كل درس حوالي 5 دقائق. نحفظ مكانك على هذا الجهاز عند التوقف.')}</p>
    <label class="fp-line">${t('Bana uygun saat (isteğe bağlı)','الوقت المناسب لي (اختياري)')}<input type="time" value="${esc(state.time||'')}" id="fp-time"></label>
    <p class="hint">${t('Saat yalnızca bu cihazda görünür.','يظهر الوقت على هذا الجهاز فقط.')}</p>
    ${btn('start',t('Başla','ابدأ'),true)}
   </section>${support()}`
 }
 function lesson(){
  const s=state.session
  if(!s)return setup()
  if(s.index>=s.ids.length)return `${back()}${notices()}${head(t('Bugünkü planın bitti!','أنجزت خطتك!'))}<p>${s.ids.length} / ${s.ids.length} · ${t('Ders tamamlandı','اكتملت الدروس')}</p><div class="fp-line">${btn('reset',t('Yeni plan','خطة جديدة'),true)}${home()}</div>${support()}`
  const n=s.ids[s.index],item=lessons[n]
  const translations=library?.[lang]?.[n]
  const [title,body,q,opts,why]=question=translations||[item.title,item.body,item.question,item.choices,item.why]
  const answered=s.choice!==null,correct=s.choice===item.correct
  const voice=translations?lang:'tr',u=labels[voice]
  return `${back()}${notices()}<div class="fp-line"><strong><bdi dir="ltr">${s.index+1} / ${s.ids.length}</bdi> · ${s.ids.length*5} ${t('dk','دقائق')}</strong><progress value="${s.index+(answered&&correct?1:0)}" max="${s.ids.length}" aria-label="${u.progress}"></progress></div>
  <section class="fp-board" lang="${voice}" dir="${voice==='ar'?'rtl':'ltr'}">${head(title)}<p>${esc(body)}</p>
   <button class="btn btn-quiet" data-fp="play" aria-pressed="false">${icon('sound',19)} ${u.listen}</button>
   <p><b>${esc(q)}</b></p><div class="fp-line fp-options">${opts.map((o,j)=>`<button class="btn btn-secondary" data-fp="choice-${j}" ${answered?'disabled':''} aria-pressed="${s.choice===j}">${esc(o)}</button>`).join('')}</div>
   ${answered?`<div tabindex="-1" role="status" id="fp-feedback"><b>${correct?u.success:u.retry}</b><p>${esc(why)}</p>${btn('why',icon('sound',18)+' '+u.listen)}</div>${btn(correct?'next':'again',correct?(s.index+1===s.ids.length?t('Planı bitir','إنهاء الخطة'):u.next):u.again,true)}`:''}
  </section><div class="fp-line">${btn('pause',t('Kaydet ve ara ver','احفظ وتوقف'))}
  <details><summary>${t('Planı değiştir','تغيير الخطة')}</summary><p>${t('Tamamlanan dersler saklanır.','تبقى الدروس المكتملة محفوظة.')}</p>${btn('reset',t('Yeniden planla','خطة جديدة'))}</details></div>${support()}`
 }
 let library
 if(view==='esnek')try{library=await fetch('/dil/lessons.json').then(res=>res.json())}catch{}
 function draw(focus=''){
  if(!alive())return
  lang=document.body.dataset.bridge||'tr'
  ar=lang==='ar';idx=Number(ar)
  root.lang=document.documentElement.lang;root.dir=ar?'rtl':'ltr'
  root.removeAttribute('aria-busy')
  root.innerHTML=view==='esnek'?lesson():active?challenge():gallery()
  const el=focus&&$(focus)
  if(el){el.focus({preventScroll:true});el.scrollIntoView({block:focus==='#stage-h'?'start':'nearest'})}
 }
 draw('#stage-h')
 root.onchange=e=>{if(e.target.id==='fp-time'){state.time=e.target.value;record()}}
 root.onclick=async e=>{
  const b=e.target.closest('[data-fp]')
  if(!b||!alive()||waiting)return
  const [act,arg]=b.dataset.fp.split('-'),n=Number(arg)
  const s=state.session
  if(act==='why'||act==='play'){
   const l=library?.[lang]&&lang!=='tr'?lang:'tr'
   return play(b,l+(act==='why'?'w':'')+s.ids[s.index],l,act==='why'?question[4]:question.slice(0,4).flat().join('. '))
  }
  stopReading()
  let focus='#stage-h'
  const post=async(body,patch)=>{
   b.disabled=true;waiting=true
   try{return await sync(body,patch)}finally{waiting=false;b.disabled=false}
  }
  if(act==='ask'||act==='cancel'){
   const kind=arg||null
   if(!await post({action:'request',kind},{request:kind?{kind}:null}))return
   focus='.fp-help summary'
   toast(t('İstek güncellendi.','تم تحديث الطلب.'))
  }else if(act==='a'||act==='b'){
   d[act]=n;state.draft=d;results='';focus=`[data-fp="${b.dataset.fp}"]`
  }else if(act==='check'){
   const m=missions[job]
   if(!m[6](d.a,d.b)[0])results=m[7][idx]
   else{
    const done=[...new Set([...allDone(),job])]
    if(!await post({action:'complete',id:job},{done}))return
    finished=true;state.completed=done;delete state.draft
   }
   focus='#fp-feedback'
  }else if(act==='redo'){d.a=d.b=0;finished=false;results=''}
  else if(act==='duration'){state.selection=n;focus=`[data-fp="duration-${n}"]`}
  else if(act==='start'){
   state.duration=state.selection
   const history=[...(bridge.answers||[]),...(state.history||[])]
   const ids=plan(grade,0,history,bridge.school===grade?bridge.priority:[]).flatMap(x=>x.ids).slice(0,state.selection+1)
   state.session={ids,index:0,choice:null};delete state.selection
  }else if(act==='choice'&&s.choice===null){
   const lesson=s.ids[s.index]
   if(n===lessons[lesson].correct&&!await post({action:'lesson',id:lesson},{invite:null}))return
   state.history=[...(state.history||[]),{lesson,choice:n,at:Date.now()}].slice(-120)
   s.choice=n;focus='#fp-feedback'
  }else if(act==='again'){s.choice=null}
  else if(act==='next'){s.choice=null;s.index++}
  else if(act==='reset'){delete state.session;delete state.selection}
  else if(act==='pause'){record();location.hash='';return}
  record();draw(focus)
 }
 root.redraw=()=>draw()
}

