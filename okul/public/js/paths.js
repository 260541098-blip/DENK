import {reader} from './speech.js'
import {themes,run,cancelWorkshop} from './workshop.js'
const captions=['İki dilli ders kartları','Sana uygun çalışma planı','Ailece bilgiyi doğrula']
const dialog=document.createElement('dialog')
dialog.id='learn-path'
dialog.setAttribute('aria-labelledby','lp-title')
document.body.append(dialog)
const cards=[
 ['Işık','Light','Işık bir cisme çarptığında yansıyabilir. Aynadaki görüntün buna örnektir.','Light can bounce off an object. Your reflection in a mirror is an example.'],
 ['Gölge','Shadow','Işığın önüne bir kitap koy. Kitabın arkasındaki karanlık bölge gölgedir.','Put a book in front of a light. The dark area behind it is a shadow.'],
 ['Saydam','Transparent','Saydam maddeler ışığı geçirir. Pencere camından dışarıyı görebilirsin.','Transparent materials let light pass through. You can see through a window.']
]
const find=s=>dialog.querySelector(s)
let page=0,lang=0,view
function drawCard(){
 reader.stop()
 const c=cards[page]
 view.innerHTML=`<div class="lp-row"><span>Kart ${page+1} / 3</span><button id="lp-lang">${lang?'Türkçe':'English'}</button></div>
 <article lang="${lang?'en':'tr'}"><h3>${c[lang]}</h3><p>${c[lang+2]}</p></article>
 <div class="lp-row"><button id="lp-say">Sesli dinle</button><button class="lp-next">${page===2?'Başa dön':'Sonraki kart →'}</button></div>
 <a href="/lab/#isik-golge">Işık ve gölge deneyini aç ↗</a>`
 find('#lp-lang').onclick=()=>{lang=1-lang;drawCard()}
 find('.lp-next').onclick=()=>{page=(page+1)%3;drawCard()}
 const button=find('#lp-say')
 button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true'){reader.stop();return}
  const reset=()=>button.setAttribute('aria-pressed','false')
  button.setAttribute('aria-pressed','true')
  reader.speak(c[lang]+'. '+c[lang+2],{lang:lang?'en':'tr',onend:reset,oncancel:reset})
 }
}
function choices(title,answers,onPick){
 view.innerHTML='<h3>'+title+'</h3>'
 for(const [i,t] of answers.entries()){
  const b=document.createElement('button')
  b.textContent=t;b.onclick=()=>{onPick(i);view.focus()};view.append(b)
 }
}
function plan(){
 choices('Bugün ne kadar zamanın var?',['5 dakika','15 dakika'],time=>{
  choices('Bir çikolatanın 8 eş parçasından 2’sini aldın. Hangi kesir senin payını gösterir?',['2/8','8/2','Henüz emin değilim'],i=>{
   view.innerHTML=`<h3>${i===0?'Doğru, şimdi sadeleştirelim.':'Pay ve paydayı birlikte inceleyelim.'}</h3><div class="lp-parts" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
    <p>8 eş parçanın 2’si boyalı. Pay 2, payda 8.</p><article><strong>${time?15:5} dakikalık planın</strong>
    <ol><li>2 dk · ${i?'Bir kâğıdı 8 eş parçaya böl ve 2 parçayı boya.':'2 ve 8’i ikiye bölerek kesri sadeleştir.'}</li>
    <li>3 dk · ${i?'Bu kez 3 parçayı boya ve kesrini yaz.':'Aynı miktarı 4 eş parçalı bir şekilde göster.'}</li>
    ${time?'<li>10 dk · Başka iki kesir çiz. Bir arkadaşına hangi parçaları boyadığını anlat.</li>':''}</ol></article>
    <button>Yeniden planla</button>`
   find('.lp-view button').onclick=plan
  })
 })
}
function family(){
 choices('Bir yapay zekâ “Ay kendi ışığını üretir” dedi. Ailenle ilk ne yaparsın?',['Hemen paylaşırım','Ders kitabındaki açıklamayla karşılaştırırım','Aynı soruyu tekrar sorarım'],i=>{
   view.innerHTML=`<h3>${i===1?'İyi bir kontrol yöntemi!':'Başka bir kaynağa bakalım.'}</h3><p>Ay, Güneş’ten gelen ışığı yansıtır. Bir yanıtın tekrarlanması doğruluğunu kanıtlamaz.</p><article><strong>Aile görevi</strong>
   ${['Ders kitabında Ay’ın nasıl göründüğünü bulduk.','Karanlık bir odada topa el feneri tutarak denedik.','İlk yanıttaki yanlışı kendi sözlerimizle anlattık.'].map(t=>'<label><input type="checkbox">'+t+'</label>').join('')}</article><p role="status">0 / 3 adım</p><button>Baştan dene</button>`
   view.querySelectorAll('input').forEach(c=>c.onchange=()=>{
    let n=view.querySelectorAll(':checked').length
    find('[role=status]').textContent=n===3?'Görev tamamlandı! Bulgularını öğretmeninle paylaş.':n+' / 3 adım'
   })
   find('.lp-view button').onclick=family
 })
}
dialog.addEventListener('close',()=>{cancelWorkshop();reader.stop();dialog.replaceChildren()})

// A short menu for each role. Codes point to the shared workshop catalog.
const menus={
 student:['Etkinliklerim',[
  ['Ders çalış',['00','01','02','03','08','06']],
  ['Kendimi geliştir',['10','11','12','16','17','18']],
  ['Destek al',['14','15','22','13']]
 ]],
 teacher:['Ders araçları',[
  ['Ders hazırla',['20','05','01','06']],
  ['Sınıfı destekle',['04','23','00','14','15','22']]
 ]],
 parent:['Aile atölyesi',[
  ['Birlikte dene',['21','07','24','22']],
  ['Destek ol',['15','14','02','00','12','17']]
 ]]
}
export function roleOf(){
 const b=document.body
 return b.classList.contains('ogretmen')?'teacher':b.classList.contains('ogrenci')?'student':b.classList.contains('veli')?'parent':b.dataset.role||(location.pathname.startsWith('/lab/')?'student':'guest')
}
const entry=code=>{
 const [t,j]=[...code].map(Number)
 return themes[t][3][j]||['Ek etkinlik',captions[t],[drawCard,plan,family][t]]
}
export function openTools(code,group=0){
 const role=roleOf()
 const menu=menus[role]
 if(!menu)return
 cancelWorkshop()
 reader.stop()
 const [title,groups]=menu
 if(code){
  group=groups.findIndex(([,items])=>items.includes(code))
  if(group<0)return
 }
 const [section,items]=groups[group]
 const label=c=>c==='13'?'Kendi konumu seç':entry(c)[1]
 dialog.dataset.theme=group
 dialog.classList.toggle('ws-menu',!code)
 dialog.innerHTML=`<div class="lp-row">${code?`<button id="ws-back">← ${title}</button>`:`<h2 id="lp-title" tabindex="-1">${title}</h2>`}<button aria-label="Kapat" id="lp-close">×</button></div>
 ${code?`<h2 id="lp-title" tabindex="-1">${label(code)}</h2>`:`<div class="lp-tabs">${groups.map(([name],i)=>`<button aria-pressed="${i===group}">${name}</button>`).join('')}</div>`}
 <div tabindex="-1" class="lp-view"></div>`
 find('#lp-close').onclick=()=>dialog.close()
 view=find('.lp-view')
 if(code){
  find('#ws-back').onclick=()=>openTools(null,group)
  run(view,entry(code)[2])
 }else{
  dialog.querySelectorAll('.lp-tabs button').forEach((b,i)=>b.onclick=()=>openTools(null,i))
  view.innerHTML=`<div class="ws-grid" aria-label="${section}">${items.map(c=>`<button data-task="${c}"><span>${entry(c)[0]}</span><strong>${label(c)}</strong></button>`).join('')}</div>`
  view.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>openTools(b.dataset.task))
 }
 if(!dialog.open)dialog.showModal()
 find('#lp-title').focus({preventScroll:true})
 dialog.scrollTop=0
}
