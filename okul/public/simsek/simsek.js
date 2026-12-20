import {buildSimsek,defaults,profileKey} from './model.js'
import * as T from '/vendor/three/three.module.js'
import {ask} from '/js/answers.js'
import {setupVoice} from '/js/voice.js'

const $=id=>document.getElementById(id),form=document.querySelector('form'),box=document.querySelector('textarea'),btn=form.querySelector('button:not([type])')
const topics=[
['🌍 Doğa ve Bilim',
['Gökyüzü neden mavi?','Güneş ışığında birçok renk vardır. Havadaki minicik tanecikler mavi ışığı kırmızı ışıktan daha çok dağıtır. Bu yüzden gökyüzünün her yanından gözümüze mavi ışık gelir.'],
['Yağmur nasıl oluşur?','Güneş, denizlerdeki ve göllerdeki suyu ısıtır. Suyun bir kısmı buhar olup havaya karışır. Buhar soğuyunca minik damlacıklar oluşur. Bunlar bulutları oluşturur. Damlacıklar birleşip ağırlaşınca yağmur olarak yere düşer.'],
['Güneş neden sıcaktır?','Güneş’in merkezinde hidrojen denen çok küçük parçacıkların çekirdekleri birleşir. Bu sırada çok fazla enerji açığa çıkar. Bu enerji Güneş’i sıcak tutar ve ışık olarak bize ulaşır.'],
['Gökkuşağı nasıl oluşur?','Güneş ışığı yağmur damlasına girerken yön değiştirir ve renklerine ayrılır. Işık damlanın içinde yansıyıp dışarı çıkar. Birçok damladan gelen renkleri gökyüzünde kocaman bir yay gibi görürüz.'],
['Gece ve gündüz nasıl oluşur?','Dünya kendi etrafında döner. Yaşadığımız yer Güneş’e dönükken gündüz olur. Dünya döndükçe yaşadığımız yer karanlıkta kalır ve gece olur. Bir tam dönüş yaklaşık 24 saat sürer.']],
['🐾 Hayvanlar',
['Balıklar nasıl nefes alır?','Balıklar ağızlarına su alır. Su, solungaç denen organlarından geçer. Solungaçlar suda çözünmüş oksijeni alıp kana geçirir. Bizim akciğerlerimiz de oksijeni havadan alır.'],
['Kuşlar nasıl uçar?','Kuşlar kanatlarıyla havayı aşağı ve geriye iter. Hava da kuşu yukarı ve ileri doğru iter. Bazı kuşlar yükselen havadan yararlanarak kanat çırpmadan da süzülebilir.'],
['Kediler neden miyavlar?','Kediler bize bir şey anlatmak için miyavlayabilir. Acıkmış, oyun oynamak istemiş ya da kapının açılmasını bekliyor olabilirler. Ne istediklerini anlamak için nereye baktıklarına ve nasıl davrandıklarına dikkat edebilirsin.'],
['Arılar nasıl bal yapar?','Arılar çiçeklerden nektar denen tatlı bir sıvı toplar. Vücutlarındaki özel maddeler nektarın içindeki şekerleri değiştirir. Arılar nektarı peteklere koyup kanatlarıyla hava üfler. Suyun bir kısmı uçunca geriye koyu, tatlı bal kalır.'],
['Dinozorlar neden yok oldu?','Yaklaşık 66 milyon yıl önce Dünya’ya çok büyük bir gök taşı çarptı. Havaya kalkan toz Güneş ışığını azalttı. Birçok bitki öldü ve hayvanlar yiyecek bulamadı. Kuşların ataları hayatta kaldı. Bugünkü kuşlar da dinozor ailesindendir!']],
['📚 Dersler',
['Çarpım tablosunu nasıl öğrenebilirim?','Önce 2’şer, 5’er ve 10’ar saymayı dene. Sonra üç sıra çiz ve her sıraya dört yıldız koy. Yıldızları sayınca 4 + 4 + 4 = 12 bulursun. Yani 3 × 4 = 12. Her gün birkaç işlemi böyle çizerek çalışabilirsin.'],
['Eş anlamlı kelime nedir?','Yazılışları farklı ama anlamları aynı olan kelimelere eş anlamlı kelimeler denir. Örneğin “yanıt” ve “cevap” eş anlamlıdır. “Sorunun yanıtını buldum.” yerine “Sorunun cevabını buldum.” diyebilirsin.'],
['Bir yıl kaç gündür?','Bir yıl genellikle 365 gündür. Artık yıl dediğimiz bazı yıllarda şubat 29 gün sürer. O zaman yıl 366 gün olur. Örneğin 2028 bir artık yıldır.'],
['Üçgenin kaç kenarı vardır?','Üçgenin 3 kenarı ve 3 köşesi vardır. Bir kâğıda aynı çizgi üzerinde olmayan üç nokta koy. Noktaları düz çizgilerle birbirine bağla. İşte bir üçgen!'],
["Türkiye'nin başkenti neresidir?",'Türkiye’nin başkenti Ankara’dır. Ankara, İç Anadolu Bölgesi’nde yer alır. Türkiye Büyük Millet Meclisi ve Anıtkabir de bu şehirdedir.']],
['🚀 Merak Ettiklerimiz',
['Uzayda neden yer çekimi yokmuş gibi görünür?','Uzay istasyonunda da Dünya’nın çekimi vardır. Astronotlar ve istasyon birlikte Dünya’ya doğru düşer. Aynı zamanda çok hızlı ilerledikleri için yere çarpmadan Dünya’nın çevresinde dönerler. Birlikte düştükleri için astronotlar istasyonun içinde süzülür.'],
['Ay neden şekil değiştirir?','Ay her zaman top gibi yuvarlaktır. Güneş, Ay’ın bir yarısını aydınlatır. Ay Dünya’nın çevresinde dolanırken biz bu aydınlık kısmın bazen azını, bazen tamamını görürüz. Böylece hilal ve dolunay gibi şekiller ortaya çıkar.'],
['İnsanlar neden rüya görür?','Uyurken de beynimiz çalışır. Bazen anılarımızı, duygularımızı ve hayal ettiğimiz şeyleri bir araya getirir. Bunları rüyamızda bir hikâye gibi yaşayabiliriz. Bilim insanları neden rüya gördüğümüzü hâlâ araştırıyor.'],
['Uçaklar nasıl uçar?','Motorlar uçağı ileri doğru hareket ettirir. Kanatlar, yanlarından geçen havayı aşağı doğru yönlendirir. Hava da kanatları yukarı doğru iter. Bu yukarı itme yeterince güçlü olunca uçak havalanır.'],
['Robotlar nasıl çalışır?','Robotlar bir bilgisayar programındaki komutları uygular. Örneğin robot süpürgenin algılayıcıları önündeki duvarı fark eder. Program, motorlara dönme komutu verir. Böylece süpürge yönünü değiştirir.']]]
const picks=[topics[0][4],topics[1][4],
['Uzayda neler var?','Uzayda yıldızlar, gezegenler, uydular, gaz ve toz bulutları vardır. Güneş bir yıldız, Dünya bir gezegen, Ay ise Dünya’nın doğal uydusudur.'],
['Ay neden parlar?','Ay kendi ışığını üretmez. Güneş’ten gelen ışığın bir kısmını bize yansıtır. Karanlıkta bir topa el feneri tuttuğunda topun aydınlık görünmesi de buna benzer.'],
['Tırtıl nasıl kelebeğe dönüşür?','Tırtıl yaprak yiyerek büyür. Sonra pupa denen evreye girer. Bu evrede vücudu değişir ve kanatları gelişir. Dışarı çıktığında artık bir kelebektir. Bu değişime başkalaşım denir.'],
['Bitkiler nasıl büyür?','Yeterince su, hava ve uygun sıcaklık bulan bir tohum filizlenebilir. Kökler topraktan su ve mineralleri alır. Yapraklar güneş ışığını kullanarak besin üretir. Bitki bu besinle yeni kökler, yapraklar ve dallar oluşturur.']]
function key(t){return t.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'').replace('dinazor','dinozor')}
const answers=new Map([...picks,...topics.flatMap(t=>t.slice(1))].map(([q,a])=>[key(q),a]))
const menu=$('menu')
function list(el,items,icons=[]){
 items.forEach(([q],i)=>{const b=document.createElement('button');b.type='button';b.textContent=(icons[i]?icons[i]+' ':'')+q;b.onclick=()=>{if(btn.disabled)return;box.value=q;form.requestSubmit()};el.append(b)})
}
list($('picks'),picks,['🌈','🐝','🚀','🌙','🦋','🌱'])
for(let [title,...qs] of topics){
 const d=document.createElement('details'),label=document.createElement('summary');label.textContent=title;d.append(label);list(d,qs);menu.append(d)
 d.ontoggle=()=>{if(d.open){for(let el of menu.querySelectorAll('details'))if(el!==d)el.open=false;d.scrollIntoView({block:'nearest'})}}
}
$('again').onclick=()=>{voice.stop();abort?.abort();menu.hidden=false;$('again').hidden=true;$('log').hidden=true}

function message(text,me=false){const p=document.createElement('p');p.textContent=text;if(me)p.className='me';$('log').append(p);p.scrollIntoView({block:'nearest'});return p}
function calc(q){
 let t=q.replace(/^(?:hesapla|kaç eder)\s*/,'').replace(/\s*(?:kaç(?:tır| eder)?|nedir|eder|yapar|sonucu nedir)?[?=.]*$/,'').replace(/artı/g,'+').replace(/eksi/g,'-').replace(/çarpı|[×x]/g,'*').replace(/bölü|÷/g,'/').replace(/,/g,'.').replace(/\s+/g,'')
 if(!/^[\d.()+*/-]{1,120}$/.test(t)||!/[+*/-]/.test(t))return
 let i=0
 function atom(){if(t[i]==='-'){i++;return -atom()}if(t[i]==='('){i++;let n=sum();if(t[i++]!==')')throw 0;return n}let a=t.slice(i).match(/^\d+(?:\.\d+)?/);if(!a)throw 0;i+=a[0].length;return +a[0]}
 function product(){let n=atom();while(t[i]==='*'||t[i]==='/'){let op=t[i++],v=atom();if(op==='/'&&v===0)throw 1;n=op==='*'?n*v:n/v}return n}
 function sum(){let n=product();while(t[i]==='+'||t[i]==='-'){let op=t[i++],v=product();n+=op==='+'?v:-v}return n}
 try{let n=sum();if(i===t.length&&Number.isFinite(n))return t.replaceAll('*',' × ').replaceAll('/',' ÷ ').replaceAll('.',',')+' = '+n.toLocaleString('tr-TR',{maximumSignificantDigits:12})}catch(e){if(e===1)return 'Bir sayıyı sıfıra bölemeyiz.'}
}
let model
async function answer(text){
 if(answers.has(key(text)))return answers.get(key(text))
 const q=text.toLocaleLowerCase('tr-TR').trim(),n=calc(q)
 if(n)return n
 if(/^(selam|merhaba|hey)[!. ]*$/.test(q))return 'Merhaba! Bugün neyi merak ediyorsun?'
 if(/^(adın ne|sen kimsin)/.test(q))return 'Ben Şimşek! Birlikte öğrenebiliriz.'
 if(/^(teşekkür|sağ ol)/.test(q))return 'Rica ederim!'
 try{
 if(window.LanguageModel&&await LanguageModel.availability()==='available'){
 model??=await LanguageModel.create({initialPrompts:[{role:'system',content:'Sen Şimşek adlı bir ders yardımcısısın. İlkokul öğrencisine kısa, anlaşılır Türkçe ile örnek vererek anlat. Bilmediğini söyle.'}]})
 source="Cihazdaki yapay zekâ";return await model.prompt(text)
 }
 }catch{model=null}
 for(let [r,a] of [
 [/fotosentez nedir|bitkiler nasıl beslen/,'Bitkiler güneş ışığını kullanarak su ve karbondioksitten kendi besinlerini üretir. Buna fotosentez denir. Bu sırada havaya oksijen de verirler.'],
 [/gökyüzü neden mavi/,'Güneş ışığı birçok renkten oluşur. Havadaki moleküller mavi ışığı kırmızı ışıktan daha çok saçar. Bu yüzden gökyüzünü mavi görürüz.'],
 [/türkiye.*başkent/,'Türkiye’nin başkenti Ankara’dır.'],
 [/su döngüsü nedir/,'Güneş suyu ısıtır. Su buharlaşıp yükselir, soğuyunca küçük damlalara dönüşür ve bulutları oluşturur. Yağmur veya kar olarak tekrar yere düşer.'],
 [/kesir nedir/,'Kesir, bir bütünün eş parçalarından kaçını aldığımızı gösterir. Bir elmayı dört eş parçaya bölüp birini yersen elmanın 1/4’ünü yemiş olursun.'],
 [/çarpma (işlemi )?nedir/,'Çarpma, eşit grupları hızlıca toplamamıza yarar. Üç tabakta ikişer elma varsa 2 + 2 + 2 = 6 elma vardır. Bunu 3 × 2 = 6 diye de yazabiliriz.'],
 [/eş anlamlı (kelime|sözcük)/,'Yazılışları farklı, anlamları aynı olan sözcüklerdir. Örneğin “okul” ve “mektep” eş anlamlıdır.']
 ])if(r.test(q))return a
 return null
}
box.oninput=()=>{box.style.height='auto';box.style.height=Math.min(140,box.scrollHeight)+'px'}
box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}}

const initialCalm=document.documentElement.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches
const voice=setupVoice($)
let source,previous={},abort
window.addEventListener('pagehide',()=>{voice.stop();abort?.abort()})
form.onsubmit=async e=>{
 e.preventDefault()
 const q=box.value.trim()
 if(!q||btn.disabled)return
 voice.stop();voice.unlock()
 abort=new AbortController()
 menu.hidden=true
 $('again').hidden=false
 $('log').hidden=false
 message(q,true)
 box.value='';box.oninput()
 btn.disabled=true
 voice.mode('thinking','Şimşek düşünüyor…')
 const p=message('…')
 source='Şimşek · Ders kartı'
 try{
  let text=await answer(q)
  if(!text){
   const result=await ask(q,{...previous,assistant:'simsek'},abort.signal)
   text=result.text.replaceAll('Bronz Muhafız','Şimşek')
   source=result.source
  }else if(!answers.has(key(q))&&calc(q))source='Hesap makinesi'
  if(abort.signal.aborted)return
  previous={lastQ:q,lastA:text}
  p.textContent=text
  const credit=document.createElement('small')
  credit.textContent=source
  p.append(credit)
  voice.mode('idle')
  if(!$('log').hidden&&$('edit').hidden&&!document.hidden)voice.speak(text)
 }catch{
  p.textContent='Şu anda yanıt veremiyorum. Hazır sorulardan birini seçebilirsin.'
  voice.mode('idle')
 }finally{
  btn.disabled=false
  if(!$('log').hidden&&$('edit').hidden){
   $('log').scrollTop=$('log').scrollHeight
   if(matchMedia('(pointer:fine)').matches)box.focus({preventScroll:true})
  }
 }
}

try{
const stage=$('stage'),renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false}),canvas=renderer.domElement,scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100),pivot=new T.Group(),base=new T.Group()
stage.prepend(canvas);scene.add(pivot);pivot.add(base);base.rotation.x=-Math.PI/2;cam.position.z=14
let s={...defaults},tab=0,zoom=1,yaw=0,pitch=.09,ms=0,running=!initialCalm,busy=false,last=performance.now()
try{Object.assign(s,JSON.parse(localStorage.getItem(profileKey)||'{}'))}catch{}
const rig=buildSimsek(scene,pivot,base,s,voice.state)
const worlds=['Uzay','Buz','Gökyüzü','Orman','Okyanus','Gün Batımı','Gökkuşağı','Kutup Işıkları','Çöl','Ay Işığı','Bahar','Şeker Diyarı']
const thumbs=["/simsek/world-0.png","/simsek/world-1.png","/simsek/world-2.png","/simsek/world-3.png","/simsek/world-4.png","/simsek/world-5.png","/simsek/world-6.png","/simsek/world-7.png","/simsek/world-8.png","/simsek/world-9.png","/simsek/world-10.png","/simsek/world-11.png"]
const focus=['68% 50%','50% 50%','50% 50%','50% 63%','50% 50%','36% 90%','50% 10%','50% 54%','82% 48%','50% 0%','50% 46%','50% 64%']
function background(){
 stage.style.backgroundImage='url("'+thumbs[s.bg]+'")';stage.style.backgroundSize='cover';stage.style.backgroundPosition=focus[s.bg];scene.background=null
}
function worldMenu(){
 node('h3','','Sahne');let row=node('div','worlds')
 worlds.forEach((title,i)=>{
 let b=button(row,'',()=>gate('bg:'+i,title,()=>{s.bg=i;apply();controls()}),s.bg===i)
 let img=document.createElement('img');img.src=thumbs[i];img.style.objectPosition=focus[i];img.alt='';let cap=document.createElement('span');cap.textContent=title;b.append(img,cap);decorate(b,'bg:'+i,title)
 })
}

function apply(){rig.apply();background()}
function pose(t){rig.pose(t,running,pitch,yaw)}
function resize(w=stage.clientWidth,h=stage.clientHeight,exporting=false){let a=w/h,d=Math.max(exporting||edit.hidden?2.86:3.43,2.73/a)/zoom;cam.left=-d*a-.21;cam.right=d*a-.21;cam.top=d+.12;cam.bottom=-d+.12;cam.updateProjectionMatrix();renderer.setPixelRatio(exporting?1:Math.min(devicePixelRatio,1.5));renderer.setSize(w,h,!exporting)}
let drag
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY]}
canvas.onlostpointercapture=()=>drag=null

const edit=$('edit'),toggle=$('switch'),fields=$('fields')
function button(parent,title,click,on=false){
 let b=document.createElement('button');b.textContent=title;b.onclick=click;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));parent.append(b);return b
}
function node(tag,cls='',label=''){let el=document.createElement(tag);el.className=cls;el.textContent=label;fields.append(el);return el}
const progressKey=profileKey+'.quiz',palette=[defaults.B,defaults.O,defaults.W,defaults.C,'#9454ec','#ff446c','#1bb991'],names=['Mavi','Turuncu','Beyaz','Turkuaz','Mor','Pembe','Yeşil']
let ledger={won:[],partial:{}}
try{const data=JSON.parse(localStorage.getItem(progressKey));if(Array.isArray(data?.won)&&data.partial)ledger=data}catch{}
const won=new Set(ledger.won),quiz=$('quiz'),isColor=id=>/^[BOWC]:#/.test(id),cost=id=>2+(isColor(id)?[...won].filter(isColor).length:0)
const lock='<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6 8V6a4 4 0 0 1 8 0v2M10 12v2"/></svg>'
function persist(){try{localStorage.setItem(progressKey,JSON.stringify({won:[...won],partial:ledger.partial}))}catch{}}
function idFor(k,v){return ['fur','patch','teeth','size'].includes(k)?k:k+':'+String(v).toLowerCase()}
function permit(settings){for(const k of Object.keys(defaults))if(settings[k]!==defaults[k]&&!won.has(idFor(k,settings[k])))settings[k]=defaults[k]}
permit(s)
let task
function unlocked(id){
 const key=id.split(':')[0]
 return won.has(id)||(id.includes(':')&&Object.hasOwn(defaults,key)&&idFor(key,defaults[key])===id)
}
function gate(id,title,run){
 if(unlocked(id)){run();return}
 task={id,title,run};$('reward').textContent=title;quiz.showModal();question()
}
$('quit').onclick=()=>quiz.close()
const rnd=n=>Math.floor(Math.random()*n)
function question(){
 const {id}=task,goal=cost(id),done=ledger.partial[id]||[]
 $('goal').textContent=goal+' soruyu doğru cevaplarsan kilit açılır.'
 $('count').textContent=done.length+' / '+goal+' doğru'
 $('meter').max=goal;$('meter').value=done.length
 let q,n
 do{
 let a=1+rnd(20),b=1+rnd(10),op=rnd(4)
 if(op===0){q=a+' + '+b;n=a+b}
 if(op===1){q=(a+b)+' − '+b;n=a}
 if(op===2){a=1+rnd(10);q=a+' × '+b;n=a*b}
 if(op===3){a=1+rnd(10);q=(a*b)+' ÷ '+b;n=a}
 }while(done.includes(q))
 $('sum').textContent=q+' = ?';$('feedback').textContent='';$('nextQ').hidden=true
 const choices=$('choices');choices.replaceChildren()
 let nums=new Set([n]);while(nums.size<3)nums.add(Math.abs(n+1+rnd(5)*(rnd(2)?1:-1)))
 let arr=[...nums];let j=rnd(3);[arr[0],arr[j]]=[arr[j],arr[0]]
 for(let v of arr){
 const b=document.createElement('button');b.textContent=v;choices.append(b)
 b.onclick=()=>{
 if(v!==n){b.disabled=true;b.className='wrong';$('feedback').textContent='Bir daha dene. Yapabilirsin!';return}
 for(const item of choices.children)item.disabled=true
 b.className='right';done.push(q);$('meter').value=done.length;$('count').textContent=done.length+' / '+goal+' doğru'
 const complete=done.length>=goal
 if(complete){won.add(id);delete ledger.partial[id];task.run();controls()}else ledger.partial[id]=done
 persist()
 $('feedback').textContent=complete?'Tebrikler! Kilidi açtın.':'Harika, doğru cevap!'
 $('nextQ').textContent=complete?'Tamam':'Sonraki soru';$('nextQ').hidden=false;$('nextQ').onclick=()=>complete?quiz.close():question();$('nextQ').focus()
 }}
}
function decorate(el,id,title){
 el.setAttribute('aria-label',title)
 if(unlocked(id))return
 el.classList.add('locked');el.insertAdjacentHTML('beforeend',lock);el.title=title+' · '+cost(id)+' doğru cevap';el.setAttribute('aria-label',el.title)
}
function opts(k,title,labels,values=labels.map((_,i)=>i)){
 node('h3','',title);let row=node('div','opts')
 labels.forEach((l,i)=>{const val=values[i],id=idFor(k,val)
 let b=button(row,l,()=>gate(id,l,()=>{s[k]=val;apply();controls()}),s[k]===val)
 decorate(b,id,l)})
}
function controls(){
 $('tabs').replaceChildren();fields.replaceChildren()
 ;['Renkler','Karakter','Hareket'].forEach((l,i)=>button($('tabs'),l,()=>{tab=i;controls()},tab===i))
 node('div','costNote',tab===0?'Her yeni renk için '+cost('B:#')+' doğru cevap gerekiyor. Her renk açıldığında bu sayı 1 artar.':'Her kilit için 2 soruyu doğru cevapla.')
 if(tab===0){
 for(let [k,title] of Object.entries({B:'Kask',O:'Detaylar',W:'Gövde',C:'Gözler'})){
 node('h3','',title);const row=node('div','swatches')
 function choose(c){gate(idFor(k,c),title+' · '+(names[palette.indexOf(c)]||c),()=>{s[k]=c;apply();controls()})}
 for(const c of new Set([defaults[k],...palette,...[...won].filter(id=>id.startsWith(k+':#')).map(id=>id.slice(2))])){
 let b=button(row,'',()=>choose(c),s[k]===c);b.style.background=c;decorate(b,idFor(k,c),title+' · '+(names[palette.indexOf(c)]||c))}
 let custom=button(row,'+',()=>{$('mix').value=s[k];$('mixTitle').textContent=title+' · Özel renk';$('mixBox').showModal();$('pick').onclick=()=>{let c=$('mix').value;$('mixBox').close();choose(c)}})
 custom.className='custom';custom.title='Özel renk seç';custom.insertAdjacentHTML('beforeend',lock)
 }
 node('hr');worldMenu()
 }else if(tab===1){
 opts('face','Yüz ifadesi',['Mutlu','Göz kırp','Şaşkın'])
 node('h3','','Yüz boyutu')
 let row=node('div','row'),slider=document.createElement('input'),value=document.createElement('span');slider.type='range';slider.min=95;slider.max=105;slider.value=Math.round(s.size*100);value.textContent=slider.value+'%';slider.setAttribute('aria-label','Yüz boyutu');slider.oninput=()=>{s.size=slider.value/100;head.scale.setScalar(s.size);value.textContent=slider.value+'%'};row.append(slider,value)
 if(!won.has('size')){slider.disabled=true;let b=button(row,'Aç',()=>gate('size','Yüz boyutu',controls));decorate(b,'size','Yüz boyutu')}
 node('hr')
 for(let [k,title] of Object.entries({fur:'Kask şeridi',patch:'Yıldırım rozeti',teeth:'Roketler'})){
 let row=node('div','row',title)
 if(!won.has(k)){let b=button(row,'Aç',()=>gate(k,title,()=>{s[k]=!s[k];apply();controls()}));decorate(b,k,title)}
 else{let c=document.createElement('input');c.type='checkbox';c.checked=s[k];c.setAttribute('aria-label',title);c.onchange=()=>{s[k]=c.checked;apply()};row.append(c)}}
 }else{
 opts('motion','Animasyon',['El salla','Zıpla','360° dön'])
 opts('rate','Hız',['0,5×','1×','1,5×','2×'],[.5,1,1.5,2])
 
 }
 
}

function switchPanel(open){
 if(open)voice.stop();
 edit.hidden=!open;$('chat').hidden=open;toggle.style.display=open?'none':'flex';toggle.setAttribute('aria-expanded',open);$('switchLabel').textContent=open?'Sorulara dön':'Özelleştir';if(open){controls();edit.scrollTop=0}resize()
}
toggle.onclick=()=>switchPanel(edit.hidden)
$('back').onclick=()=>switchPanel(false)
$('save').onclick=()=>{try{localStorage.setItem(profileKey,JSON.stringify(s));$('save').textContent='Kaydedildi';setTimeout(()=>$('save').textContent='Kaydet',1600)}catch{alert('Tarayıcı ayarları kaydetmeye izin vermedi.')}}
new ResizeObserver(()=>{if(!busy)resize()}).observe(stage)
apply();resize()
function updateMotion(){
 $('calm').textContent=running?'Hareketi durdur':'Hareketi başlat'
 $('calm').setAttribute('aria-pressed',String(!running))
}
$('calm').onclick=()=>{running=!running;updateMotion()}
updateMotion()
function frame(now){if(!document.hidden&&!busy&&now-last>=32){if(running)ms=(ms+Math.min(100,now-last)*s.rate)%4000;last=now;pose(ms/4000);renderer.render(scene,cam)}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
}catch(e){console.warn('3B görünüm açılamadı',e);$('calm').hidden=true;$('stage').innerHTML='<img src="/simsek/simsek.webp" alt="Şimşek">'}
