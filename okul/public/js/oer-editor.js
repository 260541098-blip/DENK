import {api,esc} from './common.js'
import {describe} from './oer-art.js'
import {analyze} from './oer-analyze.js'

export function editor(el,catalog,item,done,cancel){
 let row=item?.tr||[],copy=!!item
 const input=(name,label,max,value='',lines=0,required=true)=>`<label>${label}${lines?`<textarea rows="${lines}"`:'<input type="text"'} name="${name}" maxlength="${max}" ${required?'required':''} ${lines?`>${esc(value)}</textarea>`:`value="${esc(value)}">`}</label>`
 const rights=`<label class="ol-check"><input type="checkbox" name="rights" required>Bu metni uyarlama ve seçtiğim açık lisansla paylaşma hakkım var.</label>`
 el.innerHTML=`<button type="button" class="ol-link" data-exit>Kitaplığa dön</button>
 <h3 tabindex="-1">Materyal hazırla</h3>
 <form class="ol-edit">
 <div class="ol-pair"><label>Sınıf<select name="grade">${Array.from({length:8},(_,i)=>`<option value="${i+1}" ${item?.grade===i+1?'selected':''}>${i+1}. sınıf</option>`).join('')}</select></label>
 ${input('subject','Ders',70,item?.subject||'')}</div>
 ${input('title','Konu başlığı',110,row[0])}
 ${input('body','Türkçe metin',1600,row[2],5)}
 <p class="hint">Öğrenci adı veya özel bilgi eklemeyin. Kısa cümlelerle bir örnek verin.</p>
 <label>Metnin kaynağı<select name="origin" ${copy?'disabled':''}><option value="own">Kendi hazırladığım metin</option><option value="adapted" ${copy?'selected':''}>Açık lisanslı bir eserden uyarlama</option></select></label>
 <fieldset class="ol-source"><legend>Özgün eser</legend>
 ${input('sourceTitle','Eser adı',200,item?.sourceTitle)}
 ${input('sourceAuthor','Hazırlayan kişi veya kurum',100,item?.author)}
 ${input('url','Özgün kaynak bağlantısı (https)',600,item?.url)}
 ${input('changes','Neleri değiştirdiniz?',400,copy?'Denk’in Türkçe ve Arapça anlatım, soru ve şema içeren dersinden sınıf için uyarlandı. ':'',2)}
 </fieldset>
 <div class="ol-pair">${input('author','Hazırlayan veya uyarlayan',100)}
 <label>Paylaşım lisansı<select name="license" ${copy?'disabled':''}><option>CC BY-SA 4.0</option><option>CC BY 4.0</option></select></label></div>
 <p class="hint" data-license></p>
 ${rights}
 <div class="ol-line"><button type="button" class="btn btn-secondary" data-analyze>Metni çözümle</button>
 ${document.querySelector('script[src*="denk-demo"]')?'':'<button type="button" data-ai class="btn btn-quiet">Okul yapay zekâsıyla hazırla</button>'}</div>
 <p class="hint">Metin çözümleme, cihazda TextRank ile öne çıkan cümleleri seçer. Önerileri kontrol edip düzenleyin.</p>
 <p data-result role="status"></p>
 <section data-draft hidden><h3 tabindex="-1">Düzenle ve incele</h3>
 ${input('goal','Öğrenme hedefi',320,row[1])}
 ${input('simple','Kolay okuma',900,item?.simple,3)}
 ${input('term','Kavram',110,row[5])}
 ${input('question','Çalışma sorusu',380,row[3],2)}
 ${input('answer','Yanıt',480,row[4],2)}
 ${input('arabic','Arapça anlatım (isteğe bağlı)',2000,item?.ar?.[2],3,false)}
 <p class="hint">Arapça metin yoksa iki dilli seçenek gösterilmez.</p>
 ${input('visual','Şema açıklaması',550,item?.visual,3)}
 <button type="button" class="btn btn-secondary" data-review>Öğrenci görünümünü incele</button>
 <section data-preview hidden><article></article>
 <label class="ol-check"><input type="checkbox" name="approved" required>İçeriği, kaynak bilgisini ve lisansı kontrol ettim. Öğrencilerle paylaşmayı onaylıyorum.</label>
 <button class="btn btn-primary" type="submit">Kitaplığa ekle</button><p role="status" data-status></p></section>
 </section></form>`
 const $=s=>el.querySelector(s),form=$('form'),f=form.elements
 if(copy){for(const k of ['sourceTitle','sourceAuthor','url'])f[k].readOnly=true;f.license.value=item.license}
 f.arabic.dir='rtl';f.arabic.lang='ar'
 const preview=$('[data-preview]'),draft=$('[data-draft]'),status=$('[data-result]')
 const showSource=()=>{
  const on=f.origin.value==='adapted'
  $('.ol-source').hidden=$('.ol-source').disabled=!on
  f.url.type='url'
  f.url.pattern='https://.+'
 }
 showSource()
 f.origin.onchange=showSource
 const explain=()=>{
  const same=f.license.value==='CC BY-SA 4.0'
  $('[data-license]').innerHTML=`Atıf yapın, değişiklikleri belirtin.${same?' Uyarlamayı aynı lisansla paylaşın.':''} <a href="https://creativecommons.org/licenses/${same?'by-sa':'by'}/4.0/deed.tr" target="_blank" rel="noopener noreferrer">Koşulları okuyun</a>`
 }
 explain();f.license.onchange=explain
 $('[data-exit]').onclick=cancel
 let revision=0,reviewed=null
 function invalidate(){
  revision++;reviewed=null;f.approved.checked=false;preview.hidden=true
 }
 form.oninput=e=>{
  if(e.target===f.approved)return
  invalidate()
  if(e.target===f.body){
   draft.hidden=true;status.textContent=''
   const source=catalog.find(c=>c.tr[2]===f.body.value.trim())
   if(source&&source.id!==item?.id){
    item={...source,visual:describe(source)};copy=true;row=item.tr
    f.origin.value='adapted';f.license.value=item.license
    f.origin.disabled=f.license.disabled=true
    for(const k of ['sourceTitle','sourceAuthor','url']){f[k].value=k==='sourceAuthor'?item.author:item[k];f[k].readOnly=true}
    f.changes.value='Denk’in Türkçe ve Arapça anlatım, soru ve şema içeren dersinden sınıf için uyarlandı.'
    f.rights.checked=false;showSource();explain()
    status.textContent='Bu metin kitaplıkta var. Özgün kaynak ve lisans bilgileri eklendi.'
   }
  }
 }
 const value=k=>f[k].value.trim()
 async function run(ai){
  if(!value('body')||!value('title')||!f.rights.checked){
   const missing=!value('title')?f.title:!value('body')?f.body:f.rights
   status.textContent='Başlık ve metin girin, kullanım hakkınızı doğrulayın.';missing.focus();return
  }
  invalidate()
  const token=revision
  let data=analyze(value('body'),value('title'),catalog)
  let note='Cihazda taslak hazırlandı. Sesli okuma ve küçük metin dosyası, onaylanan içerikten hazırlanır.'
  if(ai){
   status.textContent='Okul modeli çalışıyor…'
   $('[data-ai]').disabled=true
   const r=await api('/api/teacher/oer',{method:'POST',body:{action:'assist',grade:+f.grade.value,rights:true,body:value('body')}})
   if(!form.isConnected)return
   $('[data-ai]').disabled=false
   if(token!==revision||!form.isConnected)return
   if(r.status===200){data={...data,...r.data};note='Okul modeli taslağını ve çeviriyi kontrol edin.'}
   else note='Okul modeline ulaşılamadı. Cihazda metin çözümleme kullanıldı.'
  }
  if(copy&&value('body')===row[2])Object.assign(data,{term:row[5],visual:item.visual})
  else data.visual='İlk kutuda '+value('title')+', ikinci kutuda '+data.term+' yazıyor. '+data.simple
  for(const k of ['simple','question','answer','term','goal','arabic','visual'])f[k].value=(data[k]||'').slice(0,f[k].maxLength)
  status.textContent=note+(data.arabic?'':' Arapça anlatımı siz ekleyebilirsiniz.')+(data.glossary?' Kavram önerisi · '+data.glossary:'')
  draft.hidden=false;draft.querySelector('h3').focus()
 }
 $('[data-analyze]').onclick=()=>run(false)
 if($('[data-ai]'))$('[data-ai]').onclick=()=>run(true)
 $('[data-review]').onclick=()=>{
  invalidate()
  for(const control of form.querySelectorAll('input,select,textarea')){
   if(control===f.approved||control.matches(':disabled'))continue
   if(!control.reportValidity())return
   if(control.required&&!control.value.trim()){control.focus();return}
  }
  const arabic=value('arabic')
  if(arabic&&!/[ء-ي]/.test(arabic)){status.textContent='Arapça metni kontrol edin.';f.arabic.focus();return}
  const origin=value('origin')
  const tr=['title','goal','body','question','answer','term'].map(value)
  const ar=arabic?(copy&&arabic===item.ar?.[2]&&tr.every((x,i)=>x===row[i])?item.ar:['','',arabic,'','','']):null
  const author=origin==='own'?value('author'):value('sourceAuthor')
  reviewed={action:'publish',origin,subject:value('subject'),grade:+value('grade'),tr,ar,simple:value('simple'),visual:value('visual'),sourceTitle:value('sourceTitle'),url:value('url'),changes:value('changes'),author,editor:value('author'),license:value('license'),rights:true}
  preview.hidden=false
  $('article').innerHTML=`<h4 tabindex="-1">${esc(tr[0])}</h4><p>${esc(tr[1])}</p><p>${esc(tr[2])}</p>${ar?`<p lang="ar" dir="rtl">${esc(arabic)}</p>`:''}<p><b>Kolay okuma</b> · ${esc(reviewed.simple)}</p><p><b>${esc(tr[5])}</b> · ${esc(reviewed.visual)}</p><p>${esc(tr[3])}</p><details><summary>Yanıtı gör</summary>${esc(tr[4])}</details><p>${esc(author)} · ${esc(reviewed.license)}</p>${origin==='adapted'?`<p>${esc(reviewed.sourceTitle)} · ${esc(reviewed.url)}</p><p>Uyarlayan · ${esc(reviewed.editor)}</p><p>${esc(reviewed.changes)}</p>`:''}`
  $('article h4').focus()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!reviewed||!f.approved.checked||!f.rights.checked||preview.hidden)return
  const button=$('button[type=submit]');button.disabled=true
  const r=await api('/api/teacher/oer',{method:'POST',body:{...reviewed,approved:true}})
  if(!form.isConnected)return
  if(r.status===201)done(r.data)
  else{button.disabled=false;$('[data-status]').textContent=r.data?.message||'Eklenemedi. Bağlantınızı kontrol edin.'}
 }
}
