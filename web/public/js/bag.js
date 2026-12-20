import {reader as speechReader} from './speech.js'
import {readBag,bagFile} from './reader.js'

const html=document.documentElement
const lite=()=>html.dataset.saver==='on'
const storageKey='denk.saver'
function bindSaver(area){
  for(const button of area.querySelectorAll('[data-saver-toggle]')){
    button.setAttribute('aria-pressed',String(lite()))
    button.onclick=()=>{
      html.dataset.saver=lite()?'off':'on'
      let saved=false
      try{localStorage.setItem(storageKey,html.dataset.saver);saved=localStorage.getItem(storageKey)===html.dataset.saver}catch{}
      document.querySelectorAll('[data-saver-toggle]').forEach(b=>b.setAttribute('aria-pressed',String(lite())))
      const msg=button.parentElement.querySelector('[role=status]')
      msg.textContent=(lite()?'Düşük veri açık. ':'Düşük veri kapalı. ')+(saved?'Yeni açtığın derslerde uygulanır.':'Bu sayfa için uygulandı. Cihazına kaydedilemedi.')
      const audio=area.querySelector('#bp-audio')
      if(audio){audio.checked=!lite();audio.onchange()}
    }
  }
}
bindSaver(document)

function makeWeek(grade,catalog,profile,extra,audio){
  const picks=profile.grade===grade?(profile.suggestions||[]):[]
  const rows=catalog.rows.slice()
  const days=[]
  const take=fn=>{
    const n=rows.findIndex(fn)
    if(n!==-1)days.push(rows.splice(n,1)[0])
    return n!==-1
  }
  const count=extra?10:5
  let personal=false
  for(const p of picks.slice(0,3)){
    if(take(r=>r[0]===p.index))personal=true
  }
  const week=Math.floor(Date.now()/604800000)
  for(const subject of ['Matematik','Türkçe',grade<3?'Hayat Bilgisi':'Fen Bilimleri','Matematik','Türkçe']){
    if(days.length===count)break
    const options=rows.filter(r=>r[1]===subject&&r[4].length)
    if(options.length)take(r=>r===options[week%options.length])
  }
  for(const p of picks){
    if(days.length===count)break
    take(r=>r[0]===p.index)
  }
  while(days.length<count&&rows.length)if(!take(r=>r[4].length))take(()=>true)
  const {line,name}=catalog
  if(days.length!==count||!line||!name)throw Error('content')
  return {personal,pack:{grade,date:new Date().toLocaleDateString('tr-TR'),name,line,audio,days}}
}
const size=blob=>Math.ceil(blob.size/1024)+' KB'
// Reuse the parsed catalog and encoded audio when only the goal changes.
const resources=new Map()
function once(path,load){
  if(!resources.has(path)){
    if(resources.size>=12)resources.delete(resources.keys().next().value)
    const task=load().catch(e=>{if(resources.get(path)===task)resources.delete(path);throw e})
    resources.set(path,task)
  }
  return resources.get(path)
}
async function asset(path){
  const response=await fetch(path,{cache:'force-cache'})
  if(!response.ok)throw Error('missing')
  return response
}
async function recording(grade){
  const blob=await (await asset('/hafta/'+grade+'.mp3')).blob()
  const bytes=new Uint8Array(await blob.slice(0,3).arrayBuffer())
  if(blob.size<30000||!(bytes[0]===255||String.fromCharCode(...bytes)==='ID3'))throw Error('audio')
  return new Promise((ok,fail)=>{
    const reader=new FileReader()
    reader.onload=()=>ok('data:audio/mpeg;base64,'+reader.result.split(',')[1])
    reader.onerror=fail;reader.readAsDataURL(blob)
  })
}
const valid=n=>Number.isInteger(+n)&&+n>=1&&+n<=8
async function builder(area,{student='',profile={},teacher=false,share,more}={}){
  const {applyLook,currentLook,illustration,printColors,symbol}=await import('./study-look.js')
  const dialog=area.closest('dialog')
  const shared=new URLSearchParams(location.search)
  const look=currentLook(!!student||(!dialog&&shared.get('rol')==='ogrenci'))
  if(!dialog)applyLook(look)
  const start=valid(profile.grade)?+profile.grade:valid(shared.get('sinif'))?+shared.get('sinif'):1
  const key=student?'denk.bag.1.'+student:''
  const $=id=>area.querySelector('#bp-'+id)
  const packIcon='<svg aria-hidden="true" viewBox="0 0 126 120" fill="none" stroke="#243557" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="61" cy="62" r="52" stroke="none" fill="#ffdfa3"/><g transform="rotate(7 60 60)"><path d="M82 43l12-34 9-6 3 10-13 37z" fill="#fff3cb"/><path d="M93 43l10-29-9-4-10 28" fill="#fc907d"/><path d="M42 30V19a15 10 0 0 1 30 0v12"/><rect x="12" y="54" width="93" height="43" rx="9" fill="#785bd9"/><rect x="22" y="23" width="74" height="82" rx="23" fill="#23ae9a"/><path fill="#ffbd63" d="M23 38q6-19 32-18h9q26 0 31 18v15Q58 69 23 53Z"/><rect x="49" y="50" width="18" height="16" rx="6" fill="#fff9dd"/><rect x="32" y="72" width="53" height="27" rx="9" fill="#fff9dd"/><path d="M45 81v2m27-2v2m-18 3q4 6 9 0"/></g><path d="M14 12v14M7 19h14m89 61v14m-7-7h14" stroke="#e88627"/></svg>'
  area.innerHTML=`
    <div id="bp-form">
    <div class="bp-banner">${illustration(look,packIcon)}<div><strong>${teacher?'Sınıf için ders paketi':'5 günlük planın'}</strong><p>${teacher?'Sınıfı seçip kodu paylaşın.':'Şimdi çalış veya indirip evde aç.'}</p></div></div>
    <div id="bp-local" hidden class="bp-row"><button id="bp-open">Kayıtlı çantamı aç</button><button id="bp-remove">Kaydı sil</button></div>
    <div class="bp-grid">
      <label>Sınıf<select id="bp-grade">${Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'. sınıf</option>').join('')}</select></label>
      <label>Her gün<select id="bp-count"><option value="1">1 soru</option><option value="2">2 soru</option></select></label>
    </div>
    <div id="bp-share"></div>
    <label class="bp-row bp-audio-option"><input id="bp-audio" type="checkbox"> Sesli dersi ekle</label>
    <p id="bp-note"></p>
    <div class="bp-row" id="bp-actions" hidden><button class="bp-primary" id="bp-see">${teacher?'Önizle':'Çalışmaya başla'}</button><button id="bp-get"></button><button id="bp-save" ${key?'':'hidden'}>Bu cihazda sakla</button></div>
    <p id="bp-status" role="status"></p>
    <button id="bp-retry" hidden>Tekrar dene</button>
    ${key?`<details class="bp-options"><summary>İnternet ve kayıt ayarları</summary>
      <div><button data-saver-toggle>Düşük veri</button><p role="status"></p></div>
      <p>Görseller ve hareketler azalır. Videolar sen başlatınca açılır.</p>
      <p>İndirilen dosyayı cihazı kullanan herkes açabilir. Adın, numaran ve puanın dosyada yer almaz.</p>
      <button id="bp-more">Ödevlerimi de kaydet</button><p id="bp-report" role="status"></p>
    </details>`:''}
    </div>
    <div id="bp-preview" hidden><button id="bp-back">${symbol('back')} Çantama dön</button><section id="bp-reader" tabindex="-1" aria-label="Çanta içeriği"></section></div>`
  bindSaver(area)
  const grade=$('grade'),audio=$('audio'),count=$('count'),status=$('status'),reader=$('reader')
  grade.value=start
  audio.checked=!lite()
  let pack,file,seq=0,copy
  const back=$('back'),title=dialog?.querySelector('#bp-title')
  if(dialog){
    dialog.querySelector('.bp-head').prepend(back)
    back.hidden=true
  }
  function previewMode(active){
    if(dialog){
      back.hidden=!active
      title.hidden=active
    }
  }
  let previous
  const toTop=()=>dialog?dialog.scrollTo(0,0):window.scrollTo(0,0)
  const show=bag=>{
    previous=document.activeElement
    previewMode(true)
    $('form').hidden=true
    $('preview').hidden=reader.hidden=false
    readBag(reader,bag,speechReader)
    back.focus({preventScroll:true})
    toTop()
  }
  back.onclick=()=>{
    speechReader.stop()
    reader.replaceChildren()
    previewMode(false)
    $('preview').hidden=true
    $('form').hidden=false
    toTop()
    ;(previous?.closest('#bp-form')?previous:$('grade')).focus({preventScroll:true})
  }
  function refresh(){
    if(!key)return
    try{
      copy=JSON.parse(localStorage.getItem(key))
      if(copy&&(!valid(copy.grade)||![5,10].includes(copy.days?.length)||!copy.days.every(q=>Array.isArray(q)&&Array.isArray(q[4]))))throw Error()
      $('local').hidden=!copy
      if(copy)$('open').textContent='Kayıtlı çantam · '+copy.grade+'. sınıf · '+copy.date
    }catch{copy=null;$('local').hidden=true;status.textContent='Tarayıcı kaydı okunamadı. Dosyayı indirebilirsin.'}
  }
  refresh()
  if(!valid(profile.grade)&&copy){
    grade.value=copy.grade
    audio.checked=!!copy.audio&&!lite()
    count.value=copy.days.length/5
  }
  $('open').onclick=()=>show(copy)
  $('remove').onclick=()=>{
    if(!window.confirm('Bu cihazdaki kayıtlı çantan silinsin mi?'))return
    try{
      localStorage.removeItem(key)
      if(localStorage.getItem(key)!==null)throw Error()
      refresh();reader.hidden=true;reader.replaceChildren()
      status.textContent='Tarayıcıdaki çanta silindi. İndirilen dosyalar değişmedi.'
      grade.focus()
    }catch{status.textContent='Kayıt silinemedi.'}
  }
  async function prepare(){
    const id=++seq,g=+grade.value
    $('actions').hidden=$('retry').hidden=reader.hidden=true
    reader.replaceChildren()
    status.textContent='Haftalık dosya hazırlanıyor…'
    $('note').textContent=''
    share?.($('share'),g)
    try{
      const [css,catalog,sound]=await Promise.all([
        once('css',()=>asset('/css/bag.css').then(r=>r.text())),once('questions'+g,()=>asset('/hafta/'+g+'.json').then(r=>r.json())),
        audio.checked?once('audio'+g,()=>recording(g)).catch(()=>null):''
      ])
      if(seq!==id)return
      if(!css.includes('.bp-card')){resources.delete('css');throw Error()}
      const plan=makeWeek(g,catalog,profile,count.value==='2',sound||'')
      pack=plan.pack
      file=bagFile(pack,css+printColors(look))
      $('note').textContent=plan.personal?'İlk tekrar · '+pack.days[0][1]+' · '+pack.days[0][2]:teacher?'Ortak dosyada öğrenci bilgisi yok.':''
      $('get').innerHTML=symbol('restore')+' İndir · '+size(file)
      $('actions').hidden=false
      status.textContent=sound===null?'Ses kaydı alınamadı. Yazılı sürümü indirebilir veya tekrar deneyebilirsin.':''
      $('retry').hidden=sound!==null
    }catch{
      if(id!==seq)return
      status.textContent='Yeni çanta hazırlanamadı. Bağlantını kontrol et veya önceden indirdiğin dosyayı aç.'
      $('retry').hidden=false
    }
  }
  grade.onchange=count.onchange=audio.onchange=$('retry').onclick=prepare
  $('get').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(file);link.download='Denk-'+pack.grade+'-sinif-'+pack.date+'.html'
    area.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    status.textContent='İndirilenler klasöründeki dosyayı tarayıcında aç.'
  }
  $('see').onclick=()=>show(pack)
  $('save').onclick=()=>{
    try{
      const data=JSON.stringify(pack)
      localStorage.setItem(key,data)
      if(localStorage.getItem(key)!==data)throw Error()
      refresh()
      if(!copy)throw Error()
      status.textContent='Çantan kaydedildi. İnternetsiz çalışmak için dosyayı indir.'
    }catch{status.textContent='Kaydedilemedi. Depolama dolu veya kapalı olabilir. Dosyayı indir ya da ses kaydını çıkar.'}
  }
  if(more&&key)$('more').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    $('report').textContent='Ödevler kontrol ediliyor…'
    try{
      const x=await more()
      $('report').textContent=x.ok&&x.shell?x.lessons+' dersin metni kaydedildi. Video ve 3B içerikler için ağ gerekebilir.':x.reason==='storage'?'Depolama alanı yetersiz. Dosya indirmeyi dene.':'Çevrimdışı kullanım doğrulanamadı. Eğitim çantanı dosya olarak indir.'
    }catch{$('report').textContent='Ödevler kaydedilemedi.'}
    finally{b.disabled=false}
  }
  if(navigator.onLine===false&&copy){
    show(copy)
    status.textContent='Kayıtlı çantanı açabilirsin. Yeni çanta için internete bağlan.'
    $('retry').hidden=false
  }else prepare()
}

export async function openBag({teacher=false,api,more,qrSvg}){
  const dialog=document.createElement('dialog')
  dialog.className='bp bp-dialog'
  dialog.setAttribute('aria-labelledby','bp-title')
  dialog.innerHTML='<div class="bp-head"><h2 id="bp-title">'+(teacher?'Okul erişim noktası':'Eğitim çantam')+'</h2><button aria-label="Kapat" autofocus>×</button></div><div class="bp-body"><p role="status">Dersler hazırlanıyor…</p></div>'
  document.body.append(dialog);dialog.showModal()
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>{if(dialog.querySelector('#bp-reader:not([hidden])'))speechReader.stop();dialog.remove()}
  let student='',profile={},lan=[]
  try{if(!teacher)student=sessionStorage.getItem('es_student')||''}catch{}
  try{
    const path=teacher?'/api/teacher/connect':'/api/student/esitlik'
    const res=!navigator.onLine&&!teacher?null:await Promise.race([api(path,teacher?{}:{method:'POST',body:{action:'suggest'}}),new Promise(resolve=>setTimeout(resolve,3500))])
    if(teacher)lan=res?.data?.urls||[]
    else if(student&&student===sessionStorage.getItem('es_student'))profile=res?.data||{}
  }catch{}
  if(!dialog.open)return
  function share(out,grade){
    out.replaceChildren()
    const urls=[...new Set([...lan,location.origin])].filter(x=>{try{return /^https?:/.test(x)&&!['localhost','127.0.0.1','[::1]'].includes(new URL(x).hostname)}catch{return false}})
    const p=document.createElement('p')
    p.textContent=urls.length?(!document.querySelector('script[src$="denk-demo.js"]')&&(lan.length||location.protocol==='http:')?'Aynı okul ağına bağlanın. Öğrenciler kodu okutup dosyayı cihazlarına indirebilir.':'Bu bağlantı internet gerektirir. İnterneti olmayan öğrenciler için dosyayı indirip USB veya Bluetooth ile paylaşın.'):'Bu adres yalnızca bu bilgisayarda açılır. Dosyayı USB ile paylaşın veya okul sunucusunu yerel ağda başlatın.'
    out.append(p)
    for(const base of urls){
      const url=new URL('/canta.html?sinif='+grade,base).href
      const box=document.createElement('div')
      box.className='bp-qr'
      box.innerHTML=qrSvg(url,grade+'. sınıf için indirme kodu')
      const a=document.createElement('a');a.href=url;a.textContent=url;box.append(a);out.append(box)
    }
  }
  await builder(dialog.querySelector('.bp-body'),{student,teacher,profile,more,share:teacher?share:null}).catch(()=>{dialog.querySelector('.bp-body').textContent='Çanta açılamadı. Bağlantını kontrol edip tekrar dene.'})
}
const page=document.querySelector('#bp-standalone')
if(page)builder(page).catch(()=>{page.textContent='Çanta açılamadı. Bağlantını kontrol edip tekrar dene.'})

